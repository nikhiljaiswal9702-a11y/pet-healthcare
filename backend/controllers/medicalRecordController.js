const MedicalRecord = require('../models/MedicalRecord');
const Pet = require('../models/Pet');
const { ApiError, asyncHandler, isId, str, dateRe, pick, blankToUndef } = require('../utils/helpers');
const { scopeFor, vetProfileOf } = require('../utils/scope');
const { uploadFile, deleteFile } = require('../services/uploadService');
const { notify } = require('../services/notificationService');

const TYPES = ['consultation', 'vaccination', 'surgery', 'lab-report', 'document', 'other'];
const populate = (q) => q.populate('pet', 'name type').populate('veterinarian', 'name department');
const FIELDS = ['type', 'title', 'date', 'diagnosis', 'treatment', 'remarks', 'followUpDate'];

exports.list = asyncHandler(async (req, res) => {
  const q = await scopeFor(req.user);
  if (req.user.role === 'vet') delete q.veterinarian; // vets can read records of any pet they treat; keep simple: all
  if (isId(req.query.pet)) q.pet = req.query.pet;
  if (TYPES.includes(req.query.type)) q.type = req.query.type;
  if (dateRe.test(req.query.from || '')) q.date = { ...q.date, $gte: new Date(`${req.query.from}T00:00:00Z`) };
  if (dateRe.test(req.query.to || '')) q.date = { ...q.date, $lte: new Date(`${req.query.to}T23:59:59Z`) };
  const data = await populate(MedicalRecord.find(q).sort('-date').limit(300));
  res.json({ data, count: data.length });
});

exports.get = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(400, 'Invalid record id');
  const q = req.user.role === 'owner' ? { owner: req.user._id } : {};
  const rec = await populate(MedicalRecord.findOne({ _id: req.params.id, ...q }));
  if (!rec) throw new ApiError(404, 'Record not found');
  res.json({ data: rec });
});

// Owners may only upload documents for their own pets. Vets/admins create full clinical records.
exports.create = asyncHandler(async (req, res) => {
  const { petId } = req.body;
  if (!isId(petId)) throw new ApiError(400, 'petId is required');
  const isOwner = req.user.role === 'owner';
  const pet = await Pet.findOne(isOwner ? { _id: petId, owner: req.user._id } : { _id: petId });
  if (!pet) throw new ApiError(404, 'Pet not found');

  const data = pick(req.body, FIELDS);
  for (const k of ['date', 'followUpDate']) if (k in data) data[k] = blankToUndef(data[k]);
  data.title = str(data.title);
  if (!data.title) throw new ApiError(400, 'Title is required');

  const rec = { ...data, pet: pet._id, owner: pet.owner, uploadedBy: req.user._id, uploadedByRole: req.user.role };
  if (isOwner) {
    rec.type = 'document';
    rec.remarks = str(req.body.remarks);
    if (!req.files?.length) throw new ApiError(400, 'Please attach at least one file');
    for (const k of ['diagnosis', 'treatment', 'followUpDate']) delete rec[k];
  } else {
    if (!TYPES.includes(rec.type)) throw new ApiError(400, 'Invalid record type');
    const vet = req.user.role === 'vet' ? await vetProfileOf(req.user) : null;
    if (req.user.role === 'vet' && !vet) throw new ApiError(403, 'No veterinarian profile is linked to this account');
    if (vet) rec.veterinarian = vet._id;
    else if (isId(req.body.veterinarianId)) rec.veterinarian = req.body.veterinarianId;
    if (rec.type === 'vaccination') rec.vaccine = { name: str(req.body.vaccineName), nextDueDate: blankToUndef(req.body.nextDueDate) };
  }
  rec.documents = [];
  for (const f of req.files || []) {
    const up = await uploadFile(f, 'pet-healthcare/records');
    rec.documents.push({ name: up.name, url: up.url, publicId: up.publicId, mimeType: up.mimeType });
  }
  const created = await MedicalRecord.create(rec);
  if (!isOwner) {
    await notify(pet.owner, { type: 'prescription_update', title: 'New medical record added', message: `${created.title} was added to ${pet.name}'s history.`, link: '/history' });
  }
  res.status(201).json({ data: await populate(MedicalRecord.findById(created._id)) });
});

exports.update = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(400, 'Invalid record id');
  const rec = await MedicalRecord.findById(req.params.id);
  if (!rec) throw new ApiError(404, 'Record not found');
  rec.set(pick(req.body, FIELDS));
  if (req.body.vaccineName !== undefined || req.body.nextDueDate !== undefined) {
    rec.vaccine = { name: req.body.vaccineName ?? rec.vaccine?.name, nextDueDate: blankToUndef(req.body.nextDueDate) ?? rec.vaccine?.nextDueDate };
  }
  await rec.save();
  res.json({ data: await populate(MedicalRecord.findById(rec._id)) });
});

// Owners can delete documents they uploaded themselves (never clinical records).
exports.remove = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(400, 'Invalid record id');
  const rec = await MedicalRecord.findOne({ _id: req.params.id, owner: req.user._id, uploadedByRole: 'owner', type: 'document' });
  if (!rec) throw new ApiError(404, 'Record not found, or it is a clinical record that cannot be deleted');
  await Promise.all(rec.documents.map((d) => deleteFile(d.publicId)));
  await rec.deleteOne();
  res.json({ message: 'Document deleted' });
});

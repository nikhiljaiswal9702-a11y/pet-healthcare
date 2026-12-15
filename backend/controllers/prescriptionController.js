const Prescription = require('../models/Prescription');
const Pet = require('../models/Pet');
const { ApiError, asyncHandler, isId, str, dateRe, pick } = require('../utils/helpers');
const { scopeFor, vetProfileOf } = require('../utils/scope');
const { notify } = require('../services/notificationService');

const populate = (q) =>
  q.populate('pet', 'name type breed').populate('veterinarian', 'name department');

const FIELDS = ['medicineName', 'dosage', 'frequency', 'duration', 'instructions', 'prescribedDate', 'expiryDate'];

exports.list = asyncHandler(async (req, res) => {
  const q = await scopeFor(req.user);
  if (isId(req.query.pet)) q.pet = req.query.pet;
  if (req.query.status === 'active') q.$or = [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }];
  if (req.query.status === 'completed') q.expiryDate = { $lt: new Date() };
  if (dateRe.test(req.query.from || '')) q.prescribedDate = { ...q.prescribedDate, $gte: new Date(`${req.query.from}T00:00:00Z`) };
  if (dateRe.test(req.query.to || '')) q.prescribedDate = { ...q.prescribedDate, $lte: new Date(`${req.query.to}T23:59:59Z`) };
  const data = await populate(Prescription.find(q).sort('-prescribedDate').limit(300));
  res.json({ data, count: data.length });
});

exports.get = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(400, 'Invalid prescription id');
  const rx = await populate(Prescription.findOne({ _id: req.params.id, ...(await scopeFor(req.user)) }));
  if (!rx) throw new ApiError(404, 'Prescription not found');
  res.json({ data: rx });
});

// ---- Staff only (vet / admin) ----
exports.create = asyncHandler(async (req, res) => {
  const { petId, veterinarianId } = req.body;
  if (!isId(petId)) throw new ApiError(400, 'petId is required');
  const pet = await Pet.findById(petId);
  if (!pet) throw new ApiError(404, 'Pet not found');
  let vetId;
  if (req.user.role === 'vet') {
    const vet = await vetProfileOf(req.user);
    if (!vet) throw new ApiError(403, 'No veterinarian profile is linked to this account');
    vetId = vet._id;
  } else {
    if (!isId(veterinarianId)) throw new ApiError(400, 'veterinarianId is required');
    vetId = veterinarianId;
  }
  const data = pick(req.body, FIELDS);
  if (!data.expiryDate && req.body.durationDays) {
    data.expiryDate = new Date(Date.now() + Number(req.body.durationDays) * 864e5);
    data.duration = data.duration || `${req.body.durationDays} days`;
  }
  const rx = await Prescription.create({ ...data, pet: pet._id, owner: pet.owner, veterinarian: vetId, appointment: isId(req.body.appointmentId) ? req.body.appointmentId : undefined });
  await notify(pet.owner, {
    type: 'prescription_update', title: 'New prescription added',
    message: `${rx.medicineName} (${str(rx.dosage)}) was prescribed for ${pet.name}.`, link: '/prescriptions',
  });
  res.status(201).json({ data: await populate(Prescription.findById(rx._id)) });
});

exports.update = asyncHandler(async (req, res) => {
  if (!isId(req.params.id)) throw new ApiError(400, 'Invalid prescription id');
  const rx = await Prescription.findOne({ _id: req.params.id, ...(await scopeFor(req.user)) });
  if (!rx) throw new ApiError(404, 'Prescription not found');
  rx.set(pick(req.body, FIELDS));
  await rx.save();
  const pet = await Pet.findById(rx.pet).select('name');
  await notify(rx.owner, {
    type: 'prescription_update', title: 'Prescription updated',
    message: `${rx.medicineName} for ${pet?.name || 'your pet'} was updated.`, link: '/prescriptions',
  });
  res.json({ data: await populate(Prescription.findById(rx._id)) });
});

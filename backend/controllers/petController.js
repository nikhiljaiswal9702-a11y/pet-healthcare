const Pet = require('../models/Pet');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const MedicalRecord = require('../models/MedicalRecord');
const { ApiError, asyncHandler, isId, str, pick, blankToUndef } = require('../utils/helpers');
const { uploadFile, deleteFile } = require('../services/uploadService');

const FIELDS = ['name', 'type', 'breed', 'gender', 'dateOfBirth', 'ageYears', 'weight', 'color', 'allergies', 'medicalConditions', 'microchipNumber'];

const clean = (body) => {
  const d = pick(body, FIELDS);
  for (const k of ['dateOfBirth', 'ageYears', 'weight']) if (k in d) d[k] = blankToUndef(d[k]) ?? null;
  for (const k of ['name', 'breed', 'color', 'allergies', 'medicalConditions', 'microchipNumber']) if (k in d) d[k] = str(d[k]);
  if (d.dateOfBirth && new Date(d.dateOfBirth) > new Date()) throw new ApiError(400, 'Date of birth cannot be in the future');
  return d;
};

const findOwned = async (req) => {
  if (!isId(req.params.id)) throw new ApiError(400, 'Invalid pet id');
  const pet = await Pet.findOne({ _id: req.params.id, owner: req.user._id });
  if (!pet) throw new ApiError(404, 'Pet not found');
  return pet;
};

exports.create = asyncHandler(async (req, res) => {
  const data = clean(req.body);
  if (req.file) { const up = await uploadFile(req.file, 'pet-healthcare/pets'); data.photo = { url: up.url, publicId: up.publicId }; }
  const pet = await Pet.create({ ...data, owner: req.user._id });
  res.status(201).json({ data: pet });
});

exports.list = asyncHandler(async (req, res) => {
  const pets = await Pet.find({ owner: req.user._id }).sort('-createdAt');
  res.json({ data: pets, count: pets.length });
});

exports.get = asyncHandler(async (req, res) => res.json({ data: await findOwned(req) }));

exports.update = asyncHandler(async (req, res) => {
  const pet = await findOwned(req);
  pet.set(clean(req.body));
  if (req.file) {
    const old = pet.photo?.publicId;
    const up = await uploadFile(req.file, 'pet-healthcare/pets');
    pet.photo = { url: up.url, publicId: up.publicId };
    deleteFile(old);
  } else if (req.body.removePhoto === 'true') {
    deleteFile(pet.photo?.publicId);
    pet.photo = undefined;
  }
  await pet.save();
  res.json({ data: pet });
});

exports.remove = asyncHandler(async (req, res) => {
  const pet = await findOwned(req);
  const records = await MedicalRecord.find({ pet: pet._id }).select('documents');
  await Promise.all([
    Appointment.deleteMany({ pet: pet._id }),
    Prescription.deleteMany({ pet: pet._id }),
    MedicalRecord.deleteMany({ pet: pet._id }),
    deleteFile(pet.photo?.publicId),
    ...records.flatMap((r) => r.documents.map((d) => deleteFile(d.publicId))),
  ]);
  await pet.deleteOne();
  res.json({ message: 'Pet and all associated records deleted' });
});

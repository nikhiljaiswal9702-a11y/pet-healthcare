const Pet = require('../models/Pet');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const MedicalRecord = require('../models/MedicalRecord');
const { ApiError, asyncHandler, nowInTZ } = require('../utils/helpers');
const bot = require('../services/pawbotService');

const ageOf = (p) => {
  if (p.dateOfBirth) {
    const months = Math.max(0, Math.floor((Date.now() - new Date(p.dateOfBirth)) / (30.44 * 864e5)));
    return months >= 12 ? `${Math.floor(months / 12)} yr` : `${months} mo`;
  }
  return p.ageYears != null ? `${p.ageYears} yr` : undefined;
};
const day = (d) => (d ? new Date(d).toISOString().slice(0, 10) : undefined);

// PUBLIC PawBot – no login, no personal data.
exports.publicChat = asyncHandler(async (req, res) => {
  const out = await bot.replyPublic(req.body.messages);
  if (!out) throw new ApiError(400, 'Please type a message.');
  res.json({ data: out });
});

// PERSONAL PawBot – only the logged-in owner's own data is loaded (never anyone else's).
exports.personalChat = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const { date: today } = nowInTZ();

  const [pets, appts, rxs, recs] = await Promise.all([
    Pet.find({ owner }).sort('name').limit(20),
    Appointment.find({ owner, status: { $in: Appointment.ACTIVE }, date: { $gte: today } })
      .sort({ date: 1, timeSlot: 1 }).limit(5).populate('pet', 'name').populate('veterinarian', 'name'),
    Prescription.find({ owner, $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }] })
      .sort('-prescribedDate').limit(8).populate('pet', 'name'),
    MedicalRecord.find({ owner }).sort('-date').limit(8).populate('pet', 'name'),
  ]);

  // Deliberately leaves out email, phone, address and other contact details.
  const ctx = {
    pets: pets.map((p) => ({
      name: p.name, type: p.type, breed: p.breed, gender: p.gender, age: ageOf(p),
      weightKg: p.weight, allergies: p.allergies, medicalConditions: p.medicalConditions,
    })),
    upcoming: appts.map((a) => ({ pet: a.pet?.name, vet: a.veterinarian?.name, date: a.date, time: a.timeSlot, type: a.type, status: a.status, reason: a.reason })),
    prescriptions: rxs.map((r) => ({ pet: r.pet?.name, medicine: r.medicineName, dosage: r.dosage, frequency: r.frequency, duration: r.duration, instructions: r.instructions })),
    records: recs.map((r) => ({
      pet: r.pet?.name, title: r.title, type: r.type, date: day(r.date),
      vaccine: r.vaccine?.name, nextDue: day(r.vaccine?.nextDueDate), followUp: day(r.followUpDate),
    })),
  };

  const out = await bot.replyPersonal(req.body.messages, ctx, req.user.fullName.split(' ')[0], today);
  if (!out) throw new ApiError(400, 'Please type a message.');
  res.json({ data: out });
});

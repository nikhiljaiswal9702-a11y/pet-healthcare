const Appointment = require('../models/Appointment');
const { ApiError, dateRe, nowInTZ } = require('../utils/helpers');

// All slots of a vet for a date, each flagged available / not available.
exports.getSlots = async (vet, date, excludeId) => {
  if (!dateRe.test(date)) throw new ApiError(400, 'Date must be in YYYY-MM-DD format');
  const now = nowInTZ();
  if (date < now.date) return [];
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  if (!vet.workingDays.includes(day)) return [];
  const q = { veterinarian: vet._id, date, status: { $in: Appointment.ACTIVE } };
  if (excludeId) q._id = { $ne: excludeId };
  const taken = new Set((await Appointment.find(q).select('timeSlot')).map((a) => a.timeSlot));
  return vet.slots.map((time) => ({ time, available: !taken.has(time) && !(date === now.date && time <= now.time) }));
};

// Throws a descriptive error if the vet cannot take this appointment.
exports.assertAvailable = async (vet, date, timeSlot, type, excludeId) => {
  if (!vet.consultationTypes.includes(type)) throw new ApiError(400, `This veterinarian does not offer ${type} consultations`);
  const slots = await exports.getSlots(vet, date, excludeId);
  if (!slots.length) throw new ApiError(400, 'The veterinarian is not available on this date');
  const slot = slots.find((s) => s.time === timeSlot);
  if (!slot) throw new ApiError(400, 'Invalid time slot for this veterinarian');
  if (!slot.available) throw new ApiError(409, 'This time slot is no longer available. Please pick another.');
};

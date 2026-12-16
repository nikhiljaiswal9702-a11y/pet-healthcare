
const Appointment = require('../models/Appointment');
const { ApiError, dateRe, nowInTZ } = require('../utils/helpers');

// Generate 30-minute slots for all doctors, every day.
exports.getSlots = async (vet, date, excludeId) => {
  if (!dateRe.test(date)) {
    throw new ApiError(400, 'Date must be in YYYY-MM-DD format');
  }

  const now = nowInTZ();

  if (date < now.date) return [];

  // Generate slots from 00:00 to 23:30
  const allSlots = [];

  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      const time =
        `${String(hour).padStart(2, '0')}:` +
        `${String(minute).padStart(2, '0')}`;

      allSlots.push(time);
    }
  }

  // Find existing appointments
  const q = {
    veterinarian: vet._id,
    date,
    status: { $in: Appointment.ACTIVE },
  };

  if (excludeId) {
    q._id = { $ne: excludeId };
  }

  const taken = new Set(
    (await Appointment.find(q).select('timeSlot')).map(
      (appointment) => appointment.timeSlot
    )
  );

  // Return availability for every slot
  return allSlots.map((time) => ({
    time,
    available:
      !taken.has(time) &&
      !(date === now.date && time <= now.time),
  }));
};

// Validate appointment availability
exports.assertAvailable = async (
  vet,
  date,
  timeSlot,
  type,
  excludeId
) => {
  if (!vet.consultationTypes.includes(type)) {
    throw new ApiError(
      400,
      `This veterinarian does not offer ${type} consultations`
    );
  }

  const slots = await exports.getSlots(vet, date, excludeId);

  if (!slots.length) {
    throw new ApiError(
      400,
      'The veterinarian is not available on this date'
    );
  }

  const slot = slots.find((s) => s.time === timeSlot);

  if (!slot) {
    throw new ApiError(400, 'Invalid time slot for this veterinarian');
  }

  if (!slot.available) {
    throw new ApiError(
      409,
      'This time slot is no longer available. Please pick another.'
    );
  }
};

const Appointment = require('../models/Appointment');
const Pet = require('../models/Pet');
const Veterinarian = require('../models/Veterinarian');
const { ApiError, asyncHandler, isId, str, dateRe, timeRe, parseCSV } = require('../utils/helpers');
const { assertAvailable } = require('../services/appointmentService');
const { notify } = require('../services/notificationService');
const { scopeFor } = require('../utils/scope');

const populate = (q) =>
  q.populate('pet', 'name type breed photo').populate('veterinarian', 'name department specialization avatar consultationFee');

const conflict = (e) => (e.code === 11000 ? new ApiError(409, 'That time slot was just booked by someone else. Please pick another.') : e);

const load = async (req) => {
  if (!isId(req.params.id)) throw new ApiError(400, 'Invalid appointment id');
  const scope = await scopeFor(req.user);
  const appt = await populate(Appointment.findOne({ _id: req.params.id, ...scope }));
  if (!appt) throw new ApiError(404, 'Appointment not found');
  return appt;
};

exports.create = asyncHandler(async (req, res) => {
  const { petId, veterinarianId, date, timeSlot, type = 'in-person' } = req.body;
  const reason = str(req.body.reason);
  if (!isId(petId) || !isId(veterinarianId)) throw new ApiError(400, 'Pet and veterinarian are required');
  if (!dateRe.test(date || '') || !timeRe.test(timeSlot || '')) throw new ApiError(400, 'A valid date and time slot are required');
  if (!['in-person', 'online'].includes(type)) throw new ApiError(400, 'Invalid appointment type');
  if (reason.length < 3) throw new ApiError(400, 'Please describe the symptoms or reason for the visit');

  const pet = await Pet.findOne({ _id: petId, owner: req.user._id });
  if (!pet) throw new ApiError(404, 'Pet not found');
  const vet = await Veterinarian.findOne({ _id: veterinarianId, isActive: true });
  if (!vet) throw new ApiError(404, 'Veterinarian not found');
  await assertAvailable(vet, date, timeSlot, type);

  const autoConfirm = process.env.AUTO_CONFIRM_APPOINTMENTS !== 'false';
  let appt;
  try {
    appt = await Appointment.create({
      owner: req.user._id, pet: pet._id, veterinarian: vet._id, department: vet.department,
      date, timeSlot, type, reason, notes: str(req.body.notes), status: autoConfirm ? 'confirmed' : 'pending',
    });
  } catch (e) { throw conflict(e); }

  await notify(req.user._id, {
    type: 'appointment_confirmation',
    title: autoConfirm ? 'Appointment confirmed' : 'Appointment requested',
    message: `${pet.name} with ${vet.name} on ${date} at ${timeSlot} (${type}).`,
    link: '/appointments',
  });
  res.status(201).json({ data: await populate(Appointment.findById(appt._id)) });
});

exports.list = asyncHandler(async (req, res) => {
  const q = await scopeFor(req.user);
  const statuses = parseCSV(req.query.status).filter((s) => ['pending', 'confirmed', 'completed', 'cancelled'].includes(s));
  if (statuses.length) q.status = { $in: statuses };
  if (isId(req.query.pet)) q.pet = req.query.pet;
  if (dateRe.test(req.query.from || '')) q.date = { ...q.date, $gte: req.query.from };
  if (dateRe.test(req.query.to || '')) q.date = { ...q.date, $lte: req.query.to };
  const dir = req.query.sort === 'desc' ? -1 : 1;
  const data = await populate(Appointment.find(q).sort({ date: dir, timeSlot: dir }).limit(200));
  res.json({ data, count: data.length });
});

exports.get = asyncHandler(async (req, res) => res.json({ data: await load(req) }));

// Owner: reschedule (date/timeSlot/type) or edit reason/notes. Only for pending/confirmed appointments.
exports.update = asyncHandler(async (req, res) => {
  if (req.user.role !== 'owner') throw new ApiError(403, 'Use the status endpoint to manage appointments as staff');
  const appt = await load(req);
  if (!['pending', 'confirmed'].includes(appt.status)) throw new ApiError(400, `A ${appt.status} appointment cannot be modified`);

  const date = req.body.date ?? appt.date;
  const timeSlot = req.body.timeSlot ?? appt.timeSlot;
  const type = req.body.type ?? appt.type;
  const timeChanged = date !== appt.date || timeSlot !== appt.timeSlot || type !== appt.type;
  if (!dateRe.test(date) || !timeRe.test(timeSlot)) throw new ApiError(400, 'A valid date and time slot are required');
  if (!['in-person', 'online'].includes(type)) throw new ApiError(400, 'Invalid appointment type');

  if (timeChanged) {
    const vet = await Veterinarian.findById(appt.veterinarian._id);
    await assertAvailable(vet, date, timeSlot, type, appt._id);
    appt.date = date; appt.timeSlot = timeSlot; appt.type = type;
  }
  if (req.body.reason !== undefined) {
    if (str(req.body.reason).length < 3) throw new ApiError(400, 'Please describe the reason for the visit');
    appt.reason = str(req.body.reason);
  }
  if (req.body.notes !== undefined) appt.notes = str(req.body.notes);
  try { await appt.save(); } catch (e) { throw conflict(e); }

  if (timeChanged) {
    await notify(req.user._id, {
      type: 'appointment_update', title: 'Appointment rescheduled',
      message: `${appt.pet.name}'s appointment is now on ${date} at ${timeSlot}.`, link: '/appointments',
    });
  }
  res.json({ data: appt });
});

// DELETE = cancel (keeps history, frees the slot)
exports.cancel = asyncHandler(async (req, res) => {
  const appt = await load(req);
  if (!['pending', 'confirmed'].includes(appt.status)) throw new ApiError(400, `A ${appt.status} appointment cannot be cancelled`);
  appt.status = 'cancelled';
  appt.cancelReason = str(req.body?.reason || req.query.reason);
  await appt.save();
  await notify(appt.owner, {
    type: 'appointment_cancellation', title: 'Appointment cancelled',
    message: `${appt.pet.name}'s appointment on ${appt.date} at ${appt.timeSlot} was cancelled.`, link: '/appointments',
  });
  res.json({ message: 'Appointment cancelled', data: appt });
});

// Vet / admin: confirm, complete or cancel
exports.setStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['confirmed', 'completed', 'cancelled'].includes(status)) throw new ApiError(400, 'Status must be confirmed, completed or cancelled');
  const appt = await load(req);
  if (['completed', 'cancelled'].includes(appt.status)) throw new ApiError(400, `Appointment is already ${appt.status}`);
  appt.status = status;
  await appt.save();
  const titles = { confirmed: 'Appointment confirmed', completed: 'Appointment completed', cancelled: 'Appointment cancelled' };
  await notify(appt.owner, {
    type: status === 'cancelled' ? 'appointment_cancellation' : status === 'confirmed' ? 'appointment_confirmation' : 'appointment_update',
    title: titles[status], message: `${appt.pet.name} – ${appt.date} at ${appt.timeSlot} with ${appt.veterinarian.name}.`, link: '/appointments',
  });
  res.json({ data: appt });
});

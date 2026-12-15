const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');
const { notify } = require('./notificationService');
const { nowInTZ, addDays } = require('../utils/helpers');

// Creates reminder notifications (idempotent thanks to dedupeKey). Optionally limited to one owner.
exports.run = async (ownerId) => {
  const today = nowInTZ().date;
  const tomorrow = addDays(today, 1);
  const scope = ownerId ? { owner: ownerId } : {};
  const now = new Date();
  const in7 = new Date(Date.now() + 7 * 864e5);
  const in3 = new Date(Date.now() + 3 * 864e5);
  let count = 0;

  const appts = await Appointment.find({ ...scope, date: { $in: [today, tomorrow] }, status: { $in: Appointment.ACTIVE } })
    .populate('pet', 'name').populate('veterinarian', 'name');
  for (const a of appts) {
    await notify(a.owner, {
      type: 'appointment_reminder', title: 'Appointment reminder',
      message: `${a.pet?.name}'s appointment with ${a.veterinarian?.name} is ${a.date === today ? 'today' : 'tomorrow'} at ${a.timeSlot}.`,
      link: '/appointments', dedupeKey: `appt-rem-${a._id}-${a.date}`,
    });
    count++;
  }

  const vacc = await MedicalRecord.find({ ...scope, 'vaccine.nextDueDate': { $gte: now, $lte: in7 } }).populate('pet', 'name');
  for (const r of vacc) {
    await notify(r.owner, {
      type: 'vaccination_reminder', title: 'Vaccination due soon',
      message: `${r.pet?.name} is due for ${r.vaccine.name || 'a vaccination'} on ${r.vaccine.nextDueDate.toISOString().slice(0, 10)}.`,
      link: '/history', dedupeKey: `vac-${r._id}`,
    });
    count++;
  }

  const follow = await MedicalRecord.find({ ...scope, followUpDate: { $gte: now, $lte: in3 } }).populate('pet', 'name');
  for (const r of follow) {
    await notify(r.owner, {
      type: 'follow_up', title: 'Follow-up consultation coming up',
      message: `${r.pet?.name} has a follow-up due on ${r.followUpDate.toISOString().slice(0, 10)}. Book a visit if you haven't already.`,
      link: '/appointments/book', dedupeKey: `fu-${r._id}`,
    });
    count++;
  }
  return count;
};

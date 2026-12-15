const Pet = require('../models/Pet');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const MedicalRecord = require('../models/MedicalRecord');
const { asyncHandler, nowInTZ } = require('../utils/helpers');

exports.overview = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const today = nowInTZ().date;
  const [y, m] = today.split('-').map(Number);
  const months = [...Array(6)].map((_, i) => new Date(Date.UTC(y, m - 1 - (5 - i), 1)).toISOString().slice(0, 7));
  const upcomingQ = { owner, status: { $in: Appointment.ACTIVE }, date: { $gte: today } };
  const apptPop = (q) => q.populate('pet', 'name type photo').populate('veterinarian', 'name department avatar');

  const [totalPets, upcoming, completed, activeRx, recentPets, upcomingList, recs, rxs, appts, chartAppts] = await Promise.all([
    Pet.countDocuments({ owner }),
    Appointment.countDocuments(upcomingQ),
    Appointment.countDocuments({ owner, status: 'completed' }),
    Prescription.countDocuments({ owner, $or: [{ expiryDate: null }, { expiryDate: { $gte: new Date() } }] }),
    Pet.find({ owner }).sort('-createdAt').limit(4),
    apptPop(Appointment.find(upcomingQ).sort({ date: 1, timeSlot: 1 }).limit(4)),
    MedicalRecord.find({ owner }).sort('-createdAt').limit(4).populate('pet', 'name'),
    Prescription.find({ owner }).sort('-createdAt').limit(4).populate('pet', 'name'),
    Appointment.find({ owner }).sort('-createdAt').limit(4).populate('pet', 'name').populate('veterinarian', 'name'),
    Appointment.find({ owner, date: { $gte: `${months[0]}-01` } }).select('date status'),
  ]);

  const activity = [
    ...recs.map((r) => ({ id: r._id, kind: 'record', title: r.title, subtitle: `${r.pet?.name} · ${r.type}`, at: r.createdAt })),
    ...rxs.map((r) => ({ id: r._id, kind: 'prescription', title: r.medicineName, subtitle: `${r.pet?.name} · ${r.dosage}`, at: r.createdAt })),
    ...appts.map((a) => ({ id: a._id, kind: 'appointment', title: `Appointment ${a.status}`, subtitle: `${a.pet?.name} · ${a.veterinarian?.name}`, at: a.createdAt })),
  ].sort((a, b) => b.at - a.at).slice(0, 6);

  const chart = months.map((month) => ({ month, completed: 0, upcoming: 0, cancelled: 0 }));
  for (const a of chartAppts) {
    const row = chart.find((c) => c.month === a.date.slice(0, 7));
    if (!row) continue;
    if (a.status === 'completed') row.completed++;
    else if (a.status === 'cancelled') row.cancelled++;
    else row.upcoming++;
  }
  res.json({ data: { stats: { totalPets, upcoming, completed, activeRx }, recentPets, upcomingList, activity, chart } });
});

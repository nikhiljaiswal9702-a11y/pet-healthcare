// Development seed data:  npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Pet = require('../models/Pet');
const Veterinarian = require('../models/Veterinarian');
const Appointment = require('../models/Appointment');
const Prescription = require('../models/Prescription');
const MedicalRecord = require('../models/MedicalRecord');
const Notification = require('../models/Notification');
const { nowInTZ, addDays } = require('./helpers');

const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
const day = (n) => addDays(nowInTZ().date, n);
const daysAgo = (n) => new Date(Date.now() - n * 864e5);
const daysAhead = (n) => new Date(Date.now() + n * 864e5);

(async () => {
  if (process.env.NODE_ENV === 'production' && !process.argv.includes('--force')) {
    console.error('Refusing to seed with NODE_ENV=production (add --force if you really mean it).');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGODB_URI);
  await Promise.all([User, Pet, Veterinarian, Appointment, Prescription, MedicalRecord, Notification].map((M) => M.deleteMany({})));
  await Appointment.syncIndexes();

  const vetDefs = [
    { name: 'Dr. Sarah Mehta', email: 'sarah.vet@petcare.test', department: 'General Practice', specialization: 'Small animal medicine', experienceYears: 9, consultationFee: 600 },
    { name: 'Dr. Rohan Kapoor', email: 'rohan.vet@petcare.test', department: 'Surgery', specialization: 'Orthopaedic surgery', experienceYears: 12, consultationFee: 1200 },
    { name: 'Dr. Anita Desai', email: 'anita.vet@petcare.test', department: 'Dermatology', specialization: 'Skin & allergy care', experienceYears: 7, consultationFee: 800 },
    { name: 'Dr. Imran Shaikh', email: 'imran.vet@petcare.test', department: 'Exotic & Avian', specialization: 'Birds and small mammals', experienceYears: 6, consultationFee: 900 },
  ];
  const vets = [];
  for (const d of vetDefs) {
    const u = await User.create({ fullName: d.name, email: d.email, mobile: '9000000000', password: 'Vet@12345', role: 'vet' });
    vets.push(await Veterinarian.create({ user: u._id, name: d.name, department: d.department, specialization: d.specialization, experienceYears: d.experienceYears, consultationFee: d.consultationFee, workingDays: [1, 2, 3, 4, 5, 6], slots: SLOTS }));
  }
  await User.create({ fullName: 'Clinic Admin', email: 'admin@petcare.test', mobile: '9000000001', password: 'Admin@12345', role: 'admin' });

  const owner = await User.create({
    fullName: 'Aarav Sharma', email: 'demo@petcare.test', mobile: '9876543210', password: 'Demo@12345',
    address: { line1: '12 Lake View Road', city: 'Mumbai', state: 'Maharashtra', postalCode: '400001', country: 'India' },
  });
  const [bruno, luna, kiwi] = await Pet.create([
    { owner: owner._id, name: 'Bruno', type: 'Dog', breed: 'Labrador Retriever', gender: 'Male', dateOfBirth: new Date('2020-03-14'), weight: 29, color: 'Golden', allergies: 'Chicken', medicalConditions: 'Mild hip dysplasia', microchipNumber: '982000123456789' },
    { owner: owner._id, name: 'Luna', type: 'Cat', breed: 'Persian', gender: 'Female', dateOfBirth: new Date('2022-07-02'), weight: 4.2, color: 'White' },
    { owner: owner._id, name: 'Kiwi', type: 'Bird', breed: 'Cockatiel', gender: 'Unknown', ageYears: 2, weight: 0.09, color: 'Grey & yellow' },
  ]);

  const mk = (pet, vet, d, t, status, type, reason) => ({ owner: owner._id, pet: pet._id, veterinarian: vet._id, department: vet.department, date: d, timeSlot: t, status, type, reason });
  for (const a of [
    mk(bruno, vets[0], day(2), '10:00', 'confirmed', 'in-person', 'Annual check-up and vaccination booster'),
    mk(luna, vets[2], day(5), '14:30', 'confirmed', 'online', 'Itching and hair loss around the neck'),
    mk(bruno, vets[1], day(-20), '09:30', 'completed', 'in-person', 'Limping on the right hind leg'),
    mk(luna, vets[0], day(-45), '11:00', 'completed', 'in-person', 'Routine vaccination'),
    mk(kiwi, vets[3], day(-10), '15:00', 'cancelled', 'in-person', 'Feather plucking'),
    mk(bruno, vets[0], day(-70), '10:30', 'completed', 'online', 'Diet consultation'),
  ]) await Appointment.create(a);

  await Prescription.create([
    { pet: bruno._id, owner: owner._id, veterinarian: vets[1]._id, medicineName: 'Meloxicam', dosage: '1.5 mg', frequency: 'Once daily with food', duration: '14 days', instructions: 'Give after meals. Stop if vomiting occurs.', prescribedDate: daysAgo(5), expiryDate: daysAhead(9) },
    { pet: bruno._id, owner: owner._id, veterinarian: vets[1]._id, medicineName: 'Glucosamine chews', dosage: '1 chew', frequency: 'Once daily', duration: '3 months', instructions: 'Joint support supplement.', prescribedDate: daysAgo(20), expiryDate: daysAhead(70) },
    { pet: luna._id, owner: owner._id, veterinarian: vets[0]._id, medicineName: 'Fenbendazole', dosage: '50 mg/kg', frequency: 'Once daily', duration: '3 days', instructions: 'Deworming course.', prescribedDate: daysAgo(45), expiryDate: daysAgo(42) },
  ]);

  await MedicalRecord.create([
    { pet: bruno._id, owner: owner._id, veterinarian: vets[1]._id, type: 'consultation', title: 'Limping – orthopaedic exam', date: daysAgo(20), diagnosis: 'Mild hip dysplasia (right)', treatment: 'Anti-inflammatory course, weight management, joint supplements', remarks: 'Avoid long jumps. Re-check in 6 weeks.', followUpDate: daysAhead(3), uploadedBy: owner._id, uploadedByRole: 'vet' },
    { pet: bruno._id, owner: owner._id, veterinarian: vets[0]._id, type: 'vaccination', title: 'DHPPi + Rabies booster', date: daysAgo(340), vaccine: { name: 'DHPPi + Rabies', nextDueDate: daysAhead(5) }, remarks: 'No adverse reaction.', uploadedByRole: 'vet' },
    { pet: bruno._id, owner: owner._id, veterinarian: vets[1]._id, type: 'lab-report', title: 'Complete blood count', date: daysAgo(19), diagnosis: 'All values within normal range', uploadedByRole: 'vet' },
    { pet: luna._id, owner: owner._id, veterinarian: vets[0]._id, type: 'vaccination', title: 'FVRCP vaccination', date: daysAgo(45), vaccine: { name: 'FVRCP', nextDueDate: daysAhead(320) }, uploadedByRole: 'vet' },
    { pet: luna._id, owner: owner._id, veterinarian: vets[0]._id, type: 'surgery', title: 'Spay (ovariohysterectomy)', date: daysAgo(200), treatment: 'Routine spay under general anaesthesia', remarks: 'Recovered well, sutures removed after 10 days.', uploadedByRole: 'vet' },
  ]);
  await Notification.create([
    { user: owner._id, type: 'appointment_confirmation', title: 'Appointment confirmed', message: 'Bruno with Dr. Sarah Mehta is booked.', link: '/appointments' },
    { user: owner._id, type: 'prescription_update', title: 'New prescription added', message: 'Meloxicam was prescribed for Bruno.', link: '/prescriptions' },
  ]);

  console.log('\nSeed complete ✔\n');
  console.log('Pet owner : demo@petcare.test   / Demo@12345');
  console.log('Vet staff : sarah.vet@petcare.test / Vet@12345  (also rohan/anita/imran .vet@petcare.test)');
  console.log('Admin     : admin@petcare.test  / Admin@12345\n');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });

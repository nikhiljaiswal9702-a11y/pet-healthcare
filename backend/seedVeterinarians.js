const dns = require('dns');

dns.setServers(['8.8.8.8', '8.8.4.4']);

require('dotenv').config();

const mongoose = require('mongoose');
const Veterinarian = require('./models/Veterinarian');

const veterinarians = [
  {
    name: 'Dr. Rahul Sharma',
    department: 'General Veterinary',
    specialization: 'General Pet Medicine',
    experienceYears: 8,
    consultationFee: 500,
  },
  {
    name: 'Dr. Sagar Patel',
    department: 'General Veterinary',
    specialization: 'Preventive Veterinary Care',
    experienceYears: 5,
    consultationFee: 400,
  },
  {
    name: 'Dr. Priya Mehta',
    department: 'Cardiology',
    specialization: 'Veterinary Cardiology',
    experienceYears: 9,
    consultationFee: 800,
  },
  {
    name: 'Dr. Arjun Shah',
    department: 'Cardiology',
    specialization: 'Heart Diseases',
    experienceYears: 6,
    consultationFee: 700,
  },
  {
    name: 'Dr. Amit Verma',
    department: 'Ophthalmology',
    specialization: 'Veterinary Eye Care',
    experienceYears: 7,
    consultationFee: 650,
  },
  {
    name: 'Dr. Neha Kapoor',
    department: 'Ophthalmology',
    specialization: 'Animal Eye Surgery',
    experienceYears: 5,
    consultationFee: 600,
  },
  {
    name: 'Dr. Sneha Shah',
    department: 'Dermatology',
    specialization: 'Veterinary Dermatology',
    experienceYears: 8,
    consultationFee: 600,
  },
  {
    name: 'Dr. Karan Joshi',
    department: 'Dentistry',
    specialization: 'Veterinary Dentistry',
    experienceYears: 6,
    consultationFee: 550,
  },
  {
    name: 'Dr. Anjali Mehta',
    department: 'Orthopedics',
    specialization: 'Animal Bone and Joint Care',
    experienceYears: 10,
    consultationFee: 900,
  },
  {
    name: 'Dr. Rohan Desai',
    department: 'Neurology',
    specialization: 'Veterinary Neurology',
    experienceYears: 7,
    consultationFee: 850,
  },
  {
    name: 'Dr. Neha Shah',
    department: 'Oncology',
    specialization: 'Veterinary Oncology',
    experienceYears: 8,
    consultationFee: 1000,
  },
  {
    name: 'Dr. Pooja Nair',
    department: 'Internal Medicine',
    specialization: 'Animal Internal Medicine',
    experienceYears: 9,
    consultationFee: 750,
  },
  {
    name: 'Dr. Vikram Joshi',
    department: 'Radiology',
    specialization: 'Veterinary Imaging',
    experienceYears: 6,
    consultationFee: 650,
  },
  {
    name: 'Dr. Meera Shah',
    department: 'Emergency & Critical Care',
    specialization: 'Emergency Veterinary Medicine',
    experienceYears: 11,
    consultationFee: 1200,
  },
  {
    name: 'Dr. Kavita Nair',
    department: 'Physiotherapy',
    specialization: 'Animal Rehabilitation',
    experienceYears: 5,
    consultationFee: 500,
  },
].map((vet) => ({
  ...vet,
  isActive: true,
  consultationTypes: ['in-person', 'online'],
  workingDays: [1, 2, 3, 4, 5, 6],
}));

async function seedVeterinarians() {
  try {
    const mongoUri =
      process.env.MONGO_URI || process.env.MONGODB_URI;

    if (!mongoUri) {
      throw new Error('MongoDB connection URI not found in .env');
    }

    await mongoose.connect(mongoUri);
    console.log('MongoDB connected successfully');

    let added = 0;
    let updated = 0;

    for (const vet of veterinarians) {
      const result = await Veterinarian.updateOne(
        {
          name: vet.name,
          department: vet.department,
        },
        {
          $set: vet,
        },
        {
          upsert: true,
          setDefaultsOnInsert: true,
        }
      );

      if (result.upsertedCount > 0) {
        added++;
      } else if (result.modifiedCount > 0) {
        updated++;
      }
    }

    console.log('-----------------------------');
    console.log(`New veterinarians added: ${added}`);
    console.log(`Existing records updated: ${updated}`);
    console.log('Veterinarian seeding completed!');
    console.log('-----------------------------');

  } catch (error) {
    console.error('Seeding failed:', error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedVeterinarians();

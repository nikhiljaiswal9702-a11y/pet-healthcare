const mongoose = require('mongoose');

const vetSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true }, // login account for the vet (role: vet)
    name: { type: String, required: true, trim: true },
    department: { type: String, required: true, index: true },
    specialization: String,
    experienceYears: Number,
    avatar: String,
    consultationFee: Number,
    workingDays: { type: [Number], default: [1, 2, 3, 4, 5] }, // 0 = Sunday
    slots: { type: [String], default: [] }, // 'HH:mm'
    consultationTypes: { type: [String], default: ['in-person', 'online'] },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Veterinarian', vetSchema);

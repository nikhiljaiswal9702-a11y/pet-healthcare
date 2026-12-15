const mongoose = require('mongoose');

const petSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: [true, 'Pet name is required'], trim: true, maxlength: 60 },
    type: { type: String, enum: ['Dog', 'Cat', 'Bird', 'Rabbit', 'Other'], required: [true, 'Pet type is required'] },
    breed: { type: String, trim: true },
    gender: { type: String, enum: ['Male', 'Female', 'Unknown'], default: 'Unknown' },
    dateOfBirth: Date,
    ageYears: { type: Number, min: 0, max: 60 },
    weight: { type: Number, min: 0, max: 2000 }, // kg
    color: { type: String, trim: true },
    photo: { url: String, publicId: String },
    allergies: { type: String, trim: true },
    medicalConditions: { type: String, trim: true },
    microchipNumber: { type: String, trim: true },
  },
  { timestamps: true }
);
petSchema.index({ owner: 1, name: 1 });

module.exports = mongoose.model('Pet', petSchema);

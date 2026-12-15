const mongoose = require('mongoose');

const prescriptionSchema = new mongoose.Schema(
  {
    pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    veterinarian: { type: mongoose.Schema.Types.ObjectId, ref: 'Veterinarian', required: true },
    appointment: { type: mongoose.Schema.Types.ObjectId, ref: 'Appointment' },
    medicineName: { type: String, required: [true, 'Medicine name is required'], trim: true },
    dosage: { type: String, required: [true, 'Dosage is required'], trim: true },
    frequency: { type: String, required: [true, 'Frequency is required'], trim: true },
    duration: { type: String, required: [true, 'Duration is required'], trim: true },
    instructions: { type: String, trim: true },
    prescribedDate: { type: Date, default: Date.now },
    expiryDate: { type: Date, default: null },
  },
  { timestamps: true }
);
prescriptionSchema.index({ owner: 1, prescribedDate: -1 });
prescriptionSchema.virtual('isActive').get(function () {
  return !this.expiryDate || this.expiryDate >= new Date();
});
prescriptionSchema.set('toJSON', { virtuals: true, transform: (d, r) => { delete r.id; delete r.__v; return r; } });

module.exports = mongoose.model('Prescription', prescriptionSchema);

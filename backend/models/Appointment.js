const mongoose = require('mongoose');

const ACTIVE = ['pending', 'confirmed'];

const appointmentSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true, index: true },
    veterinarian: { type: mongoose.Schema.Types.ObjectId, ref: 'Veterinarian', required: true },
    department: String,
    date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ }, // YYYY-MM-DD (clinic timezone)
    timeSlot: { type: String, required: true, match: /^\d{2}:\d{2}$/ }, // HH:mm
    type: { type: String, enum: ['in-person', 'online'], default: 'in-person' },
    reason: { type: String, required: [true, 'Reason / symptoms are required'], trim: true, maxlength: 1000 },
    notes: { type: String, trim: true, maxlength: 1000 },
    status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
    cancelReason: String,
    // Only set while the appointment is active. A unique index on it makes double-booking impossible
    // even when two requests arrive at exactly the same moment.
    slotKey: String,
  },
  { timestamps: true }
);

appointmentSchema.pre('validate', function (next) {
  const vet = this.veterinarian?._id || this.veterinarian; // may be populated
  this.slotKey = ACTIVE.includes(this.status) ? `${vet}_${this.date}_${this.timeSlot}` : undefined;
  next();
});
appointmentSchema.index({ slotKey: 1 }, { unique: true, partialFilterExpression: { slotKey: { $type: 'string' } } });
appointmentSchema.index({ owner: 1, date: 1 });
appointmentSchema.index({ veterinarian: 1, date: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);
module.exports.ACTIVE = ACTIVE;

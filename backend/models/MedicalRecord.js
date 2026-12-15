const mongoose = require('mongoose');

const recordSchema = new mongoose.Schema(
  {
    pet: { type: mongoose.Schema.Types.ObjectId, ref: 'Pet', required: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    veterinarian: { type: mongoose.Schema.Types.ObjectId, ref: 'Veterinarian' },
    type: {
      type: String,
      enum: ['consultation', 'vaccination', 'surgery', 'lab-report', 'document', 'other'],
      required: true,
    },
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 140 },
    date: { type: Date, required: true, default: Date.now },
    diagnosis: String,
    treatment: String,
    remarks: String, // veterinarian remarks
    vaccine: { name: String, nextDueDate: Date },
    followUpDate: Date,
    documents: [{ name: String, url: String, publicId: String, mimeType: String }],
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    uploadedByRole: { type: String, enum: ['owner', 'vet', 'admin'] },
  },
  { timestamps: true }
);
recordSchema.index({ pet: 1, date: -1 });

module.exports = mongoose.model('MedicalRecord', recordSchema);

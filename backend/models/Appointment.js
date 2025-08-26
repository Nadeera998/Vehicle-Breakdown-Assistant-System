const mongoose = require('mongoose');

const AppointmentSchema = new mongoose.Schema({
  center: { type: String, required: true },
  date: { type: String, required: true }, // YYYY-MM-DD
  time: { type: String, required: true },
  serviceType: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  status: { type: String, enum: ['PENDING', 'ACCEPTED', 'REJECTED'], default: 'PENDING' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  vehicleInfo: { type: String },
  notes: { type: String },
  estimatedCost: { type: Number },
  actualCost: { type: Number }
}, {
  timestamps: true
});

module.exports = mongoose.model('Appointment', AppointmentSchema); 
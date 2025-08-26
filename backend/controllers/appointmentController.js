const Appointment = require('../models/Appointment');

// Create a new appointment
exports.createAppointment = async (req, res) => {
  try {
    const { center, date, time, serviceType } = req.body;
    const appointment = new Appointment({ center, date, time, serviceType });
    await appointment.save();
    res.status(201).json(appointment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create appointment' });
  }
};

// Get all appointments
exports.getAllAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ createdAt: -1 });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
};

// Get today's appointments
exports.getTodaysAppointments = async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const appointments = await Appointment.find({ date: today });
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
};

// Update appointment by ID
exports.updateAppointment = async (req, res) => {
  try {
    const { center, date, time, serviceType } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { center, date, time, serviceType },
      { new: true }
    );
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update appointment' });
  }
};

// Delete appointment by ID
exports.deleteAppointment = async (req, res) => {
  try {
    await Appointment.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete appointment' });
  }
};

// Update appointment status
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update appointment status' });
  }
}; 
const User = require('../models/User');
const EmergencyRequest = require('../models/EmergencyRequest');
const Appointment = require('../models/Appointment');
const SparePart = require('../models/SparePart');

// Check if user is admin
const isAdmin = (user) => user.role === 'Admin';

// Get all users
exports.getAllUsers = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const users = await User.find({ role: { $ne: 'Admin' } })
      .select('-password')
      .sort({ createdAt: -1 });
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update user
exports.updateUser = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { fullName, phoneNumber, role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { fullName, phoneNumber, role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete user
exports.deleteUser = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all emergency requests
exports.getAllEmergencyRequests = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const requests = await EmergencyRequest.find()
      .populate('userId', 'fullName')
      .sort({ createdAt: -1 });
    
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update emergency request status
exports.updateEmergencyRequest = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { status } = req.body;
    const request = await EmergencyRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('userId', 'fullName');

    if (!request) {
      return res.status(404).json({ message: 'Emergency request not found' });
    }

    res.json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete emergency request
exports.deleteEmergencyRequest = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const request = await EmergencyRequest.findByIdAndDelete(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Emergency request not found' });
    }

    res.json({ message: 'Emergency request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all appointments
exports.getAllAppointments = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const appointments = await Appointment.find()
      .populate('user', 'fullName email phoneNumber')
      .sort({ createdAt: -1 });
    
    res.json(appointments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update appointment status
exports.updateAppointment = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json(appointment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete appointment
exports.deleteAppointment = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const appointment = await Appointment.findByIdAndDelete(req.params.id);
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json({ message: 'Appointment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all spare parts
exports.getAllSpareParts = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const spareParts = await SparePart.find()
      .populate('shopOwner', 'fullName')
      .sort({ createdAt: -1 });
    
    res.json(spareParts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update spare part
exports.updateSparePart = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const {
      name,
      description,
      price,
      category,
      stockQuantity,
      brand,
      model,
      year,
      condition
    } = req.body;

    const sparePart = await SparePart.findByIdAndUpdate(
      req.params.id,
      {
        name,
        description,
        price,
        category,
        stockQuantity,
        brand,
        model,
        year,
        condition
      },
      { new: true }
    ).populate('shopOwner', 'fullName');

    if (!sparePart) {
      return res.status(404).json({ message: 'Spare part not found' });
    }

    res.json(sparePart);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete spare part
exports.deleteSparePart = async (req, res) => {
  try {
    if (!isAdmin(req.user)) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const sparePart = await SparePart.findByIdAndDelete(req.params.id);
    if (!sparePart) {
      return res.status(404).json({ message: 'Spare part not found' });
    }

    res.json({ message: 'Spare part deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
}; 
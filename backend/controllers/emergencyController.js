const EmergencyRequest = require('../models/EmergencyRequest');

// Create new emergency request
exports.createRequest = async (req, res) => {
  try {
    console.log('Request body:', req.body); // For debugging
    const request = new EmergencyRequest({
      userId: req.user._id,
      name: req.body.name,
      phoneNumber: req.body.phoneNumber,
      location: req.body.location,
      vehicleMake: req.body.vehicleMake,
      vehicleModel: req.body.vehicleModel,
      vehicleYear: req.body.vehicleYear,
      vehicleColor: req.body.vehicleColor,
      breakdownType: req.body.breakdownType,
      notes: req.body.notes
    });

    const savedRequest = await request.save();
    res.status(201).json(savedRequest);
  } catch (error) {
    console.error('Error creating request:', error); // For debugging
    res.status(400).json({ message: error.message });
  }
};

// Get user's emergency requests
exports.getMyRequests = async (req, res) => {
  try {
    const requests = await EmergencyRequest.find({ userId: req.user._id })
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update emergency request
exports.updateRequest = async (req, res) => {
  try {
    const request = await EmergencyRequest.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json(request);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete emergency request
exports.deleteRequest = async (req, res) => {
  try {
    const request = await EmergencyRequest.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete emergency request (for service center owners)
exports.deleteRequestByServiceCenter = async (req, res) => {
  try {
    // Verify that the user is a service center owner
    if (req.user.role !== 'Service Center Owner') {
      return res.status(403).json({ message: 'Not authorized to delete requests' });
    }

    const request = await EmergencyRequest.findByIdAndDelete(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json({ message: 'Request deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all emergency requests (for service centers)
exports.getAllRequests = async (req, res) => {
  try {
    // Verify that the user is a service center owner
    if (req.user.role !== 'Service Center Owner') {
      return res.status(403).json({ message: 'Not authorized to view all requests' });
    }

    const requests = await EmergencyRequest.find()
      .sort({ createdAt: -1 })
      .select('name phoneNumber location vehicleMake vehicleModel vehicleYear vehicleColor breakdownType notes status createdAt userId'); // Include all fields including name and phoneNumber
    
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update request status
exports.updateRequestStatus = async (req, res) => {
  try {
    // Verify that the user is a service center owner
    if (req.user.role !== 'Service Center Owner') {
      return res.status(403).json({ message: 'Not authorized to update request status' });
    }

    const { status } = req.body;
    const request = await EmergencyRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.json(request);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
}; 
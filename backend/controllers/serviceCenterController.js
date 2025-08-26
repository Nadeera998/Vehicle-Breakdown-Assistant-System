const ServiceCenter = require('../models/ServiceCenter');

// Create a new service center
const createServiceCenter = async (req, res) => {
  try {
    let serviceCenterData = {
      ...req.body,
      owner: req.user.id, // Assuming user is authenticated
      isActive: true // Explicitly set as active
    };

    // Handle file upload
    if (req.file) {
      // Store the full URL path for the image
      const baseUrl = req.protocol + '://' + req.get('host');
      serviceCenterData.picture = `${baseUrl}/uploads/${req.file.filename}`;
    }

    // Parse services if it's a JSON string
    if (typeof serviceCenterData.services === 'string') {
      try {
        serviceCenterData.services = JSON.parse(serviceCenterData.services);
      } catch (e) {
        serviceCenterData.services = [];
      }
    }

    const serviceCenter = new ServiceCenter(serviceCenterData);
    await serviceCenter.save();

    res.status(201).json({
      success: true,
      data: serviceCenter,
      message: 'Service center created successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Get all service centers
const getAllServiceCenters = async (req, res) => {
  try {
    console.log('Fetching all service centers...');
    
    // Get only active service centers
    const serviceCenters = await ServiceCenter.find({ isActive: true })
      .populate('owner', 'fullName email')
      .populate('reviews.user', 'fullName email')
      .sort({ createdAt: -1 });
    
    console.log('Active service centers found:', serviceCenters.length);

    res.status(200).json({
      success: true,
      data: serviceCenters,
      count: serviceCenters.length
    });
  } catch (error) {
    console.error('Error in getAllServiceCenters:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Get service center by ID
const getServiceCenterById = async (req, res) => {
  try {
    const serviceCenter = await ServiceCenter.findById(req.params.id)
      .populate('owner', 'fullName email')
      .populate('reviews.user', 'fullName email');

    if (!serviceCenter) {
      return res.status(404).json({
        success: false,
        message: 'Service center not found'
      });
    }

    res.status(200).json({
      success: true,
      data: serviceCenter
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Update service center
const updateServiceCenter = async (req, res) => {
  try {
    // Ensure isActive is preserved unless explicitly provided
    const updateData = { ...req.body };
    if (updateData.isActive === undefined) {
      updateData.isActive = true; // Keep active by default
    }

    const serviceCenter = await ServiceCenter.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!serviceCenter) {
      return res.status(404).json({
        success: false,
        message: 'Service center not found'
      });
    }

    res.status(200).json({
      success: true,
      data: serviceCenter,
      message: 'Service center updated successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// Delete service center
const deleteServiceCenter = async (req, res) => {
  try {
    const serviceCenter = await ServiceCenter.findByIdAndDelete(req.params.id);

    if (!serviceCenter) {
      return res.status(404).json({
        success: false,
        message: 'Service center not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Service center deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// Add review to service center
const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const serviceCenterId = req.params.id;
    const userId = req.user.id;

    // Validate rating
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    const serviceCenter = await ServiceCenter.findById(serviceCenterId);
    if (!serviceCenter) {
      return res.status(404).json({
        success: false,
        message: 'Service center not found'
      });
    }

    // Check if user already reviewed this service center
    const existingReview = serviceCenter.reviews.find(
      review => review.user.toString() === userId
    );

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this service center'
      });
    }

    // Add the review
    serviceCenter.reviews.push({
      user: userId,
      rating: rating,
      comment: comment || '',
      date: new Date()
    });

    // Calculate new average rating
    const totalRating = serviceCenter.reviews.reduce((sum, review) => sum + review.rating, 0);
    serviceCenter.rating = totalRating / serviceCenter.reviews.length;

    await serviceCenter.save();

    // Populate user info for the response
    await serviceCenter.populate('reviews.user', 'fullName email');

    res.status(201).json({
      success: true,
      data: serviceCenter,
      message: 'Review added successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = {
  createServiceCenter,
  getAllServiceCenters,
  getServiceCenterById,
  updateServiceCenter,
  deleteServiceCenter,
  addReview
};

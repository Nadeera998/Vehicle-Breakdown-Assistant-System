const mongoose = require("mongoose");

const serviceCenterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide service center name'],
    trim: true,
  },
  address: {
    type: String,
    required: [true, 'Please provide address'],
    trim: true,
  },
  town: {
    type: String,
    required: [true, 'Please provide town'],
    trim: true,
  },
  phone: {
    type: String,
    required: [true, 'Please provide phone number'],
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  services: [{
    type: String,
    trim: true,
  }],
  hours: {
    type: String,
    trim: true,
  },
  picture: {
    type: String, // URL to uploaded image
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  rating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5,
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    rating: {
      type: Number,
      min: 1,
      max: 5,
    },
    comment: String,
    date: {
      type: Date,
      default: Date.now,
    },
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true
});

module.exports = mongoose.model("ServiceCenter", serviceCenterSchema);


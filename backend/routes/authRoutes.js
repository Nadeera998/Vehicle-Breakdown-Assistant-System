const express = require("express");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { signup, login } = require('../controllers/authController');

const router = express.Router();

// Signup Route
router.post("/signup", signup);
router.post("/login", login);

module.exports = router;

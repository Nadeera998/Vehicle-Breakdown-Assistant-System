const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const cors = require("cors");
const authRoutes = require('./routes/authRoutes');
const emergencyRoutes = require('./routes/emergencyRoutes');
const adminRoutes = require('./routes/adminRoutes');
const sparePartsRoutes = require('./routes/sparePartsRoutes');
const appointmentRoutes = require('./routes/appointmentRoutes');
const serviceCenterRoutes = require('./routes/serviceCenterRoutes');
const path = require('path');

dotenv.config();
connectDB();

const app = express();
app.use(express.json());
app.use(cors());

app.use("/api/auth", authRoutes);
app.use("/api/emergency", emergencyRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/spare-parts", sparePartsRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/service-centers", serviceCenterRoutes);
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

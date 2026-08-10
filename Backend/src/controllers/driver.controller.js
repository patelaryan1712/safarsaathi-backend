const bcrypt = require("bcrypt");

const service = require("../services/driver.service");
const db = require("../config/database");

const { generateToken } = require("../utils/jwt");
const driverService = require("../services/driver.service");

// ======================================================
// DRIVER REGISTER
// Creates user only
// ======================================================

exports.register = async (req, res) => {
  try {
    const exists = await service.findByEmail(req.body.email);

    if (exists) {
      return res.status(400).json({
        message: "User already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(req.body.password, 10);

    const userId = await service.createUser({
      name: req.body.name,

      phone: req.body.phone,

      email: req.body.email,

      password: hashedPassword,

      role: "DRIVER",
    });

    res.status(201).json({
      message: "Driver registered successfully",

      userId,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// DRIVER LOGIN
// ======================================================

exports.login = async (req, res) => {
  try {
    const user = await service.findByEmail(req.body.email);

    if (!user) {
      return res.status(404).json({
        message: "Driver not found",
      });
    }

    if (user.role !== "DRIVER") {
      return res.status(403).json({
        message: "Access denied. You are not a driver.",
      });
    }

    const match = await bcrypt.compare(
      req.body.password,

      user.password,
    );

    if (!match) {
      return res.status(401).json({
        message: "Invalid password",
      });
    }

    const token = generateToken({
      id: user.user_id,

      role: "DRIVER",
    });

    res.json({
      message: "Login successful",

      token,

      user: {
        id: user.user_id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// DRIVER VERIFICATION
// Creates drivers table data
// ======================================================

exports.completeVerification = async (req, res) => {
  try {
    console.log("========== DRIVER VERIFICATION ==========");

    console.log("REQ USER:", req.user);

    console.log("REQ BODY:", req.body);

    const driverId = await service.createDriver(req.user.id, req.body);

    console.log("CREATED DRIVER ID:", driverId);

    res.status(201).json({
      message: "Driver verification submitted",

      driverId,
    });
  } catch (err) {
    console.log("VERIFICATION ERROR:", err);

    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// GET RIDE REQUESTS
// ======================================================

exports.getRideRequests = async (req, res) => {
  try {
    const rides = await service.getRideRequests();

    res.json({
      success: true,
      rides,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// ACCEPT RIDE
// ======================================================

exports.acceptRide = async (req, res) => {
  try {
    await service.acceptRide(req.user.id, req.params.id);

    res.json({
      message: "Ride accepted",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// REJECT RIDE
// ======================================================

exports.rejectRide = async (req, res) => {
  try {
    await service.rejectRide(req.params.id);

    res.json({
      message: "Ride rejected",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// START RIDE
// ======================================================

exports.startRide = async (req, res) => {
  try {
    await service.startRide(req.params.id);

    res.json({
      message: "Ride started",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// COMPLETE RIDE
// ======================================================

exports.completeRide = async (req, res) => {
  try {
    await service.completeRide(req.params.id);

    res.json({
      message: "Ride completed",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// DRIVER RIDE HISTORY
// ======================================================

exports.getRideHistory = async (req, res) => {
  try {
    const rides = await service.getRideHistory(req.user.id);

    res.json({
      success: true,
      rides,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// DRIVER EARNINGS
// ======================================================

exports.getEarnings = async (req, res) => {
  try {
    const earnings = await service.getEarnings(req.user.id);

    res.json({
      success: true,
      earnings,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// UPDATE DRIVER LOCATION
// ======================================================

exports.updateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    await service.updateLocation(
      req.user.id,

      latitude,

      longitude,
    );

    res.json({
      message: "Location updated",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// DRIVER PROFILE
// ======================================================

exports.profile = async (req, res) => {
  try {
    const driver = await service.getDriver(req.user.id);

    if (!driver) {
      return res.status(404).json({
        message: "Driver profile not found",
      });
    }

    res.json(driver);
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// CHANGE AVAILABILITY
// ======================================================

exports.changeAvailability = async (req, res) => {
  try {
    await service.updateAvailability(
      req.user.id,

      req.body.availability_status,
    );

    res.json({
      message: "Availability updated",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// CURRENT RIDE
// ======================================================

exports.currentRide = async (req, res) => {
  try {
    const driver = await service.getDriver(req.user.id);

    if (!driver) {
      return res.status(404).json({
        message: "Driver not found",
      });
    }

    const ride = await service.getDriverCurrentRide(driver.driver_id);

    res.json({
      success: true,

      ride,
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// UPDATE DRIVER PROFILE
// ======================================================

exports.updateProfile = async (req, res) => {
  try {
    await service.updateProfile(req.user.id, req.body);

    res.json({
      message: "Driver profile updated",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};
// ======================================================
// CANCEL RIDE
// ======================================================

exports.cancelRide = async (req, res) => {
  try {
    const driverId = req.user.id;

    const tripId = req.params.id;

    const result = await service.cancelRide(driverId, tripId);

    if (result === 0) {
      return res.status(400).json({
        message: "Trip cannot be cancelled",
      });
    }

    res.json({
      message: "Trip cancelled successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// ======================================================
// ACCEPT RIDE
// ======================================================

exports.acceptRide = async (req, res) => {
  try {
    const driverId = req.user.id;
    const requestId = req.params.id;

    const result = await driverService.acceptRide(
      driverId,
      requestId,
    );

    try {
      const [driverRows] = await db.execute(
        `SELECT u.name AS full_name, u.phone, v.reg_number AS vehicle_number, v.model, d.current_lat, d.current_lng
         FROM users u
         JOIN drivers d ON u.user_id = d.user_id
         LEFT JOIN vehicles v ON d.driver_id = v.driver_id AND v.is_active = 1
         WHERE d.user_id = ?`,
        [driverId]
      );
      const driverInfo = driverRows[0] || {};

      if (global.io) {
        global.io.to(`ride_${requestId}`).emit("tripAccepted", {
          trip_id: result.trip_id,
          request_id: requestId,
          start_otp: result.start_otp,
          otp: result.start_otp,
          driver: {
            id: driverId,
            name: driverInfo.full_name || "Driver",
            phone: driverInfo.phone || "",
            vehicleNumber: driverInfo.vehicle_number || "N/A",
            vehicleModel: driverInfo.model || "",
            latitude: Number(driverInfo.current_lat) || 0,
            longitude: Number(driverInfo.current_lng) || 0,
          },
        });
        console.log(`✅ Emitted tripAccepted to room ride_${requestId} with start_otp: ${result.start_otp}`);
      }
    } catch (socketErr) {
      console.log("Socket emit error in acceptRide:", socketErr.message);
    }

    res.json({
      success: true,
      message: "Ride accepted",
      trip_id: result.trip_id,
      start_otp: result.start_otp,
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

exports.startRide = async (req, res) => {
  try {
    const userId = req.user.id;
    const tripId = req.params.id;
    const otp = req.body.otp;

    const result = await driverService.startRide(userId, tripId, otp);

    if (global.io) {
      const requestId = result?.request_id || result?.request_id || tripId;
      global.io.to(`ride_${requestId}`).emit("tripStarted", {
        trip_id: tripId,
        request_id: requestId,
        status: "IN_PROGRESS",
      });
      global.io.emit("tripStarted", {
        trip_id: tripId,
        request_id: requestId,
        status: "IN_PROGRESS",
      });
      console.log(`✅ Emitted tripStarted for trip ${tripId}`);
    }

    res.json({
      success: true,
      message: "Ride started successfully",
      ride: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.completeRide = async (req, res) => {
  try {
    const userId = req.user.id;
    const tripId = req.params.id;

    const result = await driverService.completeRide(userId, tripId);

    if (global.io) {
      const requestId = result?.request_id || tripId;
      global.io.to(`ride_${requestId}`).emit("tripCompleted", {
        trip_id: tripId,
        request_id: requestId,
        status: "COMPLETED",
      });
      global.io.emit("tripCompleted", {
        trip_id: tripId,
        request_id: requestId,
        status: "COMPLETED",
      });
      console.log(`✅ Emitted tripCompleted for trip ${tripId}`);
    }

    res.json({
      success: true,
      message: "Ride completed successfully",
      ride: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
exports.getRideHistory = async (req, res) => {
  try {
    const userId = req.user.id;

    const rides = await driverService.getRideHistory(userId);

    res.json({
      success: true,
      rides,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getDocuments = async (req, res) => {
  try {
    const driverId = req.user.id;
    const profile = await driverService.getDriver(driverId);
    
    const driver = profile || {};
    
    res.json([
      { key: "aadhaar", title: "Aadhaar Card", status: driver.aadhaar_image ? "approved" : "missing" },
      { key: "license_front", title: "Driving License - Front", status: driver.license_front_image ? "approved" : "missing" },
      { key: "license_back", title: "Driving License - Back", status: driver.license_back_image ? "approved" : "missing" },
      { key: "selfie", title: "Selfie Image", status: driver.selfie_image ? "approved" : "missing" },
    ]);
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.uploadDocument = async (req, res) => {
  try {
    const driverId = req.user.id;
    const documentType = req.body.document_type;
    
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No document file provided" });
    }

    if (!documentType) {
      return res.status(400).json({ success: false, message: "Document type is required" });
    }

    // Pass relative path starting with uploads/profile
    const filePath = req.file.path;
    
    await driverService.uploadDocument(driverId, documentType, filePath);

    res.json({
      success: true,
      message: "Document uploaded successfully",
      file: filePath
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

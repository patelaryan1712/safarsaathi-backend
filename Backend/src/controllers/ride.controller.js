const service = require("../services/ride.service");
const db = require("../config/database");

// USER

exports.create = async (req, res) => {
  try {
    if (!req.body.pickup_latitude || !req.body.pickup_longitude || !req.body.drop_latitude || !req.body.drop_longitude) {
      return res.status(400).json({
        success: false,
        message: "Pickup and drop coordinates are required",
      });
    }
    const requestId = await service.create({
      user_id: req.user.id,
      ...req.body,
    });

    const distance = req.body.estimated_distance_km || req.body.distance_km || req.body.distance || 0;
    const fare = req.body.estimated_fare || req.body.fare || 0;

    global.io.emit("newRideRequest", {
      request_id: requestId,
      ride_id: requestId,
      rider_id: req.user.id,
      rider_name: req.user.name || req.user.full_name || "Passenger",
      pickup: req.body.pickup_address,
      pickup_address: req.body.pickup_address,
      drop: req.body.drop_address,
      drop_address: req.body.drop_address,
      estimated_distance_km: distance,
      distance_km: distance,
      estimated_fare: fare,
      fare: fare,
      status: "PENDING",
    });
    res.status(201).json({
      success: true,
      message: "Ride request created successfully",
      request_id: requestId,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getAll = async (req, res) => {
  try {
    const rides = await service.getAll(req.user.id);

    res.json({
      success: true,
      rides,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getOne = async (req, res) => {
  try {
    const ride = await service.getById(req.params.id);

    if (!ride) {
      return res.status(404).json({
        success: false,
        message: "Ride request not found",
      });
    }

    res.json({
      success: true,
      ride,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

//DRIVER

// available

exports.available = async (req, res) => {
  try {
    const rides = await service.getAvailable();

    res.json({
      success: true,
      rides,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.accept = async (req, res) => {
  try {
    const userId = req.user.id;
    const requestId = req.params.id;

    const [driver] = await db.execute(
      `
            SELECT driver_id
            FROM drivers
            WHERE user_id = ?
            `,
      [userId],
    );

    if (driver.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Driver profile not found",
      });
    }

    const driverId = driver[0].driver_id;

    const result = await service.accept(driverId, requestId);

    res.json({
      success: true,
      message: "Ride accepted successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.enRoute = async (req, res) => {
  try {
    await service.enRoute(req.params.id);

    res.json({
      success: true,
      message: "Driver is on the way",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.arrive = async (req, res) => {
  try {
    await service.arrive(req.params.id);

    res.json({
      success: true,
      message: "Driver arrived",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.start = async (req, res) => {
  try {
    await service.start(req.params.id);

    if (global.io) {
      global.io.to(`ride_${req.params.id}`).emit("tripStarted", {
        trip_id: req.params.id,
        status: "IN_PROGRESS",
      });
      global.io.emit("tripStarted", {
        trip_id: req.params.id,
        status: "IN_PROGRESS",
      });
    }

    res.json({
      success: true,
      message: "Ride started",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.complete = async (req, res) => {
  try {
    const result = await service.complete(req.params.id);

    if (global.io) {
      const requestId = result?.request_id || req.params.id;
      global.io.to(`ride_${requestId}`).emit("tripCompleted", {
        trip_id: req.params.id,
        status: "COMPLETED",
      });
      global.io.emit("tripCompleted", {
        trip_id: req.params.id,
        status: "COMPLETED",
      });
    }

    res.json({
      success: true,
      message: "Ride completed",
      ride: result
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.cancel = async (req, res) => {
  try {
    await service.cancel(req.params.id, "RIDER", req.body.cancellation_reason);

    res.json({
      success: true,
      message: "Ride cancelled successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.driverCancel = async (req, res) => {
  try {
    await service.driverCancel(req.params.id, req.body.cancellation_reason);

    res.json({
      success: true,
      message: "Ride cancelled by driver",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.currentRide = async (req, res) => {
  try {
    const userId = req.user.id;

    let ride = await service.getDriverCurrentRide(userId);
    if (!ride) {
      ride = await service.getRiderCurrentRide(userId);
    }

    res.json({
      success: true,
      ride,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.updateLocation = async (req, res) => {
  try {
    if (!req.body.latitude || !req.body.longitude) {
      return res.status(400).json({
        success: false,
        message: "Latitude and longitude are required",
      });
    }
    const userId = req.user.id;

    await service.updateLocation(userId, req.body.latitude, req.body.longitude);

    // realtime update
    global.io.emit("driverLocationUpdate", {
      driver_id: userId,
      latitude: req.body.latitude,
      longitude: req.body.longitude,
    });

    res.json({
      success: true,
      message: "Driver location updated",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

exports.verifyOtp = async (req, res) => {
  try {
    if (!req.body.otp) {
      return res.status(400).json({
        success: false,
        message: "OTP is required",
      });
    }
    await service.verifyOtp(req.params.id, req.body.otp);

    res.json({
      success: true,
      message: "OTP verified successfully",
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};

exports.getDriverLocation = async (req, res) => {
  try {
    const location = await service.getDriverLocation(req.params.id);

    if (!location) {
      return res.status(404).json({
        success: false,
        message: "Driver location not found",
      });
    }

    res.json({
      success: true,
      driver_location: location,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message,
    });
  }
};

const service = require("../services/sharedRide.service");

// Create Shared Ride
exports.create = async (req, res) => {
  try {
    const id = await service.createSharedRide(req.body);

    res.status(201).json({
      message: "Shared ride created successfully",
      sharedRideId: id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get Shared Ride
exports.getById = async (req, res) => {
  try {
    const data = await service.getById(req.params.id);

    if (!data) return res.status(404).json({ message: "Not found" });

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//  My Shared Rides
exports.my = async (req, res) => {
  try {
    const data = await service.getMySharedRides(req.user.id);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

//  Join Shared Rides
exports.join = async (req, res) => {
  try {
    await service.joinSharedRide(req.params.share_group_id, req.user.id);

    res.json({
      message: "Joined shared ride",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

// Leave Shared Ride
exports.leave = async (req, res) => {
  try {
    await service.leaveSharedRide(req.params.share_group_id);

    res.json({
      message: "Left shared ride successfully",
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

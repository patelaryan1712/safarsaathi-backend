const service = require("../services/rideMatch.service");

// Create Request
exports.create = async (req, res) => {
  try {
    const id = await service.createRequest(req.body);

    res.status(201).json({
      message: "Ride match request created successfully",
      requestId: id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// My Requests
exports.myRequests = async (req, res) => {
  try {
    const data = await service.getUserRequests(req.params.ride_id);

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Available Requests (Driver)
exports.available = async (req, res) => {
  try {
    const data = await service.getAvailableRequests();

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const service = require("../services/shareGroup.service");

exports.create = async (req, res) => {
  try {
    const id = await service.createGroup(req.body);
    res.status(201).json({
      message: "Group created successfully",
      groupId: id,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAll = async (req, res) => {
  try {
    res.json(await service.getGroups());
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    res.json(await service.getGroup(req.params.id));
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.assignDriver = async (req, res) => {
  try {
    await service.assignDriver(req.params.id, req.body.vehicle_id);
    res.json({ message: "Vehicle assigned successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.status = async (req, res) => {
  try {
    await service.updateStatus(req.params.id, req.body.status);
    res.json({ message: "Status updated successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.passengers = async (req, res) => {
  try {
    await service.updatePassengers(req.params.id, req.body.total_seats_used);
    res.json({ message: "Passenger count updated successfully" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

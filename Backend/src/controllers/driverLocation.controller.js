const service = require("../services/driverLocation.service");

exports.save = async (req, res) => {
  try {
    const exists = await service.findByDriver(req.user.id);

    if (exists) {
      await service.update(req.user.id, req.body);

      return res.json({
        message: "Location updated successfully",
      });
    }

    await service.create(req.user.id, req.body);

    res.status(201).json({
      message: "Location saved successfully",
    });
  } catch (err) {
    res.status(500).json({
      message: err.message,
    });
  }
};

exports.getMine = async (req, res) => {
  const data = await service.get(req.user.id);

  res.json(data);
};

exports.remove = async (req, res) => {
  await service.remove(req.user.id);

  res.json({
    message: "Location removed successfully",
  });
};


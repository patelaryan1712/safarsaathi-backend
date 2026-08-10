const service = require("../services/adminRide.service");

exports.getAll = async (req, res) => {
  const rides = await service.getAll();

  res.json(rides);
};

exports.getOne = async (req, res) => {
  const ride = await service.getOne(req.params.id);

  if (!ride) {
    return res.status(404).json({
      message: "Ride not found",
    });
  }

  res.json(ride);
};

exports.cancel = async (req, res) => {
  await service.cancel(
    req.params.id,

    req.body.reason,
  );

  res.json({
    message: "Ride cancelled",
  });
};

exports.stats = async (req, res) => {
  const stats = await service.stats();

  res.json(stats);
};

const Joi = require("joi");

exports.createShareGroupSchema = Joi.object({
  max_passengers: Joi.number().min(1).max(10).default(4),

  total_route_distance: Joi.number().allow(null),
});

exports.assignDriverSchema = Joi.object({
  vehicle_id: Joi.number().required(),
});

exports.statusSchema = Joi.object({
  status: Joi.string()
    .valid("FORMING", "LOCKED", "ASSIGNED", "IN_PROGRESS", "COMPLETED", "CANCELLED")
    .required(),
});

exports.passengerSchema = Joi.object({
  total_seats_used: Joi.number().required(),
});

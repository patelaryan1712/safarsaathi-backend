const Joi = require("joi");

exports.createRideMatchSchema = Joi.object({
  ride_id: Joi.number().required(),
  preferred_matching_radius: Joi.number().default(2.0),
  preferred_wait_time: Joi.number().default(300),
});
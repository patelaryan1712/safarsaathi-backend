const Joi = require("joi");

exports.adminCancelRideSchema = Joi.object({
  reason: Joi.string().required(),
});

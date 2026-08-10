const Joi = require("joi");

exports.locationSchema = Joi.object({
  latitude: Joi.number().min(-90).max(90).required(),

  longitude: Joi.number().min(-180).max(180).required(),

  heading: Joi.number().min(0).max(360).allow(null),

  speed_kmph: Joi.number().min(0).allow(null),
});

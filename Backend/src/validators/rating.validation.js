const Joi = require("joi");

exports.createRatingSchema = Joi.object({
  trip_id: Joi.number().optional().allow(null),
  ratee_id: Joi.number().optional().allow(null),
  rating_value: Joi.number().min(1).max(5).required(),
  comment: Joi.string().allow("").max(500).optional(),
});

exports.updateRatingSchema = Joi.object({
  rating_value: Joi.number().min(1).max(5).required(),
  comment: Joi.string().allow("").max(500).required(),
});
const Joi = require("joi");

exports.createSharedRideSchema = Joi.object({
  ride_id: Joi.number().required(),
  share_group_id: Joi.number().required(),
  matching_score: Joi.number().optional(),
  savings_amount: Joi.number().optional(),
  route_similarity: Joi.number().optional(),
  estimated_detour_km: Joi.number().optional(),
});

  const Joi = require("joi");

  // ======================================================
  // CREATE VEHICLE
  // ======================================================

  exports.createVehicleSchema = Joi.object({

      reg_number: Joi.string()
          .max(20)
          .required(),

      make: Joi.string()
          .max(50)
          .required(),

      model: Joi.string()
          .max(50)
          .required(),

      vehicle_type: Joi.string()
          .valid("CAB")
          .required(),

      total_seats: Joi.number()
          .integer()
          .min(1)
          .max(10)
          .required()

  });


  // ======================================================
  // UPDATE VEHICLE
  // ======================================================

  exports.updateVehicleSchema = Joi.object({

      reg_number: Joi.string()
          .max(20),

      make: Joi.string()
          .max(50),

      model: Joi.string()
          .max(50),

      vehicle_type: Joi.string()
          .valid("CAB"),

      total_seats: Joi.number()
          .integer()
          .min(1)
          .max(10),

      is_active: Joi.boolean()

  });
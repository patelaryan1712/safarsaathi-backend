const Joi = require("joi");

// ======================================================
// CREATE RIDE
// ======================================================

exports.createRideSchema = Joi.object({

    ride_mode: Joi.string()
        .valid("PRIVATE", "SHARED")
        .required(),

    pickup_address: Joi.string()
        .max(255)
        .required(),

    pickup_latitude: Joi.number()
        .required(),

    pickup_longitude: Joi.number()
        .required(),

    drop_address: Joi.string()
        .max(255)
        .required(),

    drop_latitude: Joi.number()
        .required(),

    drop_longitude: Joi.number()
        .required(),

    distance_km: Joi.number()
        .min(0)
        .optional(),

    estimated_distance_km: Joi.number()
        .min(0)
        .optional(),

    fare: Joi.number()
        .min(0)
        .optional(),

    estimated_fare: Joi.number()
        .min(0)
        .optional(),

    requested_seats: Joi.number()
        .min(1)
        .optional()

}).unknown(true);

// ======================================================
// CANCEL RIDE (RIDER)
// ======================================================

exports.cancelSchema = Joi.object({

    cancellation_reason: Joi.string()
        .min(3)
        .max(255)
        .required()

});

// ======================================================
// CANCEL RIDE (DRIVER)
// ======================================================

exports.driverCancelSchema = Joi.object({

    cancellation_reason: Joi.string()
        .min(3)
        .max(255)
        .required()

});

// ======================================================
// VERIFY START OTP
// ======================================================

exports.verifyOtpSchema = Joi.object({

    otp: Joi.string()
        .length(4)
        .pattern(/^[0-9]+$/)
        .required()

});
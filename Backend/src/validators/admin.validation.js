const Joi = require("joi");


// Ride ID validation

exports.rideIdSchema = Joi.object({

    id: Joi.number()
        .integer()
        .required()

});


// Cancel ride validation

exports.cancelRideSchema = Joi.object({

    reason: Joi.string()
        .max(500)
        .required()

});



// ==========================
// UPDATE USER STATUS
// ==========================



exports.updateStatusSchema = Joi.object({

    status: Joi.string()
        .valid(
            "ACTIVE",
            "SUSPENDED",
            "DELETED"
        )
        .required()

});



// ==========================
// CHANGE USER ROLE
// ==========================

exports.changeRoleSchema = Joi.object({

    role: Joi.string()
        .valid(
            "RIDER",
            "DRIVER",
            "ADMIN"
        )
        .required()

});
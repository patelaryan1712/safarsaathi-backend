const Joi = require("joi");


// ======================================================
// CREATE NOTIFICATION
// ======================================================

exports.createNotificationSchema = Joi.object({

    user_id: Joi.number()
        .integer()
        .required(),

    title: Joi.string()
        .min(3)
        .max(100)
        .required(),

    message: Joi.string()
        .min(3)
        .required(),

    type: Joi.string()
        .valid(
            "RIDE",
            "PAYMENT",
            "SYSTEM",
            "PROMOTION",
            "ALERT"
        )
        .required()

});



// ======================================================
// NOTIFICATION ID PARAM
// ======================================================

exports.notificationIdSchema = Joi.object({

    id: Joi.number()
        .integer()
        .required()

});



// ======================================================
// ADMIN SEND NOTIFICATION TO USER
// ======================================================

exports.sendNotificationSchema = Joi.object({

    user_id: Joi.number()
        .integer()
        .required(),

    title: Joi.string()
        .required(),

    message: Joi.string()
        .required(),

    type: Joi.string()
        .valid(
            "RIDE",
            "PAYMENT",
            "SYSTEM",
            "PROMOTION",
            "ALERT"
        )
        .required()

});



// ======================================================
// ADMIN SEND DRIVER NOTIFICATION
// ======================================================

exports.sendDriverNotificationSchema = Joi.object({

    driver_id: Joi.number()
        .integer()
        .required(),

    title: Joi.string()
        .required(),

    message: Joi.string()
        .required(),

    type: Joi.string()
        .valid(
            "RIDE",
            "PAYMENT",
            "SYSTEM",
            "PROMOTION",
            "ALERT"
        )
        .required()

});



// ======================================================
// ADMIN SEND RIDER NOTIFICATION
// ======================================================

exports.sendRiderNotificationSchema = Joi.object({

    rider_id: Joi.number()
        .integer()
        .required(),

    title: Joi.string()
        .required(),

    message: Joi.string()
        .required(),

    type: Joi.string()
        .valid(
            "RIDE",
            "PAYMENT",
            "SYSTEM",
            "PROMOTION",
            "ALERT"
        )
        .required()

});



// ======================================================
// ADMIN BROADCAST NOTIFICATION
// ======================================================

exports.broadcastNotificationSchema = Joi.object({

    title: Joi.string()
        .required(),

    message: Joi.string()
        .required(),

    type: Joi.string()
        .valid(
            "RIDE",
            "PAYMENT",
            "SYSTEM",
            "PROMOTION",
            "ALERT"
        )
        .required()

});
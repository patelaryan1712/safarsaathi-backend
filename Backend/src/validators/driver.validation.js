const Joi = require("joi");



/*
|--------------------------------------------------------------------------
| Driver Basic Registration
| users table
|--------------------------------------------------------------------------
*/

exports.registerDriverSchema = Joi.object({

  name: Joi.string()
    .min(3)
    .required(),

  phone: Joi.string()
    .min(10)
    .max(15)
    .required(),

  email: Joi.string()
    .email()
    .required(),

  password: Joi.string()
    .min(6)
    .required(),

  role: Joi.string()
    .valid("DRIVER")
    .optional()

});



/*
|--------------------------------------------------------------------------
| Driver Login
| users table
|--------------------------------------------------------------------------
*/

exports.loginDriverSchema = Joi.object({

  email: Joi.string()
    .email()
    .required(),

  password: Joi.string()
    .required()

});



/*
|--------------------------------------------------------------------------
| Driver Availability
| drivers table
|--------------------------------------------------------------------------
*/

exports.availabilitySchema = Joi.object({

  availability_status: Joi.string()
    .valid(
      "ONLINE",
      "OFFLINE",
      "ON_RIDE"
    )
    .required()

});



/*
|--------------------------------------------------------------------------
| Driver Verification
| drivers table
|--------------------------------------------------------------------------
| After login:
| License
| Aadhaar
| Documents
|--------------------------------------------------------------------------
*/

exports.verificationSchema = Joi.object({

  license_number: Joi.string()
    .required(),

  license_expiry: Joi.date()
    .required(),

  driving_experience_years: Joi.number()
    .integer()
    .min(0)
    .required(),

  aadhaar_number: Joi.string()
    .required(),

  aadhaar_image: Joi.string()
    .allow(null, "")
    .optional(),

  license_front_image: Joi.string()
    .allow(null, "")
    .optional(),

  license_back_image: Joi.string()
    .allow(null, "")
    .optional(),

  selfie_image: Joi.string()
    .allow(null, "")
    .optional()

});
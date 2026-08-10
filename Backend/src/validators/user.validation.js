const Joi = require("joi");

/*
|--------------------------------------------------------------------------
| Register //change
|--------------------------------------------------------------------------
*/

exports.registerSchema = Joi.object({

  name: Joi.string()
    .min(2)
    .required(),

  phone: Joi.string()
    .min(10)
    .max(15)
    .required(),

  email: Joi.string()
    .email()
    .optional(),

  password: Joi.string()
    .min(6)
    .required(),

  role: Joi.string()
    .valid("RIDER", "DRIVER")
    .default("RIDER")
    .optional()

});
/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
*/

exports.loginSchema = Joi.object({
  email: Joi.string()
    .email()
    .required(),

  password: Joi.string()
    .required(),
});


/*
|--------------------------------------------------------------------------
| Update Profile
|--------------------------------------------------------------------------
*/

exports.updateSchema = Joi.object({

  name: Joi.string()
    .min(2)
    .optional(),

  email: Joi.string()
    .email()
    .optional(),

  phone: Joi.string()
    .min(10)
    .max(15)
    .optional(),

  gender: Joi.string()
    .valid("M", "F", "OTHER", "MALE", "FEMALE", "Male", "Female", "m", "f", "other", "male", "female")
    .allow("", null)
    .optional(),

  dob: Joi.date()
    .allow("", null)
    .optional(),

  profile_image: Joi.string()
    .optional(),

});

/*
|--------------------------------------------------------------------------
| Change Password
|--------------------------------------------------------------------------
*/

exports.changePasswordSchema =
Joi.object({
  oldPassword:
  Joi.string()
  .required(),

  newPassword:
  Joi.string()
  .min(6)
  .required(),
});


/*
|--------------------------------------------------------------------------
| Forgot Password
|--------------------------------------------------------------------------
*/

exports.forgotPasswordSchema =
Joi.object({
  email:
  Joi.string()
  .email()
  .required(),
});
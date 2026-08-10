const Joi = require("joi");


exports.createPaymentSchema = Joi.object({
  trip_id: Joi.number().required(),
  amount: Joi.number().required(),
  method: Joi.string()
    .valid("CASH", "UPI", "CARD", "WALLET")
    .required(),
});


exports.paySchema = Joi.object({

  txn_reference: Joi.string()
    .allow("", null)

});
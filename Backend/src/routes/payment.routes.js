const router = require("express").Router();

const controller = require("../controllers/payment.controller");

const { authMiddleware } = require("../middleware/auth.middleware");

const { validate } = require("../middleware/validate.middleware");

const { 
    createPaymentSchema,
    paySchema
} = require("../validators/payment.validation");


router.use(authMiddleware);


// CREATE PAYMENT
router.post(
    "/",
    validate(createPaymentSchema),
    controller.create
);


// PAYMENT HISTORY  <-- MOVE HERE

router.get(
    "/history",
    controller.history
);


// GET PAYMENT

router.get(
    "/:tripPassengerId",
    controller.get
);


// PAY PAYMENT

router.patch(
    "/:id/pay",
    validate(paySchema),
    controller.pay
);


// REFUND PAYMENT

router.patch(
    "/:id/refund",
    controller.refund
);


module.exports = router;
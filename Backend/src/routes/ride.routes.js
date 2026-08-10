const router = require("express").Router();

const controller = require("../controllers/ride.controller");
const { authMiddleware } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");
const {
    createRideSchema,
    cancelSchema
} = require("../validators/ride.validation");

router.use(authMiddleware);

// Rider
router.post("/", validate(createRideSchema), controller.create);
router.get("/", controller.getAll);

// Driver routes (static)
router.get("/available", controller.available);
router.get("/current-ride", controller.currentRide);

router.patch("/:id/accept", controller.accept);
router.patch("/:id/en-route", controller.enRoute);
router.patch("/:id/arrive", controller.arrive);
router.patch("/:id/verify-otp", controller.verifyOtp);
router.patch("/:id/start", controller.start);
router.patch("/:id/complete", controller.complete);
router.patch("/:id/driver-cancel", validate(cancelSchema), controller.driverCancel);

router.patch(
    "/location",
    controller.updateLocation
);
// Driver location
router.get("/:id/driver-location", controller.getDriverLocation);



// Rider routes with :id
router.get("/:id", controller.getOne);
router.patch("/:id/cancel", validate(cancelSchema), controller.cancel);

console.log("RIDE ROUTES LOADED");
module.exports = router;
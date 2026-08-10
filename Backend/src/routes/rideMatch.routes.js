const router = require("express").Router();

const controller = require("../controllers/rideMatch.controller");

const { authMiddleware } = require("../middleware/auth.middleware");

const { allowRoles } = require("../middleware/role.middleware");

const { validate } = require("../middleware/validate.middleware");

const { createRideMatchSchema, } = require("../validators/rideMatch.validation");

router.use(authMiddleware);

/*
|--------------------------------------------------------------------------
| USER ROUTES
|--------------------------------------------------------------------------
*/

router.post(
  "/",
  allowRoles("RIDER"),
  validate(createRideMatchSchema),
  controller.create
);

router.get(
  "/my/:ride_id",
  allowRoles("RIDER"),
  controller.myRequests
);

/*
|--------------------------------------------------------------------------
| DRIVER ROUTES
|--------------------------------------------------------------------------
*/

router.get(
  "/available",
  allowRoles("DRIVER"),
  controller.available
);

module.exports = router;
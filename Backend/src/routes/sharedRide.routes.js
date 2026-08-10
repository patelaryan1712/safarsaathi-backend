const router = require("express").Router();

const controller = require("../controllers/sharedRide.controller");

const { authMiddleware } = require("../middleware/auth.middleware");
const { allowRoles } = require("../middleware/role.middleware");
const { validate } = require("../middleware/validate.middleware");

const { createSharedRideSchema, } = require("../validators/sharedRide.validation");

router.use(authMiddleware);

// USER ROUTES
router.post(
  "/",
  allowRoles("RIDER"),
  validate(createSharedRideSchema),
  controller.create,
);

router.post(
  "/:share_group_id/join",

  allowRoles("RIDER"),

  controller.join
);

router.get("/my", allowRoles("RIDER"), controller.my);

router.patch("/:share_group_id/leave", allowRoles("RIDER"), controller.leave);

// COMMON ROUTES
router.get("/:id", controller.getById);

module.exports = router;

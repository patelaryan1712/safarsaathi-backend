const router = require("express").Router();

const controller = require("../controllers/shareGroup.controller");

const { authMiddleware } = require("../middleware/auth.middleware");

const { allowRoles } = require("../middleware/role.middleware");

const { validate } = require("../middleware/validate.middleware");

const {
  createShareGroupSchema,
  assignDriverSchema,
  statusSchema,
  passengerSchema,
} = require("../validators/shareGroup.validation");

router.use(authMiddleware);

// admin

router.post(
  "/",
  allowRoles("ADMIN"),
  validate(createShareGroupSchema),
  controller.create,
);

router.get("/", controller.getAll);

router.get("/:id", controller.getOne);

router.patch(
  "/:id/assign-driver",
  allowRoles("ADMIN"),
  validate(assignDriverSchema),
  controller.assignDriver,
);

router.patch(
  "/:id/status",
  allowRoles("ADMIN"),
  validate(statusSchema),
  controller.status,
);

router.patch(
  "/:id/passengers",
  allowRoles("ADMIN"),
  validate(passengerSchema),
  controller.passengers,
);

module.exports = router;

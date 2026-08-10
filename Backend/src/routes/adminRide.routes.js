const router = require("express").Router();

const controller = require("../controllers/adminRide.controller");

const { authMiddleware } = require("../middleware/auth.middleware");

const { allowRoles } = require("../middleware/role.middleware");

const { validate } = require("../middleware/validate.middleware");

const { adminCancelRideSchema,} = require("../validators/adminRide.validation");

router.use(authMiddleware);

router.use(allowRoles("ADMIN"));

router.get("/", controller.getAll);

router.get("/stats", controller.stats);

router.get("/:id", controller.getOne);

router.patch("/:id/cancel", validate(adminCancelRideSchema), controller.cancel,);

module.exports = router;

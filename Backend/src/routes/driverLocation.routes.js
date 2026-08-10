const router = require("express").Router();

const controller = require("../controllers/driverLocation.controller");

const { authMiddleware } = require("../middleware/auth.middleware");

const { allowRoles } = require("../middleware/role.middleware");

const { validate } = require("../middleware/validate.middleware");

const { locationSchema } = require("../validators/driverLocation.validation");

router.use(authMiddleware);

router.use(allowRoles("DRIVER"));

router.post("/", validate(locationSchema), controller.save,);

router.patch("/", validate(locationSchema), controller.save, );

router.get("/me", controller.getMine,);

router.delete("/", controller.remove,);

module.exports = router;

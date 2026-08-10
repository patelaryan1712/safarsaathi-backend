const router = require("express").Router();

const controller = require("../controllers/vehicle.controller");

const { authMiddleware } = require("../middleware/auth.middleware");

const { allowRoles } = require("../middleware/role.middleware");

const { validate } = require("../middleware/validate.middleware");

const { createVehicleSchema,updateVehicleSchema,} = require("../validators/vehicle.validation");

router.use(authMiddleware);

router.use(allowRoles("DRIVER"));

router.post("/",validate(createVehicleSchema),controller.create,);

router.get("/",controller.getAll,);

router.get("/:id",controller.getOne,);

router.put("/:id",validate(updateVehicleSchema),controller.update,);

router.delete("/:id",controller.remove,);

module.exports = router;

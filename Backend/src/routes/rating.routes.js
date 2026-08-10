const router = require("express").Router();

const controller = require("../controllers/rating.controller");

const { authMiddleware } = require("../middleware/auth.middleware");
const { validate } = require("../middleware/validate.middleware");

const {
    createRatingSchema,
    updateRatingSchema,
} = require("../validators/rating.validation");

router.use(authMiddleware);

// CREATE RATING
router.post(
    "/",
    validate(createRatingSchema),
    controller.create
);

// GET DRIVER RATINGS
router.get(
    "/driver/:driverId",
    controller.getDriver
);

// GET RATING BY TRIP
router.get(
    "/trip/:tripId",
    controller.getRide
);

// GET MY RATINGS
router.get(
    "/me",
    controller.getMine
);

router.get(
    "/average/:driverId",
    controller.getAverage
);

router.patch(
    "/:id",
    validate(updateRatingSchema),
    controller.update
);

router.delete(
    "/:id",
    controller.remove
);

module.exports = router;
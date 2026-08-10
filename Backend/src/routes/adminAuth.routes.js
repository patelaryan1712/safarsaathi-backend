const router = require("express").Router();

const controller = require("../controllers/adminAuth.controller");


const rateLimit = require("express-rate-limit");

const adminAuthLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 requests per windowMs
    message: {
        success: false,
        message: "Too many attempts. Please try again after 15 minutes."
    }
});

// Public Admin APIs

// Register Admin
router.post(
    "/register",
    adminAuthLimiter,
    controller.register
);


// Login Admin
router.post(
    "/login",
    adminAuthLimiter,
    controller.login
);


module.exports = router;
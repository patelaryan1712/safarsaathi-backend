const router = require("express").Router();

const controller = require("../controllers/driver.controller");

const {
    authMiddleware,
    authorizeDriver
} = require("../middleware/auth.middleware");

const {
    validate
} = require("../middleware/validate.middleware");

const upload = require("../middleware/upload.middleware");


const {
    registerDriverSchema,
    loginDriverSchema,
    availabilitySchema,
    verificationSchema
} = require("../validators/driver.validation");






// ======================================================
// DRIVER REGISTER
// ======================================================

router.post(
    "/register",
    validate(registerDriverSchema),
    controller.register
);



// ======================================================
// DRIVER LOGIN
// ======================================================

router.post(
    "/login",
    validate(loginDriverSchema),
    controller.login
);



// ======================================================
// DRIVER VERIFICATION
// ======================================================

router.post(
    "/verification",
    (req,res,next)=>{
        next();
    },
    authMiddleware,
     authorizeDriver,
    (req,res,next)=>{
    next();
    },
    validate(verificationSchema),
    controller.completeVerification
);



// ======================================================
// DRIVER PROFILE
// ======================================================

router.get(
    "/profile",
    authMiddleware,
     authorizeDriver,
    controller.profile
);



// ======================================================
// DRIVER AVAILABILITY
// ======================================================

router.patch(
    "/availability",
    authMiddleware,
     authorizeDriver,
    validate(availabilitySchema),
    controller.changeAvailability
);



// ======================================================
// DRIVER CURRENT RIDE
// ======================================================

router.get(
    "/current-ride",
    authMiddleware,
     authorizeDriver,
    controller.currentRide
);

// ======================================================
// GET AVAILABLE RIDE REQUESTS
// ======================================================

router.get(
    "/ride-requests",
    authMiddleware,
     authorizeDriver,
    controller.getRideRequests
);



// ======================================================
// ACCEPT RIDE
// ======================================================

router.patch(
    "/rides/:id/accept",
    authMiddleware,
     authorizeDriver,
    controller.acceptRide
);


// ======================================================
// UPDATE DRIVER PROFILE
// ======================================================

router.patch(
    "/profile",
    authMiddleware,
    authorizeDriver,
    controller.updateProfile
);

// ======================================================
// CANCEL RIDE
// ======================================================

router.patch(
    "/rides/:id/cancel",
    authMiddleware,
    authorizeDriver,
    controller.cancelRide
);

router.patch(

"/rides/:id/accept",

authMiddleware,

authorizeDriver,

controller.acceptRide

);


// ======================================================
// REJECT RIDE
// ======================================================

router.patch(
    "/rides/:id/reject",
    authMiddleware,
     authorizeDriver,
    controller.rejectRide
);



// ======================================================
// START RIDE
// ======================================================

router.patch(
    "/rides/:id/start",
    authMiddleware,
     authorizeDriver,
    controller.startRide
);



// ======================================================
// COMPLETE RIDE
// ======================================================

router.patch(
    "/rides/:id/complete",
    authMiddleware,
     authorizeDriver,
    controller.completeRide
);



// ======================================================
// DRIVER RIDE HISTORY
// ======================================================

router.get(
    "/rides/history",
    authMiddleware,
     authorizeDriver,
    controller.getRideHistory
);



// ======================================================
// DRIVER EARNINGS
// ======================================================

router.get(
    "/earnings",
    authMiddleware,
     authorizeDriver,
    controller.getEarnings
);



// ======================================================
// UPDATE DRIVER LIVE LOCATION
// ======================================================

router.patch(
    "/location",
    authMiddleware,
     authorizeDriver,
    controller.updateLocation
);

router.patch(
    "/rides/:id/complete",
    authMiddleware,
    authorizeDriver,
    controller.completeRide
);

// ======================================================
// DRIVER DOCUMENTS
// ======================================================

router.get(
    "/documents",
    authMiddleware,
    authorizeDriver,
    controller.getDocuments
);

router.post(
    "/documents",
    authMiddleware,
    authorizeDriver,
    upload.single("document"),
    controller.uploadDocument
);

module.exports = router;



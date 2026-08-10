const router = require("express").Router();

const controller = require("../controllers/admin.controller");

const { validate } = require("../middleware/validate.middleware");

const {
    authMiddleware,
    authorizeAdmin
} = require("../middleware/auth.middleware");


const {
    updateStatusSchema,
    changeRoleSchema
} = require("../validators/admin.validation");

// ==========================
// ADMIN AUTH REQUIRED
// ==========================

router.use(authMiddleware);

router.use(authorizeAdmin);



// ==========================
// DASHBOARD
// ==========================

router.get(
    "/dashboard",
    controller.dashboard
);

// ==========================
// ANALYTICS
// ==========================

router.get(
    "/analytics",
    controller.getAnalytics
);



// ==========================
// RIDES MANAGEMENT
// ==========================


// Get all rides
router.get(
    "/rides",
    controller.getAllRides
);


// Get single ride
router.get(
    "/rides/:id",
    controller.getRideById
);


// Cancel ride
router.patch(
    "/rides/:id/cancel",
    controller.cancelRide
);



// ==========================
// USERS MANAGEMENT
// ==========================


// Get all users
router.get(
    "/users",
    controller.getAllUsers
);


// Get user by id
router.get(
    "/users/:id",
    controller.getUserById
);


// Change user active/block status
router.patch(
    "/users/:id/status",
    validate(updateStatusSchema),
    controller.updateStatus
);


router.patch(
    "/users/:id/role",
    validate(changeRoleSchema),
    controller.changeRole
);


// Delete user
router.delete(
    "/users/:id",
    controller.deleteUser
);


// ==========================
// DRIVERS MANAGEMENT
// ==========================


// Get all drivers
router.get(
    "/drivers",
    controller.getAllDrivers
);


// Get pending drivers
router.get(
    "/drivers/pending",
    controller.getPendingDrivers
);


// Get driver documents
router.get(
    "/drivers/:id/documents",
    controller.getDriverDocuments
);


// Verify driver
router.patch(
    "/drivers/:id/verify",
    controller.verifyDriver
);


// Reject driver
router.patch(
    "/drivers/:id/reject",
    controller.rejectDriver
);


// Suspend driver
router.patch(
    "/drivers/:id/suspend",
    controller.suspendDriver
);

// Activate Driver
router.patch(
    "/drivers/:id/activate",
    controller.activateDriver
);

// Delete driver
router.delete(
    "/drivers/:id",
    controller.deleteDriver
);

// Driver Earnings
router.get(
    "/drivers/:id/earnings",
    controller.getDriverEarnings
);

// Get driver by id (KEEP THIS LAST)
router.get(
    "/drivers/:id",
    controller.getDriverById
);

// Force Driver Offline
router.patch(
    "/drivers/:id/offline",
    controller.forceDriverOffline
);

router.get(
    "/drivers/:id/location",
    controller.getDriverLocation
);

// Driver Ride History
router.get(
    "/drivers/:id/rides",
    controller.getDriverRides
);


// Approve Driver Documents
router.patch(
    "/drivers/:id/documents/approve",
    controller.approveDriverDocuments
);

// Reject Driver Documents
router.patch(
    "/drivers/:id/documents/reject",
    controller.rejectDriverDocuments
);

// ==========================
// PAYMENTS MANAGEMENT
// ==========================


// Get all payments
router.get(
    "/payments",
    controller.getAllPayments
);


// Get payment by id
router.get(
    "/payments/:id",
    controller.getPaymentById
);



// ==========================
// RATINGS MANAGEMENT
// ==========================


router.get(
    "/ratings",
    controller.getAllRatings
);



// ==========================
// VEHICLES MANAGEMENT
// ==========================

router.get(
    "/vehicles",
    controller.getAllVehicles
);

router.patch(
    "/vehicles/:id/status",
    controller.updateVehicleStatus
);


// ==========================
// NOTIFICATIONS MANAGEMENT (Admin)
// ==========================

router.get(
    "/notifications",
    controller.getAllNotifications
);

router.get(
    "/notifications/unread",
    controller.getUnreadNotifications
);

router.patch(
    "/notifications/:id/read",
    controller.markNotificationRead
);

router.patch(
    "/notifications/read-all",
    controller.markAllNotificationsRead
);

router.delete(
    "/notifications/:id",
    controller.deleteNotification
);

// ==========================
// SYSTEM STATISTICS
// ==========================


router.get(
    "/stats",
    controller.systemStats
);



module.exports = router;
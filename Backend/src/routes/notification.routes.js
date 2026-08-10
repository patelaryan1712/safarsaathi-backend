const router = require("express").Router();

const controller = require("../controllers/notification.controller");

const {
    authMiddleware,
    authorizeDriver,
    authorizeAdmin
} = require("../middleware/auth.middleware");

const { validate } = require("../middleware/validate.middleware");

const {
    createNotificationSchema,
    notificationIdSchema,
    sendNotificationSchema,
    sendDriverNotificationSchema,
    sendRiderNotificationSchema,
    broadcastNotificationSchema
} = require("../validators/notification.validation");



// ======================================================
// RIDER APIs
// ======================================================


// Create Notification
router.post(
    "/",
    authMiddleware,
    validate(createNotificationSchema),
    controller.create
);


// Get My Notifications
router.get(
    "/",
    authMiddleware,
    controller.getAll
);


// Mark All Read
router.patch(
    "/read-all",
    authMiddleware,
    controller.readAll
);


// Delete All Notifications
router.delete(
    "/",
    authMiddleware,
    controller.removeAll
);



// ======================================================
// DRIVER APIs
// ======================================================


// Get Driver Notifications
router.get(
    "/driver",
    authMiddleware,
    authorizeDriver,
    controller.getDriverNotifications
);


// Mark All Driver Notifications Read
router.patch(
    "/driver/read-all",
    authMiddleware,
    authorizeDriver,
    controller.markAllDriverNotificationsRead
);


// Delete All Driver Notifications
router.delete(
    "/driver",
    authMiddleware,
    authorizeDriver,
    controller.deleteAllDriverNotifications
);


// Get Driver Notification By ID
router.get(
    "/driver/:id",
    authMiddleware,
    authorizeDriver,
    validate(notificationIdSchema, "params"),
    controller.getDriverNotificationById
);


// Mark Driver Notification Read
router.patch(
    "/driver/:id/read",
    authMiddleware,
    authorizeDriver,
    validate(notificationIdSchema, "params"),
    controller.markDriverNotificationRead
);


// Delete Driver Notification
router.delete(
    "/driver/:id",
    authMiddleware,
    authorizeDriver,
    validate(notificationIdSchema, "params"),
    controller.deleteDriverNotification
);

// ======================================================
// ADMIN SEND NOTIFICATION TO USER
// ======================================================

router.post(
    "/admin/send",
    authMiddleware,
    authorizeAdmin,
    validate(sendNotificationSchema),
    controller.sendNotification
);



// ======================================================
// ADMIN APIs
// ======================================================



// Send Notification To User
router.post(
    "/admin/send",
    authMiddleware,
    authorizeAdmin,
    validate(sendNotificationSchema),
    controller.sendNotification
);


// Send Notification To Driver
router.post(
    "/admin/send-driver",
    authMiddleware,
    authorizeAdmin,
    validate(sendDriverNotificationSchema),
    controller.sendDriverNotification
);


// Send Notification To Rider
router.post(
    "/admin/send-rider",
    authMiddleware,
    authorizeAdmin,
    validate(sendRiderNotificationSchema),
    controller.sendRiderNotification
);


// Broadcast Notification
router.post(
    "/admin/broadcast",
    authMiddleware,
    authorizeAdmin,
    validate(broadcastNotificationSchema),
    controller.broadcastNotification
);


// Get All Notifications Admin
router.get(
    "/admin",
    authMiddleware,
    authorizeAdmin,
    controller.getAllNotifications
);


// Get Notification By ID Admin
router.get(
    "/admin/:id",
    authMiddleware,
    authorizeAdmin,
    validate(notificationIdSchema, "params"),
    controller.getNotificationById
);


// Delete Notification Admin
router.delete(
    "/admin/:id",
    authMiddleware,
    authorizeAdmin,
    validate(notificationIdSchema, "params"),
    controller.deleteNotification
);



// ======================================================
// COMMON NOTIFICATION ID ROUTES
// Keep these LAST
// ======================================================


// Get Notification By ID
router.get(
    "/:id",
    authMiddleware,
    validate(notificationIdSchema, "params"),
    controller.getById
);


// Mark Notification Read
router.patch(
    "/:id/read",
    authMiddleware,
    validate(notificationIdSchema, "params"),
    controller.read
);


// Delete Notification
router.delete(
    "/:id",
    authMiddleware,
    validate(notificationIdSchema, "params"),
    controller.remove
);



module.exports = router;    
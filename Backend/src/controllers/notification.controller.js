const service = require("../services/notification.service");

// ==========================
// CREATE NOTIFICATION
// ==========================

exports.create = async (req, res) => {

    try {

        const notificationId = await service.createNotification(req.body);

        res.status(201).json({
            success: true,
            message: "Notification created successfully",
            notificationId
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ==========================
// GET MY NOTIFICATIONS
// ==========================

exports.getAll = async (req, res) => {

    try {

        const notifications = await service.getMyNotifications(req.user.id);

        res.json({
            success: true,
            total: notifications.length,
            notifications
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ==========================
// GET NOTIFICATION BY ID
// ==========================

exports.getById = async (req, res) => {

     console.log("REQ USER:", req.user);
    console.log("NOTIFICATION ID:", req.params.id);

    try {

        const notification = await service.getNotificationById(
            req.params.id,
            req.user.id
        );

        if (!notification) {

            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });

        }

        res.json({
            success: true,
            notification
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ==========================
// MARK AS READ
// ==========================

exports.read = async (req, res) => {

     console.log("REQ USER:", req.user);
    console.log("NOTIFICATION ID:", req.params.id);

    try {

        const updated = await service.markAsRead(
            req.params.id,
            req.user.id
        );

        if (!updated) {

            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });

        }

        res.json({
            success: true,
            message: "Notification marked as read"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ==========================
// MARK ALL AS READ
// ==========================

exports.readAll = async (req, res) => {

    try {

        const updated = await service.markAllAsRead(req.user.id);

        res.json({
            success: true,
            message: "All notifications marked as read",
            updated
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ==========================
// DELETE NOTIFICATION
// ==========================

exports.remove = async (req, res) => {

    try {

        const deleted = await service.deleteNotification(
            req.params.id,
            req.user.id
        );

        if (!deleted) {

            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });

        }

        res.json({
            success: true,
            message: "Notification deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ==========================
// DELETE ALL NOTIFICATIONS
// ==========================

exports.removeAll = async (req, res) => {

    try {

        const deleted = await service.deleteAllNotifications(req.user.id);

        res.json({
            success: true,
            message: "All notifications deleted successfully",
            deleted
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// ======================================================
// ADMIN - SEND NOTIFICATION TO USER
// ======================================================

exports.sendNotification = async (req, res) => {

    try {

        const result = await service.sendNotification(req.body);

        res.status(201).json({
            success: true,
            message: "Notification sent successfully",
            data: result
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ======================================================
// ADMIN - SEND NOTIFICATION TO DRIVER
// ======================================================

exports.sendDriverNotification = async (req, res) => {

    try {

        const { driver_id, title, message, type } = req.body;


        const result = await service.sendDriverNotification({
            driver_id,
            title,
            message,
            type
        });


        res.status(201).json({
            success: true,
            message: "Driver notification sent successfully",
            data: result
        });


    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// ======================================================
// ADMIN - SEND NOTIFICATION TO RIDER
// ======================================================

exports.sendRiderNotification = async (req, res) => {

    try {

        const result = await service.sendRiderNotification(req.body);

        res.status(201).json({
            success: true,
            message: "Rider notification sent successfully",
            data: result
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ======================================================
// ADMIN - BROADCAST NOTIFICATION
// ======================================================

exports.broadcastNotification = async (req, res) => {

    try {

        const result = await service.broadcastNotification(req.body);

        res.status(201).json({
            success: true,
            message: "Broadcast notification sent successfully",
            data: result
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ======================================================
// ADMIN - GET ALL NOTIFICATIONS
// ======================================================

exports.getAllNotifications = async (req, res) => {

    try {

        const notifications = await service.getAllNotificationsAdmin();

        res.json({
            success: true,
            total: notifications.length,
            notifications
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ======================================================
// ADMIN - GET NOTIFICATION BY ID
// ======================================================

exports.getNotificationById = async (req, res) => {

    try {

        const notification = await service.getNotificationByIdAdmin(
            req.params.id
        );

        if (!notification) {

            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });

        }

        res.json({
            success: true,
            notification
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};


// ======================================================
// ADMIN - DELETE NOTIFICATION
// ======================================================

exports.deleteNotification = async (req, res) => {

    try {

        const result = await service.deleteNotificationAdmin(
            req.params.id
        );

        res.json({
            success: true,
            message: "Notification deleted successfully",
            data: result
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// ======================================================
// DRIVER NOTIFICATIONS
// ======================================================


// GET DRIVER NOTIFICATIONS
exports.getDriverNotifications = async (req,res)=>{

    try{

        const notifications =
            await service.getDriverNotifications(req.user.id);


        res.json({
            success:true,
            total:notifications.length,
            notifications
        });


    }catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};



// GET DRIVER NOTIFICATION BY ID
exports.getDriverNotificationById = async(req,res)=>{

    try{

        const notification =
            await service.getDriverNotificationById(
                req.params.id,
                req.user.id
            );


        if(!notification){

            return res.status(404).json({
                success:false,
                message:"Notification not found"
            });

        }


        res.json({
            success:true,
            notification
        });


    }catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};



// MARK DRIVER NOTIFICATION READ
exports.markDriverNotificationRead = async(req,res)=>{

    try{

        const updated =
            await service.markDriverNotificationAsRead(
                req.params.id,
                req.user.id
            );


        res.json({
            success:true,
            message:"Notification marked as read",
            updated
        });


    }catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};



// MARK ALL DRIVER NOTIFICATIONS READ
exports.markAllDriverNotificationsRead = async(req,res)=>{

    try{

        const updated =
            await service.markAllDriverNotificationsAsRead(
                req.user.id
            );


        res.json({
            success:true,
            message:"All driver notifications marked as read",
            updated
        });


    }catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};



// DELETE DRIVER NOTIFICATION
exports.deleteDriverNotification = async(req,res)=>{

    try{

        const deleted =
            await service.deleteDriverNotification(
                req.params.id,
                req.user.id
            );


        res.json({
            success:true,
            message:"Driver notification deleted",
            deleted
        });


    }catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};



// DELETE ALL DRIVER NOTIFICATIONS
exports.deleteAllDriverNotifications = async(req,res)=>{

    try{

        const deleted =
            await service.deleteAllDriverNotifications(
                req.user.id
            );


        res.json({
            success:true,
            message:"All driver notifications deleted",
            deleted
        });


    }catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};


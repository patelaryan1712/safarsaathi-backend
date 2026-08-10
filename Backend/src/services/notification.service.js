const db = require("../config/database");

// ==========================
// CREATE NOTIFICATION
// ==========================

exports.createNotification = async ({
    user_id,
    title,
    message,
    type
}) => {

    const [result] = await db.execute(
        `
        INSERT INTO notifications
        (
            user_id,
            title,
            message,
            type
        )
        VALUES (?,?,?,?)
        `,
        [
            user_id,
            title,
            message,
            type
        ]
    );

    const notificationId = result.insertId;

    if (global.io) {
        global.io.to(`user_${user_id}`).emit("newNotification", {
            id: notificationId,
            type: type,
            title: title,
            body: message,
            time: new Date(),
            unread: true
        });
    }

    return notificationId;
};


// ==========================
// GET MY NOTIFICATIONS
// ==========================

exports.getMyNotifications = async (userId) => {

    const [rows] = await db.execute(
        `
        SELECT
            notification_id,
            title,
            message,
            type,
            is_read,
            created_at
        FROM notifications
        WHERE user_id = ?
        ORDER BY notification_id DESC
        `,
        [userId]
    );

    return rows;
};


// ==========================
// GET NOTIFICATION BY ID
// ==========================

exports.getNotificationById = async (
    notificationId,
    userId
) => {

    const [rows] = await db.execute(
        `
        SELECT
            notification_id,
            title,
            message,
            type,
            is_read,
            created_at
        FROM notifications
        WHERE
            notification_id = ?
            AND user_id = ?
        `,
        [
            notificationId,
            userId
        ]
    );

    return rows[0];
};


// ==========================
// MARK AS READ
// ==========================

exports.markAsRead = async (
    notificationId,
    userId
) => {

    const [result] = await db.execute(
        `
        UPDATE notifications
        SET is_read = 1
        WHERE
            notification_id = ?
            AND user_id = ?
        `,
        [
            notificationId,
            userId
        ]
    );

    return result.affectedRows;
};


// ==========================
// MARK ALL AS READ
// ==========================

exports.markAllAsRead = async (userId) => {

    const [result] = await db.execute(
        `
        UPDATE notifications
        SET is_read = 1
        WHERE user_id = ?
        `,
        [userId]
    );

    return result.affectedRows;
};


// ==========================
// DELETE NOTIFICATION
// ==========================

exports.deleteNotification = async (
    notificationId,
    userId
) => {

    const [result] = await db.execute(
        `
        DELETE FROM notifications
        WHERE
            notification_id = ?
            AND user_id = ?
        `,
        [
            notificationId,
            userId
        ]
    );

    return result.affectedRows;
};


// ==========================
// DELETE ALL NOTIFICATIONS
// ==========================

exports.deleteAllNotifications = async (userId) => {

    const [result] = await db.execute(
        `
        DELETE FROM notifications
        WHERE user_id = ?
        `,
        [userId]
    );

    return result.affectedRows;
};

// ======================================================
// ADMIN - SEND NOTIFICATION TO ANY USER
// ======================================================

exports.sendNotification = async ({
    user_id,
    title,
    message,
    type
}) => {

    const [result] = await db.execute(
        `
        INSERT INTO notifications
        (
            user_id,
            title,
            message,
            type
        )
        VALUES (?,?,?,?)
        `,
        [
            user_id,
            title,
            message,
            type
        ]
    );

    return {
        notification_id: result.insertId,
        user_id
    };

};


// ======================================================
// ADMIN - SEND TO DRIVER
// ======================================================

exports.sendDriverNotification = async ({
    driver_id,
    title,
    message,
    type
}) => {

    const [driver] = await db.execute(
        `
        SELECT user_id
        FROM drivers
        WHERE driver_id = ?
        `,
        [driver_id]
    );

    if (driver.length === 0) {
        throw new Error("Driver not found");
    }

    const userId = driver[0].user_id;

    const [result] = await db.execute(
        `
        INSERT INTO notifications
        (
            user_id,
            title,
            message,
            type
        )
        VALUES (?,?,?,?)
        `,
        [
            userId,
            title,
            message,
            type
        ]
    );

    return {
        notification_id: result.insertId,
        driver_id
    };

};


// ======================================================
// ADMIN - SEND TO RIDER
// ======================================================

exports.sendRiderNotification = async ({
    rider_id,
    title,
    message,
    type
}) => {

    const [user] = await db.execute(
        `
        SELECT user_id
        FROM users
        WHERE
            user_id = ?
            AND role = 'RIDER'
        `,
        [rider_id]
    );

    if (user.length === 0) {
        throw new Error("Rider not found");
    }

    const [result] = await db.execute(
        `
        INSERT INTO notifications
        (
            user_id,
            title,
            message,
            type
        )
        VALUES (?,?,?,?)
        `,
        [
            rider_id,
            title,
            message,
            type
        ]
    );

    return {
        notification_id: result.insertId,
        rider_id
    };

};


// ======================================================
// ADMIN - BROADCAST TO ALL USERS
// ======================================================

exports.broadcastNotification = async ({
    title,
    message,
    type
}) => {

    const [users] = await db.execute(
        `
        SELECT user_id
        FROM users
        `
    );

    for (const user of users) {

        await db.execute(
            `
            INSERT INTO notifications
            (
                user_id,
                title,
                message,
                type
            )
            VALUES (?,?,?,?)
            `,
            [
                user.user_id,
                title,
                message,
                type
            ]
        );

    }

    return {
        total_sent: users.length
    };

};


// ======================================================
// ADMIN - GET ALL NOTIFICATIONS
// ======================================================

exports.getAllNotificationsAdmin = async () => {

    const [rows] = await db.execute(
        `
        SELECT
            n.notification_id,
            n.user_id,
            u.name,
            u.role,
            n.title,
            n.message,
            n.type,
            n.is_read,
            n.created_at
        FROM notifications n
        JOIN users u
            ON n.user_id = u.user_id
        ORDER BY n.notification_id DESC
        `
    );

    return rows;

};


// ======================================================
// ADMIN - GET NOTIFICATION BY ID
// ======================================================

exports.getNotificationByIdAdmin = async (notificationId) => {

    const [rows] = await db.execute(
        `
        SELECT
            n.*,
            u.name,
            u.email,
            u.phone,
            u.role
        FROM notifications n
        JOIN users u
            ON n.user_id = u.user_id
        WHERE n.notification_id = ?
        `,
        [notificationId]
    );

    return rows[0];

};


// ======================================================
// ADMIN - DELETE NOTIFICATION
// ======================================================

exports.deleteNotificationAdmin = async (notificationId) => {

    const [result] = await db.execute(
        `
        DELETE FROM notifications
        WHERE notification_id = ?
        `,
        [notificationId]
    );

    if (result.affectedRows === 0) {
        throw new Error("Notification not found");
    }

    return {
        notification_id: notificationId
    };

};



// ==========================
// FORCE DRIVER OFFLINE
// ==========================

exports.forceDriverOffline = async (driver_id) => {

    const [result] = await db.query(
        `
        UPDATE drivers
        SET availability_status = 'OFFLINE'
        WHERE driver_id = ?
        `,
        [driver_id]
    );

    if (result.affectedRows === 0) {
        throw new Error("Driver not found");
    }

    return {
        message: "Driver forced offline successfully"
    };
};



// ==========================
// GET DRIVER CURRENT LOCATION
// ==========================

exports.getDriverLocation = async (driver_id) => {

    const [rows] = await db.query(
        `
        SELECT 
            driver_id,
            current_lat AS latitude,
            current_lng AS longitude,
            last_location_update AS updated_at
        FROM drivers
        WHERE driver_id = ?
        `,
        [driver_id]
    );


    if (rows.length === 0) {
        throw new Error("Driver location not found");
    }


    return rows[0];
};



// ==========================
// GET DRIVER RIDE HISTORY
// ==========================

exports.getDriverRideHistory = async (driver_id) => {

    const [rows] = await db.query(
        `
        SELECT
            t.trip_id,
            t.status,
            rr.pickup_address AS pickup_location,
            rr.drop_address AS drop_location,
            (SELECT SUM(p.amount) FROM trip_passengers tp JOIN payments p ON tp.trip_passenger_id = p.trip_passenger_id WHERE tp.trip_id = t.trip_id) AS fare,
            t.started_at AS created_at
        FROM trips t
        LEFT JOIN ride_requests rr ON t.request_id = rr.request_id
        WHERE t.driver_id = ?
        ORDER BY t.started_at DESC
        `,
        [driver_id]
    );


    return rows;
};



// ==========================
// GET DRIVER EARNINGS
// ==========================

exports.getDriverEarnings = async (driver_id) => {


    const [rows] = await db.query(
        `
        SELECT
            d.driver_id,
            COUNT(DISTINCT t.trip_id) AS total_rides,
            COALESCE(SUM(p.amount),0) AS total_earnings
        FROM drivers d
        LEFT JOIN trips t ON d.driver_id = t.driver_id AND t.status = 'COMPLETED'
        LEFT JOIN trip_passengers tp ON t.trip_id = tp.trip_id
        LEFT JOIN payments p ON tp.trip_passenger_id = p.trip_passenger_id
        WHERE d.driver_id = ?
        GROUP BY d.driver_id
        `,
        [driver_id]
    );


    if(rows.length === 0){
        throw new Error("Driver not found");
    }


    return rows[0];

};



// ==========================
// APPROVE DRIVER DOCUMENTS
// ==========================

exports.approveDriverDocuments = async (driver_id)=>{


    const [result] = await db.query(
        `
        UPDATE drivers
        SET 
        is_verified = 1,
        account_status = 'APPROVED'
        WHERE driver_id = ?
        `,
        [driver_id]
    );


    if(result.affectedRows===0){
        throw new Error("Driver not found");
    }


    return {
        message:"Driver documents approved successfully"
    };

};



// ==========================
// REJECT DRIVER DOCUMENTS
// ==========================

exports.rejectDriverDocuments = async(driver_id)=>{


    const [result] = await db.query(
        `
        UPDATE drivers
        SET
        is_verified = 0,
        account_status = 'REJECTED'
        WHERE driver_id = ?
        `,
        [driver_id]
    );


    if(result.affectedRows===0){
        throw new Error("Driver not found");
    }


    return {
        message:"Driver documents rejected successfully"
    };

};

// ======================================================
// DRIVER NOTIFICATIONS
// ======================================================


exports.getDriverNotifications = async (userId) => {

    return await exports.getMyNotifications(userId);

};



exports.getDriverNotificationById = async (
    notificationId,
    userId
) => {

    return await exports.getNotificationById(
        notificationId,
        userId
    );

};



exports.markDriverNotificationAsRead = async (
    notificationId,
    userId
) => {

    return await exports.markAsRead(
        notificationId,
        userId
    );

};



exports.markAllDriverNotificationsAsRead = async (
    userId
) => {

    return await exports.markAllAsRead(userId);

};



exports.deleteDriverNotification = async (
    notificationId,
    userId
) => {

    return await exports.deleteNotification(
        notificationId,
        userId
    );

};



exports.deleteAllDriverNotifications = async (
    userId
) => {

    return await exports.deleteAllNotifications(userId);

};


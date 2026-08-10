const db = require("../config/database");


// ==========================
// ADMIN DASHBOARD
// ==========================

exports.dashboard = async () => {

    const [[users]] = await db.execute(
        `
        SELECT COUNT(*) AS total_users
        FROM users
        `
    );


    const [[drivers]] = await db.execute(
        `
        SELECT COUNT(*) AS total_drivers
        FROM drivers
        `
    );


    const [[rides]] = await db.execute(
        `
        SELECT
            COUNT(*) AS total_rides,

            SUM(status='COMPLETED') AS completed_rides,

            SUM(status='CANCELLED') AS cancelled_rides,

            SUM(
                status IN
                (
                    'SCHEDULED',
                    'EN_ROUTE_PICKUP',
                    'ARRIVED',
                    'IN_PROGRESS'
                )
            ) AS active_rides

        FROM trips
        `
    );


    const [[payments]] = await db.execute(
        `
        SELECT
            COUNT(*) AS total_payments,
            COALESCE(SUM(amount),0) AS total_revenue

        FROM payments

        WHERE status='SUCCESS'
        `
    );

    const [[vehicles]] = await db.execute(
        `
        SELECT COUNT(*) AS total_vehicles
        FROM vehicles
        `
    );

    return {
        users: users.total_users,
        drivers: drivers.total_drivers,
        vehicles: vehicles.total_vehicles,

        rides: {
            total: rides.total_rides,
            completed: rides.completed_rides || 0,
            cancelled: rides.cancelled_rides || 0,
            active: rides.active_rides || 0
        },

        payments: {
            total: payments.total_payments,
            revenue: payments.total_revenue
        }
    };

};

exports.getAnalytics = async () => {
    const [monthlyUsers] = await db.query(`
        SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as totalUsers 
        FROM users 
        GROUP BY month 
        ORDER BY month DESC 
        LIMIT 6;
    `);

    const [monthlyDrivers] = await db.query(`
        SELECT DATE_FORMAT(created_at, '%Y-%m') as month, COUNT(*) as totalDrivers 
        FROM drivers 
        GROUP BY month 
        ORDER BY month DESC 
        LIMIT 6;
    `);

    const [monthlyRides] = await db.query(`
        SELECT DATE_FORMAT(COALESCE(started_at, CURRENT_TIMESTAMP), '%Y-%m') as month, COUNT(*) as totalRides 
        FROM trips 
        GROUP BY month 
        ORDER BY month DESC 
        LIMIT 6;
    `);

    const [monthlyRevenue] = await db.query(`
        SELECT DATE_FORMAT(paid_at, '%Y-%m') as month, SUM(amount) as revenue 
        FROM payments 
        WHERE status = 'SUCCESS' AND paid_at IS NOT NULL
        GROUP BY month 
        ORDER BY month DESC 
        LIMIT 6;
    `);

    const [rideStatus] = await db.query(`
        SELECT status as ride_status, COUNT(*) as total 
        FROM trips 
        GROUP BY status;
    `);

    const [rideTypes] = await db.query(`
        SELECT trip_type as ride_type, COUNT(*) as total 
        FROM trips 
        GROUP BY trip_type;
    `);

    const [paymentMethods] = await db.query(`
        SELECT method as payment_method, COUNT(*) as total 
        FROM payments 
        GROUP BY method;
    `);

    return {
        monthlyUsers: monthlyUsers.reverse(),
        monthlyDrivers: monthlyDrivers.reverse(),
        monthlyRides: monthlyRides.reverse(),
        monthlyRevenue: monthlyRevenue.reverse(),
        rideStatus,
        rideTypes,
        paymentMethods
    };
};



// ==========================
// GET ALL RIDES
// ==========================

exports.getAllRides = async () => {

    const [rows] = await db.execute(
        `
        SELECT

            t.trip_id,
            t.trip_type,
            t.status,

            t.started_at,
            t.ended_at,

            rr.pickup_address,
            rr.drop_address,

            rider.user_id AS rider_id,
            rider.name AS rider_name,

            driverUser.user_id AS driver_user_id,
            driverUser.name AS driver_name

        FROM trips t


        JOIN ride_requests rr
        ON t.request_id = rr.request_id


        JOIN users rider
        ON rr.rider_id = rider.user_id


        JOIN drivers d
        ON t.driver_id = d.driver_id


        JOIN users driverUser
        ON d.user_id = driverUser.user_id


        ORDER BY t.trip_id DESC
        `
    );


    return rows;

};



// ==========================
// GET SINGLE RIDE
// ==========================

exports.getRideById = async (tripId) => {


    const [rows] = await db.execute(
        `
        SELECT

            t.*,

            rr.pickup_address,
            rr.drop_address,

            rider.name AS rider_name,
            rider.phone AS rider_phone,

            driverUser.name AS driver_name,
            driverUser.phone AS driver_phone


        FROM trips t


        JOIN ride_requests rr
        ON t.request_id = rr.request_id


        JOIN users rider
        ON rr.rider_id = rider.user_id


        JOIN drivers d
        ON t.driver_id = d.driver_id


        JOIN users driverUser
        ON d.user_id = driverUser.user_id


        WHERE t.trip_id=?

        `,
        [tripId]
    );


    return rows[0];

};



// ==========================
// CANCEL RIDE BY ADMIN
// ==========================

exports.cancelRide = async (tripId) => {


    const connection = await db.getConnection();


    try {


        await connection.beginTransaction();



        await connection.execute(
            `
            UPDATE trips

            SET
                status='CANCELLED',
                ended_at=NOW()

            WHERE trip_id=?
            `,
            [tripId]
        );



        await connection.execute(
            `
            UPDATE ride_requests rr

            JOIN trips t
            ON rr.request_id=t.request_id

            SET rr.status='CANCELLED'

            WHERE t.trip_id=?
            `,
            [tripId]
        );



        await connection.commit();



    } catch (error) {

        await connection.rollback();
        throw error;

    } finally {

        connection.release();

    }


};

// ==========================
// GET ALL USERS
// ==========================



exports.getAllUsers = async () => {

    const [rows] = await db.execute(
        `
        SELECT
            user_id,
            name,
            phone,
            email,
            role,
            status,
            rating_avg,
            created_at

        FROM users

        ORDER BY user_id DESC
        `
    );

    return rows;
};


// ==========================
// GET USER BY ID
// ==========================

exports.getUserById = async (userId) => {

    const [rows] = await db.execute(
        `
        SELECT
            user_id,
            name,
            phone,
            email,
            role,
            status ,
            created_at
        FROM users
        WHERE user_id=?
        `,
        [userId]
    );

    return rows[0];
};



// ==========================
// UPDATE USER STATUS
// ==========================

exports.updateUserStatus = async (userId, status) => {

    const [result] = await db.execute(
        `
        UPDATE users
        SET status =?
        WHERE user_id=?
        `,
        [
            status,
            userId
        ]
    );

    return result.affectedRows;
};



// ==========================
// CHANGE USER ROLE
// ==========================

exports.changeUserRole = async (userId, role) => {

    const [result] = await db.execute(
        `
        UPDATE users
        SET role=?
        WHERE user_id=?
        `,
        [
            role,
            userId
        ]
    );

    return result.affectedRows;
};



// ==========================
// DELETE USER
// ==========================

exports.deleteUser = async (userId) => {

    const [result] = await db.execute(
        `
        DELETE FROM users
        WHERE user_id=?
        `,
        [
            userId
        ]
    );

    return result.affectedRows;
};



// ==========================
// GET ALL DRIVERS
// ==========================

exports.getAllDrivers = async () => {

    const [rows] = await db.execute(
        `
        SELECT

            d.driver_id,

            u.user_id,

            u.name,

            u.phone,

            u.email,

            d.license_number,

            d.is_verified,

            d.availability_status,

            d.account_status,
            
            u.profile_image,

            d.created_at


        FROM drivers d


        JOIN users u
        ON d.user_id=u.user_id


        ORDER BY d.driver_id DESC
        `
    );

    return rows;
};



// ==========================
// VERIFY DRIVER
// ==========================

exports.verifyDriver = async (driverId) => {


    const [result] = await db.execute(
        `
        UPDATE drivers

        SET is_verified=1

        WHERE driver_id=?
        `,
        [
            driverId
        ]
    );


    return result.affectedRows;
};



// ==========================
// GET ALL PAYMENTS
// ==========================

exports.getAllPayments = async () => {

    const [rows] = await db.query(`
        SELECT
            p.payment_id,
            p.trip_passenger_id,
            p.amount,
            p.method,
            p.status,
            p.txn_reference,
            p.paid_at,
            tp.trip_id,
            tp.rider_id,
            u.name AS rider_name,
            u.phone
        FROM payments p
        JOIN trip_passengers tp
            ON p.trip_passenger_id = tp.trip_passenger_id
        JOIN users u
            ON tp.rider_id = u.user_id
        ORDER BY p.payment_id DESC
    `);

    return rows;
};

// ==========================
// GET PAYMENT BY ID
// ==========================

exports.getPaymentById = async (paymentId) => {


    const [rows] = await db.execute(
        `
        SELECT *

        FROM payments

        WHERE payment_id=?
        `,
        [
            paymentId
        ]
    );


    return rows[0];

};



// ==========================
// GET ALL RATINGS
// ==========================

exports.getAllRatings = async () => {


    const [rows] = await db.execute(
        `
        SELECT
    r.rating_id,
    r.trip_id,
    r.rating_value,
    r.comment,
    r.created_at,
    rater.name AS rater_name,
    ratee.name AS ratee_name
FROM ratings r
JOIN users rater
    ON r.rater_id = rater.user_id
JOIN users ratee
    ON r.ratee_id = ratee.user_id
ORDER BY r.created_at DESC;
        `
    );


    return rows;

};



// ==========================
// SYSTEM STATISTICS
// ==========================

exports.systemStats = async () => {


    const [[users]] = await db.execute(
        `
        SELECT COUNT(*) total
        FROM users
        `
    );


    const [[rides]] = await db.execute(
        `
        SELECT COUNT(*) total
        FROM trips
        `
    );


    const [[payments]] = await db.execute(
        `
        SELECT COALESCE(SUM(amount),0) revenue
        FROM payments
        WHERE status='SUCCESS'
        `
    );


    return {

        users: users.total,

        rides: rides.total,

        revenue: payments.revenue

    };

};



// Get pending drivers
exports.getPendingDrivers = async () => {

    const [drivers] = await db.query(`
        SELECT 
            d.driver_id,
            d.user_id,
            u.name,
            u.email,
            u.phone,
            d.license_number,
            d.license_expiry,
            d.aadhaar_number,
            d.driving_experience_years,
            d.is_verified,
            d.created_at
        FROM drivers d
        JOIN users u
            ON d.user_id = u.user_id
        WHERE d.is_verified = 0
        ORDER BY d.created_at DESC
    `);

    return drivers;
};

// Reject driver
exports.rejectDriver = async (driverId, remark) => {

    const [result] = await db.query(
        `
        UPDATE drivers
        SET 
            account_status = 'REJECTED',
            verification_remark = ?
        WHERE driver_id = ?
        `,
        [
            remark,
            driverId
        ]
    );

    return result;
};

exports.getDriverDocuments = async (driverId) => {

    const [documents] = await db.query(
        `
        SELECT
            d.driver_id,
            d.aadhaar_image,
            d.license_front_image,
            d.license_back_image,
            d.selfie_image,
            u.profile_image
        FROM drivers d
        JOIN users u ON d.user_id = u.user_id
        WHERE d.driver_id = ?
        `,
        [
            driverId
        ]
    );


    return documents[0];

};

exports.suspendDriver = async (driverId) => {

    const [result] = await db.execute(
        `
        UPDATE drivers
        SET account_status = 'SUSPENDED'
        WHERE driver_id = ?
        `,
        [driverId]
    );


    if(result.affectedRows === 0){
        throw new Error("Driver not found");
    }


    return {
        driver_id: driverId,
        account_status: "SUSPENDED"
    };
};

exports.deleteDriver = async (driverId) => {


    const [result] = await db.execute(
        `
        DELETE FROM drivers
        WHERE driver_id = ?
        `,
        [driverId]
    );


    if(result.affectedRows === 0){

        throw new Error("Driver not found");

    }


    return {
        driver_id: driverId
    };

};

// ==========================
// GET DRIVER BY ID
// ==========================

exports.getDriverById = async (driverId) => {

    const [rows] = await db.execute(
        `
        SELECT

            d.driver_id,
            d.license_number,
            d.license_expiry,
            d.driving_experience_years,

            d.aadhaar_number,
            d.aadhaar_image,

            d.license_front_image,
            d.license_back_image,

            d.selfie_image,
            d.profile_image,

            d.is_verified,
            d.account_status,
            d.verification_remark,
            d.verified_at,

            d.availability_status,

            d.current_lat,
            d.current_lng,
            d.last_location_update,

            u.user_id,
            u.name,
            u.email,
            u.phone

        FROM drivers d

        JOIN users u
        ON d.user_id = u.user_id

        WHERE d.driver_id = ?

        `,
        [driverId]
    );


    return rows[0];

};

exports.activateDriver = async (driverId) => {

    const [result] = await db.execute(
        `
        UPDATE drivers
        SET
            account_status='APPROVED',
            is_verified=1,
            verification_remark=NULL,
            verified_at=NOW()
        WHERE driver_id=?
        `,
        [driverId]
    );


    if(result.affectedRows === 0){
        throw new Error("Driver not found");
    }


    return {
        driver_id: driverId,
        account_status:"APPROVED"
    };

};

// ==========================
// FORCE DRIVER OFFLINE
// ==========================

exports.forceDriverOffline = async (driverId) => {

    const [result] = await db.execute(
        `
        UPDATE drivers
        SET availability_status = 'OFFLINE'
        WHERE driver_id = ?
        `,
        [driverId]
    );

    if (result.affectedRows === 0) {
        throw new Error("Driver not found");
    }

    return {
        driver_id: driverId,
        availability_status: "OFFLINE"
    };

};

// Get Driver Location

exports.getDriverLocation = async (driverId) => {

    const [rows] = await db.execute(
        `
        SELECT
            d.driver_id,
            u.name,
            u.phone,
            d.current_lat,
            d.current_lng,
            d.availability_status,
            d.last_location_update
        FROM drivers d
        JOIN users u
            ON d.user_id = u.user_id
        WHERE d.driver_id = ?
        `,
        [driverId]
    );

    console.log("ROWS:", rows);

    return rows[0];
};

// ==========================
// GET DRIVER RIDE HISTORY
// ==========================

exports.getDriverRides = async (driverId) => {

    const [rows] = await db.execute(
        `
        SELECT
            t.trip_id,
            t.trip_type,
            t.status,
            t.started_at,
            t.ended_at,

            rr.pickup_address,
            rr.drop_address,

            u.user_id AS rider_id,
            u.name AS rider_name,
            u.phone AS rider_phone

        FROM trips t

        JOIN ride_requests rr
            ON t.request_id = rr.request_id

        JOIN users u
            ON rr.rider_id = u.user_id

        WHERE t.driver_id = ?

        ORDER BY t.trip_id DESC
        `,
        [driverId]
    );

    return rows;
};

// ==========================
// GET DRIVER EARNINGS
// ==========================

// ==========================
// GET DRIVER EARNINGS
// ==========================

exports.getDriverEarnings = async (driverId) => {

    const [[earnings]] = await db.execute(
        `
        SELECT
            COUNT(DISTINCT t.trip_id) AS total_trips,

            SUM(
                CASE
                    WHEN t.status = 'COMPLETED'
                    THEN 1
                    ELSE 0
                END
            ) AS completed_trips,

            COALESCE(
                SUM(
                    CASE
                        WHEN p.status = 'SUCCESS'
                        THEN p.amount
                        ELSE 0
                    END
                ),
                0
            ) AS total_earnings,

            COALESCE(
                AVG(
                    CASE
                        WHEN p.status = 'SUCCESS'
                        THEN p.amount
                    END
                ),
                0
            ) AS average_earning

        FROM trips t

        LEFT JOIN trip_passengers tp
            ON t.trip_id = tp.trip_id

        LEFT JOIN payments p
            ON tp.trip_passenger_id = p.trip_passenger_id

        WHERE t.driver_id = ?
        `,
        [driverId]
    );

    return earnings;

};

// ==========================
// APPROVE DRIVER DOCUMENTS
// ==========================

exports.approveDriverDocuments = async (driverId) => {

    const [result] = await db.execute(
        `
        UPDATE drivers
        SET
            account_status = 'APPROVED',
            is_verified = 1,
            verified_at = NOW(),
            verification_remark = NULL
        WHERE driver_id = ?
        `,
        [driverId]
    );

    if (result.affectedRows === 0) {
        throw new Error("Driver not found");
    }

    return {
        driver_id: driverId,
        account_status: "APPROVED",
        is_verified: true
    };
};

// ==========================
// REJECT DRIVER DOCUMENTS
// ==========================

exports.rejectDriverDocuments = async (driverId, remark) => {

    const [result] = await db.execute(
        `
        UPDATE drivers
        SET
            account_status = 'REJECTED',
            is_verified = 0,
            verification_remark = ?
        WHERE driver_id = ?
        `,
        [
            remark,
            driverId
        ]
    );

    if (result.affectedRows === 0) {
        throw new Error("Driver not found");
    }

    return {
        driver_id: driverId,
        account_status: "REJECTED",
        is_verified: false,
        remark
    };
};

// ==========================
// VEHICLES
// ==========================

exports.getAllVehicles = async () => {
    const [rows] = await db.execute(`
        SELECT v.*, d.user_id, u.name as driver_name, u.phone as driver_phone
        FROM vehicles v
        JOIN drivers d ON v.driver_id = d.driver_id
        JOIN users u ON d.user_id = u.user_id
    `);
    return rows;
};

exports.updateVehicleStatus = async (vehicleId, isActive) => {
    try {
        await db.execute(
            `UPDATE vehicles SET is_active=? WHERE vehicle_id=?`,
            [isActive ? 1 : 0, vehicleId]
        );
    } catch (e) {
        console.log("No is_active column in vehicles table, ignoring status update");
    }
    return { success: true };
};

// ==========================
// NOTIFICATIONS (Admin stubs)
// ==========================
exports.getAllNotifications = async () => {
    const [rows] = await db.query(`
        SELECT
            n.notification_id,
            n.user_id,
            n.title,
            n.message,
            n.type,
            n.is_read,
            n.created_at,
            u.name AS user_name,
            u.email AS user_email
        FROM notifications n
        JOIN users u ON n.user_id = u.user_id
        ORDER BY n.created_at DESC
    `);
    return rows;
};
exports.getUnreadNotifications = async () => {
    const [rows] = await db.query(`
        SELECT
            n.notification_id,
            n.user_id,
            n.title,
            n.message,
            n.type,
            n.is_read,
            n.created_at,
            u.name AS user_name,
            u.email AS user_email
        FROM notifications n
        JOIN users u ON n.user_id = u.user_id
        WHERE n.is_read = FALSE
        ORDER BY n.created_at DESC
    `);
    return rows;
};

exports.markNotificationRead = async (id) => {
    const [result] = await db.query(
        'UPDATE notifications SET is_read = TRUE WHERE notification_id = ?',
        [id]
    );
    return result.affectedRows > 0;
};

exports.markAllNotificationsRead = async () => {
    const [result] = await db.query(
        'UPDATE notifications SET is_read = TRUE WHERE is_read = FALSE'
    );
    return result.affectedRows > 0;
};

exports.deleteNotification = async (id) => {
    const [result] = await db.query(
        'DELETE FROM notifications WHERE notification_id = ?',
        [id]
    );
    return result.affectedRows > 0;
};

const db = require("../config/database");


// CREATE PAYMENT

// CREATE PAYMENT

exports.create = async (data) => {
    // 1. Resolve trip_passenger_id
    const [passengers] = await db.execute(
        `SELECT trip_passenger_id 
         FROM trip_passengers 
         WHERE (trip_id = ? OR request_id = ?) AND rider_id = ?`,
        [data.trip_id, data.trip_id, data.rider_id]
    );

    if (passengers.length === 0) {
        throw new Error("No passenger record found for this trip");
    }

    const tripPassengerId = passengers[0].trip_passenger_id;

    // 2. CHECK EXISTING SUCCESS PAYMENT
    const [existing] = await db.execute(
        `
        SELECT payment_id
        FROM payments
        WHERE trip_passenger_id = ?
        AND status = 'SUCCESS'
        `,
        [tripPassengerId]
    );

    if(existing.length > 0){
        throw new Error("Payment already completed");
    }

    const [result] = await db.execute(
        `
        INSERT INTO payments
        (
            trip_passenger_id,
            amount,
            method,
            status,
            paid_at
        )
        VALUES (?,?,?, 'SUCCESS', NOW())
        `,
        [
            tripPassengerId,
            data.amount,
            data.method
        ]
    );


    return result.insertId;
};



// GET PAYMENT BY TRIP PASSENGER

exports.findByRide = async (tripPassengerId) => {

    const [rows] = await db.execute(
        `
        SELECT *
        FROM payments
        WHERE trip_passenger_id=?
        `,
        [
            tripPassengerId
        ]
    );

    return rows[0];
};



// GET PAYMENT WITH RIDER INFO
exports.findByIdWithRider = async (paymentId) => {
    const [rows] = await db.execute(
        `
        SELECT p.*, rr.rider_id
        FROM payments p
        JOIN trip_passengers tp ON p.trip_passenger_id = tp.trip_passenger_id
        JOIN trips t ON tp.trip_id = t.trip_id
        JOIN ride_requests rr ON t.request_id = rr.request_id
        WHERE p.payment_id = ?
        `,
        [paymentId]
    );
    return rows[0];
};

// COMPLETE PAYMENT

exports.pay = async (paymentId, transaction) => {

    await db.execute(
        `
        UPDATE payments
        SET
            status='SUCCESS',
            txn_reference=?,
            paid_at=NOW()
        WHERE payment_id=?
        `,
        [
            transaction,
            paymentId
        ]
    );

};



// REFUND PAYMENT

exports.refund = async (paymentId) => {

    await db.execute(
        `
        UPDATE payments
        SET
            status='REFUNDED'
        WHERE payment_id=?
        `,
        [
            paymentId
        ]
    );

};



exports.getHistory = async (userId) => {

    const [rows] = await db.execute(
        `
        SELECT
            p.payment_id,
            p.trip_passenger_id,
            p.amount,
            p.method,
            p.status,
            p.txn_reference,
            p.paid_at,

            t.trip_id,
            r.pickup_address,
            r.drop_address

        FROM payments p

        JOIN trip_passengers tp
        ON p.trip_passenger_id = tp.trip_passenger_id

        JOIN trips t
        ON tp.trip_id = t.trip_id

        JOIN ride_requests r
        ON t.request_id = r.request_id

        WHERE r.rider_id = ?

        ORDER BY p.payment_id DESC
        `,
        [userId]
    );

    return rows;
};
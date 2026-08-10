const db = require("../config/database");

// CREATE RATING

exports.createRating = async (data) => {

    const [result] = await db.execute(
        `
        INSERT INTO ratings
        (
            trip_id,
            rater_id,
            ratee_id,
            rating_value,
            comment
        )
        VALUES (?,?,?,?,?)
        `,
        [
            data.trip_id,
            data.rater_id,
            data.ratee_id,
            data.rating_value,
            data.comment || null
        ]
    );

    return result.insertId;
};


// DRIVER RATINGS

exports.getDriverRatings = async (driverId) => {

    const [rows] = await db.execute(
        `
        SELECT *
        FROM ratings
        WHERE ratee_id = ?
        ORDER BY created_at DESC
        `,
        [driverId]
    );

    return rows;
};


// TRIP RATING

exports.getRideRating = async (tripId) => {

    const [rows] = await db.execute(
        `
        SELECT *
        FROM ratings
        WHERE trip_id = ?
        `,
        [tripId]
    );

    return rows[0];
};


// MY RATINGS

exports.getMyRatings = async (userId) => {

    const [rows] = await db.execute(
        `
        SELECT *
        FROM ratings
        WHERE rater_id = ?
        ORDER BY created_at DESC
        `,
        [userId]
    );

    return rows;
};

exports.getRideRating = async (tripId) => {

    const [rows] = await db.execute(
        `
        SELECT
            rating_id,
            trip_id,
            rater_id,
            ratee_id,
            rating_value,
            comment,
            created_at
        FROM ratings
        WHERE trip_id = ?
        `,
        [tripId]
    );

    return rows[0];
};

exports.getDriverAverage = async (driverId) => {

    const [rows] = await db.execute(
        `
        SELECT
            ROUND(AVG(rating_value), 1) AS average_rating,
            COUNT(*) AS total_ratings
        FROM ratings
        WHERE ratee_id = ?
        `,
        [driverId]
    );

    return rows[0];
};

exports.updateRating = async (ratingId, userId, data) => {

    const [result] = await db.execute(
        `
        UPDATE ratings
        SET
            rating_value = ?,
            comment = ?
        WHERE rating_id = ?
        AND rater_id = ?
        `,
        [
            data.rating_value,
            data.comment,
            ratingId,
            userId
        ]
    );

    return result.affectedRows;
};

exports.deleteRating = async (ratingId, userId) => {

    const [result] = await db.execute(
        `
        DELETE FROM ratings
        WHERE rating_id = ?
        AND rater_id = ?
        `,
        [
            ratingId,
            userId
        ]
    );

    return result.affectedRows;
};

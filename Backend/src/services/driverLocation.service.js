const db = require("../config/database");


exports.getByDriver = async (driverId) => {

    const [rows] = await db.execute(
        `
        SELECT
            driver_id,
            latitude,
            longitude,
            heading,
            speed_kmph,
            last_location_update
        FROM driver_locations
        WHERE driver_id = ?
        `,
        [driverId]
    );

    return rows[0];
};



exports.create = async (driverId, data) => {

    await db.execute(
        `
        INSERT INTO driver_locations
        (
            driver_id,
            latitude,
            longitude,
            heading,
            speed_kmph
        )
        VALUES (?,?,?,?,?)
        `,
        [
            driverId,
            data.latitude,
            data.longitude,
            data.heading || 0,
            data.speed_kmph || 0
        ]
    );
};



exports.update = async (driverId, data) => {

    await db.execute(
        `
        UPDATE driver_locations
        SET
            latitude=?,
            longitude=?,
            heading=?,
            speed_kmph=?,
            last_location_update=NOW()
        WHERE driver_id=?
        `,
        [
            data.latitude,
            data.longitude,
            data.heading || 0,
            data.speed_kmph || 0,
            driverId
        ]
    );
};



exports.remove = async (driverId) => {

    await db.execute(
        `
        DELETE FROM driver_locations
        WHERE driver_id=?
        `,
        [driverId]
    );
};


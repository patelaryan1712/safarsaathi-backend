const db = require("../config/database");
const notificationService = require("./notification.service");

// USER

// exports.create = async (data) => {
//   const [result] = await db.execute(
//     `INSERT INTO ride_requests (
//       rider_id,
//       ride_mode,
//       pickup_lat,
//       pickup_lng,
//       drop_lat,
//       drop_lng,
//       pickup_address,
//       drop_address,
//       requested_seats,
//       earliest_pickup_at,
//       latest_pickup_at,
//       estimated_distance_km
//     )
//     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?)`,
//     [
//       data.user_id,
//       data.ride_mode,
//       data.pickup_latitude,
//       data.pickup_longitude,
//       data.drop_latitude,
//       data.drop_longitude,
//       data.pickup_address,
//       data.drop_address,
//       1,
//       data.distance_km,
//     ]
//   );

//   return result.insertId;
// };

exports.create = async (data) => {

  const [result] = await db.execute(
    `
    INSERT INTO ride_requests (
      rider_id,
      ride_mode,
      pickup_lat,
      pickup_lng,
      drop_lat,
      drop_lng,
      pickup_address,
      drop_address,
      requested_seats,
      earliest_pickup_at,
      latest_pickup_at,
      estimated_distance_km
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?)
    `,
    [
      data.user_id,
      data.ride_mode,
      data.pickup_latitude,
      data.pickup_longitude,
      data.drop_latitude,
      data.drop_longitude,
      data.pickup_address,
      data.drop_address,
      data.requested_seats || 1,
      data.distance_km
    ]
  );

  const newRideId = result.insertId;

  // Trigger Ride Booked Notification
  await notificationService.createNotification({
    user_id: data.user_id,
    title: "Ride request created",
    message: `Your ride request to ${data.drop_address} has been successfully created.`,
    type: "RIDE"
  });

  return newRideId;
};

exports.getAll = async (userId) => {
  const [rows] = await db.execute(
    `
        SELECT
            rr.request_id,
            rr.ride_mode,
            rr.pickup_address,
            rr.drop_address,
            rr.requested_seats,
            rr.estimated_distance_km,
            ROUND(50 + (IFNULL(rr.estimated_distance_km, 0) * 12), 2) AS estimated_fare,
            rr.status,
            rr.created_at,
            t.trip_id,
            t.status AS trip_status,
            COALESCE(p.amount, ROUND(50 + (IFNULL(rr.estimated_distance_km, 0) * 12), 2)) AS trip_fare,
            u.name AS driver_name
        FROM ride_requests rr
        LEFT JOIN trips t ON t.request_id = rr.request_id
        LEFT JOIN trip_passengers tp ON tp.trip_id = t.trip_id AND tp.rider_id = rr.rider_id
        LEFT JOIN payments p ON p.trip_passenger_id = tp.trip_passenger_id AND p.status = 'SUCCESS'
        LEFT JOIN drivers d ON t.driver_id = d.driver_id
        LEFT JOIN users u ON d.user_id = u.user_id
        WHERE rr.rider_id = ?
        ORDER BY rr.request_id DESC
    `,
    [userId]
  );

  return rows;
};

exports.getById = async (requestId) => {
  const [rows] = await db.execute(
    `
    SELECT
        rr.*,
        t.trip_id,
        t.start_otp,
        t.status AS trip_status,
        t.otp_verified,
        u.name AS driver_name,
        u.phone AS driver_phone,
        v.reg_number AS vehicle_number,
        v.model AS vehicle_model
    FROM ride_requests rr
    LEFT JOIN trips t ON t.request_id = rr.request_id
    LEFT JOIN drivers d ON t.driver_id = d.driver_id
    LEFT JOIN users u ON d.user_id = u.user_id
    LEFT JOIN vehicles v ON d.driver_id = v.driver_id AND v.is_active = 1
    WHERE rr.request_id = ? OR t.trip_id = ?
    ORDER BY t.trip_id DESC
    LIMIT 1
    `,
    [requestId, requestId]
  );

  return rows[0] || null;
};

exports.updateStatus = async (requestId, status) => {

  await db.execute(
    `
        UPDATE ride_requests
        SET status = ?
        WHERE request_id = ?
        `,
    [
      status,
      requestId
    ]
  );
};

exports.cancel = async (requestId, role, reason) => {

  await db.execute(
    `
        UPDATE ride_requests
        SET
            status='CANCELLED',
            cancelled_by=?,
            cancellation_reason=?,
            cancelled_at=NOW()
        WHERE request_id=?
        `,
    [
      role,
      reason,
      requestId
    ]
  );

  const [rows] = await db.execute(
    "SELECT rider_id, drop_address FROM ride_requests WHERE request_id = ?",
    [requestId]
  );
  if (rows.length > 0) {
    const riderId = rows[0].rider_id;
    await notificationService.createNotification({
      user_id: riderId,
      title: "Ride cancelled",
      message: `The ride to ${rows[0].drop_address || 'your destination'} has been cancelled.`,
      type: "RIDE"
    });
  }
};

// DRIVER

// available rides

exports.getAvailable = async () => {
  const [rows] = await db.execute(
    `
        SELECT
            rr.request_id,
            rr.ride_mode,
            rr.pickup_address,
            rr.drop_address,
            rr.pickup_lat,
            rr.pickup_lng,
            rr.drop_lat,
            rr.drop_lng,
            rr.pickup_lat AS pickupLatitude,
            rr.pickup_lng AS pickupLongitude,
            rr.drop_lat AS dropLatitude,
            rr.drop_lng AS dropLongitude,
            rr.requested_seats,
            rr.estimated_distance_km,
            rr.status,
            rr.created_at,

            u.user_id,
            u.name,
            u.phone

        FROM ride_requests rr

        JOIN users u
        ON rr.rider_id = u.user_id

        WHERE rr.status='PENDING'

        ORDER BY rr.request_id DESC
        `
  );

  return rows;
};

exports.getDriverCurrentRide = async (userId) => {
  const [driver] = await db.execute(
    `
        SELECT driver_id
        FROM drivers
        WHERE user_id = ?
        `,
    [userId]
  );

  if (driver.length === 0) {
    return null;
  }

  const driverId = driver[0].driver_id;

  const [rows] = await db.execute(
    `
        SELECT
            t.trip_id,
            t.start_otp,
            t.status,
            rr.ride_mode,
            rr.request_id,
            rr.pickup_address,
            rr.drop_address,
            rr.pickup_lat,
            rr.pickup_lng,
            rr.drop_lat,
            rr.drop_lng,
            rr.pickup_lat AS pickupLatitude,
            rr.pickup_lng AS pickupLongitude,
            rr.drop_lat AS dropLatitude,
            rr.drop_lng AS dropLongitude,

            u.user_id AS rider_id,
            u.name AS rider_name,
            u.phone AS rider_phone

        FROM trips t

        JOIN ride_requests rr
            ON t.request_id = rr.request_id

        JOIN users u
            ON rr.rider_id = u.user_id

        WHERE t.driver_id = ?
        AND t.status IN (
        'SCHEDULED',
        'EN_ROUTE_PICKUP',
        'ARRIVED',
        'IN_PROGRESS'
)

        ORDER BY t.trip_id DESC

        LIMIT 1
        `,
    [driverId]
  );

  return rows[0] || null;
};

exports.getRiderCurrentRide = async (userId) => {
  const [rows] = await db.execute(
    `
    SELECT
        t.trip_id,
        t.start_otp,
        t.status AS trip_status,
        t.started_at,
        t.otp_verified,
        u.user_id AS driver_id,
        rr.request_id,
        rr.ride_mode,
        rr.pickup_address,
        rr.drop_address,
        rr.pickup_lat,
        rr.pickup_lng,
        rr.drop_lat,
        rr.drop_lng,
        rr.status AS request_status,
        u.name AS driver_name,
        u.phone AS driver_phone,
        v.reg_number AS vehicle_number,
        v.model AS vehicle_model
    FROM ride_requests rr
    LEFT JOIN trips t ON rr.request_id = t.request_id
    LEFT JOIN drivers d ON t.driver_id = d.driver_id
    LEFT JOIN users u ON d.user_id = u.user_id
    LEFT JOIN vehicles v ON d.driver_id = v.driver_id AND v.is_active = 1
    WHERE rr.rider_id = ?
    AND (
        (t.trip_id IS NULL AND rr.status IN ('PENDING', 'MATCHING', 'MATCHED', 'ASSIGNED'))
        OR 
        (t.trip_id IS NOT NULL AND t.status IN ('SCHEDULED', 'EN_ROUTE_PICKUP', 'ARRIVED', 'IN_PROGRESS'))
    )
    ORDER BY rr.request_id DESC
    LIMIT 1
    `,
    [userId]
  );

  return rows[0] || null;
};


exports.driverCancel = async (tripId, reason) => {

  const connection = await db.getConnection();

  try {

    await connection.beginTransaction();

    // Cancel trip
    await connection.execute(
      `UPDATE trips SET status='CANCELLED' WHERE trip_id=?`,
      [tripId]
    );

    // Cancel ride request
    const [trips] = await connection.execute(
      `SELECT request_id FROM trips WHERE trip_id=?`,
      [tripId]
    );
    if (trips.length > 0 && trips[0].request_id) {
      await connection.execute(
        `UPDATE ride_requests SET status='PENDING' WHERE request_id=?`,
        [trips[0].request_id]
      );
    }

    await connection.commit();

  } catch (err) {

    await connection.rollback();
    throw err;

  } finally {

    connection.release();

  }

};

// assign driver

// exports.accept = async (requestId, driverId) => {
//   // driver's active vehicle
//   const [vehicle] = await db.execute(
//     `
//     SELECT vehicle_id
//     FROM vehicles
//     WHERE driver_id=? AND is_active=TRUE
//     LIMIT 1
//     `,
//     [driverId]
//   );

//   if (vehicle.length === 0) {
//     throw new Error("Driver has no active vehicle");
//   }

//   await db.execute(
//     `
//     UPDATE ride_requests
//     SET status='ASSIGNED'
//     WHERE request_id=?
//     `,
//     [requestId]
//   );

//   const ride = await db.execute(
//     `
//     SELECT ride_mode
//     FROM ride_requests
//     WHERE request_id=?
//     `,
//     [requestId]
//   );

//   await db.execute(
//     // `
//     // INSERT INTO trips
//     // (
//     //   driver_id,
//     //   vehicle_id,
//     //   trip_type,
//     //   status
//     // )
//     // VALUES
//     // (
//     //   ?,
//     //   ?,
//     //   ?,
//     //   'SCHEDULED'
//     // )
//     // `,
//     // [
//     //   driverId,
//     //   vehicle[0].vehicle_id,
//     //   ride[0][0].ride_mode,
//     // ]

//     await db.execute(
// `
// INSERT INTO trips
// (
//   request_id,
//   driver_id,
//   vehicle_id,
//   trip_type,
//   status
// )
// VALUES
// (
//   ?,
//   ?,
//   ?,
//   ?,
//   'SCHEDULED'
// )
// `,
// [
//   requestId,
//   driverId,
//   vehicle[0].vehicle_id,
//   ride[0][0].ride_mode,
// ]
// );
//   );
// };


exports.accept = async (driverId, requestId) => {

  const connection = await db.getConnection();

  try {

    await connection.beginTransaction();


    // Get ride request
    const [rides] = await connection.execute(
      `
            SELECT ride_mode, rider_id
            FROM ride_requests
            WHERE request_id = ?
            AND status IN ('PENDING','MATCHING','MATCHED')
            `,
      [requestId]
    );


    if (rides.length === 0) {
      throw new Error("Ride request not available");
    }


    const ride = rides[0];


    // Get driver's active vehicle
    const [vehicles] = await connection.execute(
      `
            SELECT vehicle_id
            FROM vehicles
            WHERE driver_id = ?
            AND is_active = 1
            AND rc_verified_status = 'VERIFIED'
            LIMIT 1
            `,
      [driverId]
    );


    if (vehicles.length === 0) {
      throw new Error("Please add verified vehicle first");
    }


    const vehicleId = vehicles[0].vehicle_id;


    // Generate 4-digit OTP
    const otp = Math.floor(
      1000 + Math.random() * 9000
    ).toString();



    // Create trip
    const [trip] = await connection.execute(
      `
INSERT INTO trips
(
    request_id,
    driver_id,
    vehicle_id,
    trip_type,
    status,
    start_otp,
    otp_verified
)
VALUES (?, ?, ?, ?, 'SCHEDULED', ?, 0)
`,
      [
        requestId,
        driverId,
        vehicleId,
        ride.ride_mode,
        otp
      ]
    );


    // Update ride request
    await connection.execute(
      `
            UPDATE ride_requests
            SET status='ASSIGNED'
            WHERE request_id=?
            `,
      [requestId]
    );

    // Add passenger
    await connection.execute(
      `
            INSERT INTO trip_passengers (trip_id, request_id, rider_id, status)
            VALUES (?, ?, ?, 'WAITING')
            `,
      [trip.insertId, requestId, ride.rider_id]
    );


    await connection.commit();


    return {
      trip_id: trip.insertId,
      start_otp: otp
    };


  } catch (error) {

    await connection.rollback();
    throw error;

  } finally {

    connection.release();

  }
};


// update status

// exports.updateStatus =
// async( rideId,status,timeField ) => {
// await db.execute(` UPDATE rides SET ride_status=?, ${timeField}=NOW() WHERE ride_id=? `, [ status, rideId ]);
// };

// ===============================
// COMPLETE TRIP
// ===============================
exports.complete = async (tripId) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // 1. Complete the trip
    await connection.execute(
      `
        UPDATE trips
        SET
          status = 'COMPLETED',
          ended_at = NOW()
        WHERE trip_id = ?
      `,
      [tripId]
    );

    // 2. Remove the ride_requests update because COMPLETED is not in its ENUM
    // ride_requests stays as ASSIGNED or whatever it was when matched
    
    // 3. Get completed trip details
    const [rows] = await connection.execute(
      `
        SELECT
          t.trip_id,
          t.status,
          t.trip_type,

          rr.request_id,
          rr.pickup_address,
          rr.drop_address,
          rr.estimated_distance_km,

          u.user_id AS rider_id,
          u.name AS rider_name,
          u.phone AS rider_phone

        FROM trips t

        JOIN ride_requests rr
          ON t.request_id = rr.request_id

        JOIN users u
          ON rr.rider_id = u.user_id

        WHERE t.trip_id = ?
      `,
      [tripId]
    );

    if (rows.length === 0) {
      throw new Error("Completed trip details not found");
    }

    const trip = rows[0];

    await connection.commit();
    await notifyRider(tripId, "Ride completed", "Your ride has been successfully completed. Thank you for riding with us!");

    // Make sure we emit to the correct room. The controller handles emitting if it wants to, but typically it returns the result.
    // Wait, the ride.controller.js doesn't emit socket events!
    
    return {
      trip_id: trip.trip_id,
      request_id: trip.request_id,

      status: trip.status,
      trip_type: trip.trip_type,

      rider_id: trip.rider_id,
      rider_name: trip.rider_name,
      rider_phone: trip.rider_phone,

      pickup: trip.pickup_address,
      drop: trip.drop_address,
      distance: trip.estimated_distance_km
    };

  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};



const notifyRider = async (tripId, title, message) => {
  const [rows] = await db.execute(
    `SELECT tp.rider_id FROM trip_passengers tp WHERE tp.trip_id = ?`,
    [tripId]
  );
  for (const row of rows) {
    await notificationService.createNotification({
      user_id: row.rider_id,
      title,
      message,
      type: "RIDE"
    });
  }
};

exports.enRoute = async (tripId) => {
  await db.execute(
    `
        UPDATE trips
        SET status='EN_ROUTE_PICKUP'
        WHERE trip_id=?
        `,
    [tripId]
  );
  await notifyRider(tripId, "Driver arriving", "Your driver is en route to your pickup location.");
};
exports.arrive = async (tripId) => {
  await db.execute(
    `
        UPDATE trips
        SET
            status='ARRIVED',
            arrived_at=NOW()
        WHERE trip_id=?
        `,
    [tripId]
  );
  await notifyRider(tripId, "Driver arrived", "Your driver is waiting at the pickup location.");
};

exports.start = async (tripId) => {

  const [trip] = await db.execute(
    `
        SELECT otp_verified
        FROM trips
        WHERE trip_id=?
        `,
    [tripId]
  );

  if (trip.length === 0) {
    throw new Error("Trip not found");
  }

  if (!trip[0].otp_verified) {
    throw new Error("OTP not verified");
  }

  await db.execute(
    `
        UPDATE trips
        SET
            status='IN_PROGRESS',
            started_at=NOW()
        WHERE trip_id=?
        `,
    [tripId]
  );
  await notifyRider(tripId, "Ride started", "Your ride has officially started. Have a safe journey!");
};
exports.verifyOtp = async (tripId, otp) => {

  const [rows] = await db.execute(
    `
        SELECT start_otp
        FROM trips
        WHERE trip_id=?
        `,
    [tripId]
  );

  if (rows.length === 0) {
    throw new Error("Trip not found");
  }

  if (rows[0].start_otp.toString() !== otp.toString()) {
    throw new Error("Invalid OTP");
  }

  await db.execute(
    `
        UPDATE trips
        SET otp_verified=1
        WHERE trip_id=?
        `,
    [tripId]
  );

};



exports.updateLocation = async (
    userId,
    latitude,
    longitude
) => {

    const [driver] = await db.execute(
        `
        SELECT driver_id
        FROM drivers
        WHERE user_id = ?
        `,
        [userId]
    );


    if (driver.length === 0) {
        throw new Error("Driver profile not found");
    }


    await db.execute(
        `
        UPDATE drivers
        SET
            current_lat = ?,
            current_lng = ?,
            last_location_update = NOW()
        WHERE driver_id = ?
        `,
        [
            latitude,
            longitude,
            driver[0].driver_id
        ]
    );

  return true;
};

exports.getDriverLocation = async (requestId) => {


    const [rows] = await db.execute(
        `
        SELECT

            d.driver_id,
            d.current_lat AS latitude,
            d.current_lng AS longitude,
            d.last_location_update

        FROM trips t

        JOIN drivers d
        ON t.driver_id = d.driver_id

        WHERE t.request_id = ?

        AND t.status IN (
            'SCHEDULED',
            'EN_ROUTE_PICKUP',
            'ARRIVED',
            'IN_PROGRESS'
        )

        LIMIT 1
        `,
        [
            requestId
        ]
    );


    return rows[0] || null;

};

/*
Rider creates request
        ↓
Driver accepts
        ↓
Trip = SCHEDULED
        ↓
Driver starts navigation
        ↓
EN_ROUTE_PICKUP
        ↓
Driver reaches pickup
        ↓
ARRIVED
        ↓
OTP verification
        ↓
IN_PROGRESS
        ↓
COMPLETED
*/
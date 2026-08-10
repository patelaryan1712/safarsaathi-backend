const db = require("../config/database");
const notificationService = require("./notification.service");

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



// ======================================================
// FIND DRIVER USER BY EMAIL
// ======================================================

exports.findByEmail = async (email) => {

    const [rows] = await db.execute(
        `
        SELECT *
        FROM users
        WHERE email = ?
        `,
        [email]
    );

    return rows[0];
};



// ======================================================
// CREATE USER (DRIVER REGISTER)
// users table
// ======================================================

exports.createUser = async (data) => {

    const [result] = await db.execute(
        `
        INSERT INTO users
        (
            name,
            phone,
            email,
            password,
            role
        )

        VALUES (?,?,?,?,?)
        `,
        [
            data.name,
            data.phone,
            data.email,
            data.password,
            data.role
        ]
    );


    return result.insertId;

};



// ======================================================
// CREATE DRIVER VERIFICATION
// drivers table
// ======================================================

exports.createDriver = async (userId, data) => {

    const [result] = await db.execute(
        `
        INSERT INTO drivers
        (
            user_id,

            license_number,
            license_expiry,
            driving_experience_years,

            aadhaar_number,

            aadhaar_image,
            license_front_image,
            license_back_image,
            selfie_image,

            is_verified,
            account_status,
            availability_status,
            is_active
        )

        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)

        `,
        [

            userId,

            data.license_number,

            data.license_expiry,

            data.driving_experience_years,

            data.aadhaar_number,

            data.aadhaar_image || null,

            data.license_front_image || null,

            data.license_back_image || null,

            data.selfie_image || null,


            0,

            "PENDING",

            "OFFLINE",

            1

        ]
    );


    return result.insertId;

};


// ======================================================
// GET DRIVER PROFILE
// ======================================================

exports.getDriver = async(userId)=>{


const [rows] = await db.execute(

`
SELECT

u.user_id,
u.name,
u.phone,
u.email,
u.profile_image,
u.created_at,

d.driver_id,
d.gender,
d.date_of_birth,

d.license_number,
d.license_expiry,
d.driving_experience_years,
d.aadhaar_number,

d.is_verified,
d.account_status,
d.availability_status,

d.aadhaar_image,
d.license_front_image,
d.license_back_image,
d.selfie_image


FROM users u


LEFT JOIN drivers d

ON u.user_id = d.user_id


WHERE u.user_id=?

`,

[userId]

);


return rows[0];

};


// ======================================================
// UPDATE DRIVER AVAILABILITY
// ======================================================

exports.updateAvailability = async(userId,status)=>{


await db.execute(

`
UPDATE drivers

SET availability_status=?

WHERE user_id=?

`,

[
status,
userId
]

);


};



// ======================================================
// CURRENT RIDE
// ======================================================

exports.getDriverCurrentRide = async(driverId)=>{


const [rows] = await db.execute(

`
SELECT

t.trip_id,
t.status,

tp.request_id,
tp.rider_id,

rr.pickup_address,
rr.drop_address,
rr.ride_mode,
rr.estimated_distance_km,
rr.estimated_duration_min AS duration,
ROUND(50 + (IFNULL(rr.estimated_distance_km, 0) * 12), 2) AS fare,

u.name AS rider_name,
u.phone AS rider_phone


FROM trips t


JOIN trip_passengers tp

ON t.trip_id = tp.trip_id


JOIN ride_requests rr

ON tp.request_id = rr.request_id


JOIN users u

ON tp.rider_id = u.user_id



WHERE t.driver_id = ?

AND t.status IN
(
'SCHEDULED',
'EN_ROUTE_PICKUP',
'IN_PROGRESS'
)


ORDER BY t.trip_id DESC

LIMIT 1

`,

[driverId]

);


return rows[0] || null;


};

// ======================================================
// GET RIDE REQUESTS
// ======================================================

exports.getRideRequests = async()=>{


const [rows] = await db.execute(

`
SELECT

rr.request_id,
rr.rider_id,
rr.pickup_address,
rr.drop_address,
rr.ride_mode,
rr.status,
rr.estimated_distance_km,
rr.estimated_duration_min AS duration,
ROUND(50 + (IFNULL(rr.estimated_distance_km, 0) * 12), 2) AS fare,

u.name AS rider_name,
u.phone AS rider_phone


FROM ride_requests rr


JOIN users u

ON rr.rider_id=u.user_id


WHERE rr.status='PENDING'


ORDER BY rr.request_id DESC

`

);


return rows;

};



// ======================================================
// ACCEPT RIDE
// ======================================================

// exports.acceptRide = async(driverId,requestId)=>{


// await db.execute(

// `
// UPDATE ride_requests

// SET

// driver_id=?,
// status='ACCEPTED'

// WHERE request_id=?

// `,

// [
// driverId,
// requestId
// ]

// );


// };



// ======================================================
// REJECT RIDE
// ======================================================

exports.rejectRide = async(requestId)=>{


await db.execute(

`
UPDATE ride_requests

SET status='CANCELLED'

WHERE request_id=?

`,

[
requestId
]

);


};







// ======================================================
// DRIVER RIDE HISTORY
// ======================================================

exports.getRideHistory = async (driverId) => {
  const [rows] = await db.execute(
    `
    SELECT
      t.trip_id AS id,
      t.trip_id,
      t.status,
      t.created_at,
      t.created_at AS date,
      180 AS fare,
      rr.pickup_address AS pickup,
      rr.drop_address AS drop_location,
      rr.pickup_address,
      rr.drop_address,
      rr.ride_mode,
      COALESCE(u.name, 'Passenger') AS rider_name,
      5 AS rating
    FROM trips t
    LEFT JOIN ride_requests rr ON (t.request_id = rr.request_id)
    LEFT JOIN users u ON rr.rider_id = u.user_id
    LEFT JOIN drivers d ON t.driver_id = d.driver_id
    WHERE (t.driver_id = ? OR d.user_id = ?)
    ORDER BY t.trip_id DESC
    `,
    [driverId, driverId]
  );

  return rows;
};

// ======================================================
// UPDATE DRIVER PROFILE
// ======================================================

exports.updateProfile = async(userId, data) => {

  // Normalize gender for users table (M, F, OTHER)
  let userGender = null;
  if (data.gender) {
    const g = data.gender.toUpperCase();
    if (g === "MALE" || g === "M") userGender = "M";
    else if (g === "FEMALE" || g === "F") userGender = "F";
    else userGender = "OTHER";
  }

  // Normalize gender for drivers table (MALE, FEMALE, OTHER)
  let driverGender = null;
  if (data.gender) {
    const g = data.gender.toUpperCase();
    if (g === "MALE" || g === "M") driverGender = "MALE";
    else if (g === "FEMALE" || g === "F") driverGender = "FEMALE";
    else driverGender = "OTHER";
  }

  // Normalize date_of_birth for MySQL
  let formattedDob = null;
  if (data.date_of_birth && data.date_of_birth.trim() !== "") {
    const dObj = new Date(data.date_of_birth);
    if (!isNaN(dObj.getTime())) {
      formattedDob = dObj.toISOString().split("T")[0];
    }
  }

  // Update users table: name, phone, email
  await db.execute(
    `UPDATE users SET
      name = COALESCE(?, name),
      phone = COALESCE(?, phone),
      email = COALESCE(?, email),
      gender = COALESCE(?, gender),
      dob = COALESCE(?, dob)
    WHERE user_id = ?`,
    [
      data.name   || null,
      data.phone  || null,
      data.email  || null,
      userGender,
      formattedDob,
      userId
    ]
  );


  // Update drivers table: gender, date_of_birth
  await db.execute(
    `UPDATE drivers SET
      gender = COALESCE(?, gender),
      date_of_birth = COALESCE(?, date_of_birth)
    WHERE user_id = ?`,
    [
      driverGender,
      formattedDob,
      userId
    ]
  );

};



// ======================================================
// DRIVER EARNINGS
// ======================================================

exports.getEarnings = async (userId) => {
  const [rows] = await db.execute(
    `
    SELECT 
      DATE(t.ended_at) as date, 
      COUNT(DISTINCT t.trip_id) as rides, 
      COALESCE(SUM(COALESCE(p.amount, ROUND(50 + (IFNULL(rr.estimated_distance_km, 0) * 12), 2)) * 0.95), 0) as earning
    FROM trips t
    LEFT JOIN drivers d ON d.driver_id = t.driver_id
    LEFT JOIN ride_requests rr ON rr.request_id = t.request_id
    LEFT JOIN trip_passengers tp ON tp.trip_id = t.trip_id
    LEFT JOIN payments p ON tp.trip_passenger_id = p.trip_passenger_id
    WHERE (d.user_id = ? OR t.driver_id = ?)
      AND t.status = 'COMPLETED'
    GROUP BY DATE(t.ended_at)
    ORDER BY date DESC
    `,
    [userId, userId]
  );

  let todayAmount = 0;
  let todayTrips = 0;
  let weekAmount = 0;
  let weekTrips = 0;

  const payouts = [];
  const todayStr = new Date().toISOString().split('T')[0];
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const oneWeekAgoStr = oneWeekAgo.toISOString().split('T')[0];

  rows.forEach((row, index) => {
    let rowDate = new Date(row.date);
    if (!isNaN(rowDate.getTime())) {
      // Fix timezone offset for Date object returned by mysql
      rowDate.setMinutes(rowDate.getMinutes() - rowDate.getTimezoneOffset());
    } else {
      rowDate = new Date();
    }
    const dateStr = rowDate.toISOString().split('T')[0];
    
    const amount = Number(Number(row.earning).toFixed(2)) || 0;
    const trips = Number(row.rides) || 0;

    if (dateStr === todayStr) {
      todayAmount += amount;
      todayTrips += trips;
    }

    if (dateStr >= oneWeekAgoStr && dateStr <= todayStr) {
      weekAmount += amount;
      weekTrips += trips;
    }

    let displayDate = dateStr;
    if (dateStr === todayStr) {
      displayDate = "Today";
    } else {
      const diffTime = new Date(todayStr).getTime() - new Date(dateStr).getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays === 1) displayDate = "Yesterday";
      else displayDate = `${diffDays} days ago`;
    }

    payouts.push({
      id: `p${index}`,
      date: displayDate,
      trips,
      amount: amount.toFixed(2)
    });
  });

  return {
    summary: {
      today: { amount: todayAmount.toFixed(2), trips: todayTrips, hours: (todayTrips * 0.5).toFixed(1) },
      week: { amount: weekAmount.toFixed(2), trips: weekTrips, hours: (weekTrips * 0.5).toFixed(1) },
    },
    payouts,
    total_rides: rows.reduce((sum, r) => sum + Number(r.rides), 0),
    total_earning: Number(rows.reduce((sum, r) => sum + Number(r.earning), 0)).toFixed(2),
  };
};

// ======================================================
// CANCEL TRIP BY DRIVER
// ======================================================

exports.cancelRide = async(driverId, tripId)=>{


    const [result] = await db.execute(

        `
        UPDATE trips

        SET 
        status = 'CANCELLED'

        WHERE 
        trip_id = ?

        AND driver_id = ?

        AND status IN
        (
            'SCHEDULED',
            'EN_ROUTE_PICKUP'
        )

        `,

        [
            tripId,
            driverId
        ]

    );


    return result.affectedRows;

};

// ======================================================
// ACCEPT RIDE REQUEST
// ======================================================

exports.acceptRide = async(driverId, requestId)=>{


const connection = await db.getConnection();


try{


await connection.beginTransaction();



// 1. Get driver vehicle

const [vehicle] = await connection.execute(

`
SELECT vehicle_id

FROM vehicles

WHERE driver_id=?

AND is_active=1
AND rc_verified_status='VERIFIED'

LIMIT 1
`,

[
driverId
]

);



if(vehicle.length===0){

throw new Error("No active vehicle found");

}


const vehicleId = vehicle[0].vehicle_id;





// 2. Get ride request


const [request] = await connection.execute(

`
SELECT

request_id,
rider_id,
ride_mode

FROM ride_requests

WHERE request_id=?

AND status IN
(
'PENDING',
'MATCHING'
)

`,

[
requestId
]

);



if(request.length===0){

throw new Error("Ride request not available");

}



const ride = request[0];


// Generate 4-digit OTP
const otp = Math.floor(1000 + Math.random() * 9000).toString();

// 3. Create Trip

const [trip]=await connection.execute(

`
INSERT INTO trips
(
driver_id,
vehicle_id,
trip_type,
status,
request_id,
start_otp,
otp_verified
)
VALUES(?,?,?,'SCHEDULED',?,?,0)
`,
[
driverId,
vehicleId,
ride.ride_mode,
requestId,
otp
]
);



const tripId=trip.insertId;





// 4. Add Passenger


await connection.execute(

`
INSERT INTO trip_passengers

(
trip_id,
request_id,
rider_id,
status
)

VALUES
(?,?,?,'WAITING')

`,

[

tripId,

ride.request_id,

ride.rider_id

]

);





// 5. Update request status


await connection.execute(

`
UPDATE ride_requests

SET status='ASSIGNED'

WHERE request_id=?

`,

[
requestId
]

);





await connection.commit();

await notificationService.createNotification({
  user_id: ride.rider_id,
  title: "Driver assigned",
  message: `A driver has been assigned to your ride request.`,
  type: "RIDE"
});

await notificationService.createNotification({
  user_id: ride.rider_id,
  title: "Driver accepted",
  message: `A driver has accepted your ride request and is on their way.`,
  type: "RIDE"
});

return { trip_id: tripId, start_otp: otp };


}

catch(error){


await connection.rollback();

throw error;


}

finally{

connection.release();

}


};

// ======================================================
// UPDATE DRIVER LOCATION
// ======================================================

exports.updateLocation = async(
driverId,
latitude,
longitude
)=>{


await db.execute(

`
UPDATE drivers

SET

current_lat=?,
current_lng=?,
last_location_update=NOW()

WHERE driver_id=?

`,

[
latitude,
longitude,
driverId
]

);


};

// ======================================================
// ADD VEHICLE
// ======================================================

exports.addVehicle = async (driverId, data) => {

    const [result] = await db.execute(

        `
        INSERT INTO vehicles
        (
            driver_id,
            reg_number,
            make,
            model,
            vehicle_type,
            total_seats
        )

        VALUES (?,?,?,?,?,?)
        `,

        [
            driverId,
            data.reg_number,
            data.make,
            data.model,
            data.vehicle_type,
            data.total_seats
        ]

    );

    return result.insertId;

};



exports.startRide = async(userId, tripId, otp)=>{
    const [rows] = await db.execute(
        `
        SELECT
            t.trip_id,
            t.request_id,
            t.start_otp,
            t.status
        FROM trips t
        JOIN drivers d
            ON d.driver_id = t.driver_id
        WHERE (t.trip_id=? OR t.request_id=?)
        AND d.user_id=?
        `,
        [
            tripId,
            tripId,
            userId
        ]
    );

    if(rows.length === 0){
        throw new Error("Trip not found");
    }

    const trip = rows[0];

    if(otp && String(trip.start_otp).trim() !== String(otp).trim()){
        throw new Error("Invalid OTP");
    }

    await db.execute(
        `
        UPDATE trips
        SET
            status='IN_PROGRESS',
            otp_verified=1,
            started_at=NOW()
        WHERE trip_id=?
        `,
        [trip.trip_id]
    );

    // Removed invalid update to ride_requests status IN_PROGRESS

    await notifyRider(trip.trip_id, "Ride started", "Your ride has officially started. Have a safe journey!");

    return {
        trip_id: trip.trip_id,
        request_id: trip.request_id,
        status: "IN_PROGRESS"
    };
};

exports.completeRide = async(userId, tripId)=>{


    const [rows] = await db.execute(
        `
        SELECT
            t.trip_id,
            t.status

        FROM trips t

        JOIN drivers d
        ON d.driver_id = t.driver_id

        WHERE t.trip_id=?
        AND d.user_id=?
        `,
        [
            tripId,
            userId
        ]
    );


    if(rows.length === 0){
        throw new Error("Trip not found");
    }


    const trip = rows[0];


    if(trip.status !== "IN_PROGRESS"){
        throw new Error("Ride is not in progress");
    }


    await db.execute(
        `
        UPDATE trips
        SET
            status='COMPLETED',
            ended_at=NOW()
        WHERE trip_id=?
        `,
        [trip.trip_id]
    );

    // Removed invalid update to ride_requests status COMPLETED

    await notifyRider(trip.trip_id, "Ride completed", "Your ride has been successfully completed. Thank you for riding with us!");

    return { trip_id: trip.trip_id, status: "COMPLETED" };

};

exports.getRideHistory = async (userId) => {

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
            u.phone AS rider_phone,

            COALESCE(p.amount, ROUND(COALESCE(rr.estimated_distance_km, 15) * 12, 0)) AS fare,
            COALESCE(rt.rating_value, 5) AS rating

        FROM trips t

        JOIN drivers d
        ON d.driver_id = t.driver_id

        LEFT JOIN ride_requests rr
        ON rr.request_id = t.request_id

        LEFT JOIN users u
        ON u.user_id = rr.rider_id

        LEFT JOIN trip_passengers tp 
        ON tp.trip_id = t.trip_id
        
        LEFT JOIN payments p 
        ON p.trip_passenger_id = tp.trip_passenger_id

        LEFT JOIN ratings rt 
        ON rt.trip_id = t.trip_id AND rt.ratee_id = d.user_id

        WHERE d.user_id=?
        AND t.status='COMPLETED'

        ORDER BY t.ended_at DESC
        `,
        [userId]
    );


    return rows;
};
// ======================================================
// UPLOAD DRIVER DOCUMENT
// ======================================================
exports.uploadDocument = async (userId, documentType, filePath) => {
  // Map frontend document types to database columns
  const columnMap = {
    'aadhaar': 'aadhaar_image',
    'license_front': 'license_front_image',
    'license_back': 'license_back_image',
    'selfie': 'selfie_image'
  };

  const column = columnMap[documentType];
  
  if (!column) {
    throw new Error(`Invalid document type: ${documentType}`);
  }

  await db.execute(
    `UPDATE drivers SET ${column} = ? WHERE user_id = ?`,
    [filePath, userId]
  );
};

const db = require("../config/database");

// Create Ride Match Request
exports.createRequest = async ({
  ride_id,
  preferred_matching_radius,
  preferred_wait_time,
}) => {
  const [result] = await db.execute(
    `
    INSERT INTO ride_match_requests
    (
      ride_id,
      preferred_matching_radius,
      preferred_wait_time
    )
    VALUES (?, ?, ?)
    `,
    [ride_id, preferred_matching_radius, preferred_wait_time],
  );

  return result.insertId;
};


// Get User Requests
exports.getUserRequests = async (rideId) => {
  const [rows] = await db.execute(
    `
    SELECT *
    FROM ride_match_requests
    WHERE ride_id = ?
    ORDER BY id DESC
    `,
    [rideId],
  );

  return rows;
};

// Get Available Requests (Driver Side)
exports.getAvailableRequests = async () => {
  const [rows] = await db.execute(
    `
    SELECT *
    FROM ride_match_requests
    WHERE matching_status = 'PENDING'
    ORDER BY id DESC
    `,
  );

  return rows;
};

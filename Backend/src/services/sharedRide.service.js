const db = require("../config/database");

// Create Shared Ride
exports.createSharedRide = async (data) => {
  const [result] = await db.execute(
    `
    INSERT INTO shared_rides
    (
      ride_id,
      share_group_id,
      matching_score,
      savings_amount,
      route_similarity,
      estimated_detour_km
    )
    VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      data.ride_id,
      data.share_group_id,
      data.matching_score || null,
      data.savings_amount || null,
      data.route_similarity || null,
      data.estimated_detour_km || null,
    ],
  );

  return result.insertId;
};

// Join Shared Ride
exports.joinSharedRide = async (shareGroupId, userId) => {
 
//   Check group exists
  const [groups] = await db.execute(
    `
      SELECT
      current_passengers,
      max_passengers

      FROM share_groups

      WHERE id=?
      `,
    [shareGroupId],
  );

  if (!groups.length) {
    throw new Error("Share group not found");
  }

  const group = groups[0];

// Capacity check
  if (group.current_passengers >= group.max_passengers) {
    throw new Error("Group is full");
  }

//   Increase passenger count
  await db.execute(
    `
    UPDATE share_groups

    SET

    current_passengers=
    current_passengers+1,

    group_status=
    CASE
      WHEN current_passengers+1
      >= max_passengers
      THEN 'FULL'
      ELSE 'OPEN'
    END

    WHERE id=?
    `,
    [shareGroupId],
  );

  return true;
};

// Get Shared Ride By ID
exports.getById = async (id) => {
  const [rows] = await db.execute(
    `
    SELECT *
    FROM shared_rides
    WHERE id = ?
    `,
    [id],
  );

  return rows[0];
};

// Get My Shared Rides
exports.getMySharedRides = async (userId) => {
  const [rows] = await db.execute(
    `
    SELECT sr.*
    FROM shared_rides sr
    JOIN rides r ON sr.ride_id = r.id
    WHERE r.user_id = ?
    ORDER BY sr.id DESC
    `,
    [userId],
  );

  return rows;
};

// Delete / Leave (soft logic handled later)
exports.leaveSharedRide = async (shareGroupId) => {
  const [result] = await db.execute(
    `
    DELETE FROM shared_rides
    WHERE share_group_id = ?
    `,
    [shareGroupId],
  );

  return result.affectedRows;
};

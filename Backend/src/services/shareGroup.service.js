const db = require("../config/database");

// Create
exports.createGroup = async ({ total_distance_km }) => {
  const [result] = await db.execute(
    `
INSERT INTO ride_groups
(
total_distance_km
)
VALUES
(?)
`,
    [total_distance_km || null],
  );

  return result.insertId;
};

// Get All
exports.getGroups = async () => {
  const [rows] = await db.execute(
    `
SELECT *
FROM ride_groups
ORDER BY group_id DESC
`,
  );
  return rows;
};

// Get By Id
exports.getGroup = async (group_id) => {
  const [rows] = await db.execute(
    `
SELECT *
FROM ride_groups
WHERE group_id=?
`,
    [group_id],
  );
  return rows[0];
};

// Assign Vehicle (replaces Driver)
exports.assignDriver = async (group_id, vehicle_id) => {
  const [result] = await db.execute(
    `
UPDATE ride_groups
SET vehicle_id=?, status='ASSIGNED'
WHERE group_id=?
`,
    [vehicle_id, group_id],
  );
  return result.affectedRows;
};

// Status
exports.updateStatus = async (group_id, status) => {
  const [result] = await db.execute(
    `
UPDATE ride_groups
SET status=?
WHERE group_id=?
`,
    [status, group_id],
  );
  return result.affectedRows;
};

// Passengers
exports.updatePassengers = async (group_id, count) => {
  // In ride_groups, we only have total_seats_used, so we don't have max_passengers to compare
  const [result] = await db.execute(
    `
UPDATE ride_groups
SET total_seats_used=?
WHERE group_id=?
`,
    [count, group_id],
  );
  return result.affectedRows;
};


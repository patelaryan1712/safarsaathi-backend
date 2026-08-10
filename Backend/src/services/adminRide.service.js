const db = require("../config/database");

// all rides

exports.getAll = async () => {
  const [rows] = await db.execute(` SELECT * FROM rides ORDER BY id DESC `, );
  return rows;
};

// single ride

exports.getOne = async (id) => {
  const [rows] = await db.execute(` SELECT * FROM rides WHERE id=? `, [id], );
  return rows[0];
};

// cancel

exports.cancel = async (rideId, reason) => {
  await db.execute(
    ` UPDATE rides SET ride_status='CANCELLED', cancelled_by='SYSTEM', cancellation_reason=?, cancelled_at=NOW() WHERE id=? `, [reason, rideId], );
};

// stats

exports.stats = async () => {
  const [rows] = await db.execute(
    `
SELECT COUNT(*) total,
SUM( ride_status='COMPLETED') completed,

SUM( ride_status='CANCELLED') cancelled,

SUM( ride_status IN
(
'REQUESTED',
'ACCEPTED',
'ARRIVED',
'STARTED'
) ) active FROM rides `, );

  return rows[0];
};

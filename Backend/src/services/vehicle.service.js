const db = require("../config/database");

// Create Vehicle
exports.create = async (data) => {
  console.log(data);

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
      data.driver_id,
      data.reg_number,
      data.make,
      data.model,
      data.vehicle_type,
      data.total_seats
    ]
  );

  return result.insertId;
};

// Get all vehicles of logged-in driver
exports.findAll = async (driverId) => {
  const [rows] = await db.execute(
    `
    SELECT *
    FROM vehicles
    WHERE driver_id=?
    ORDER BY vehicle_id DESC
    `,
    [driverId]
  );

  return rows;
};

// Get one vehicle
exports.findOne = async (vehicleId, driverId) => {
  const [rows] = await db.execute(
    `
    SELECT *
    FROM vehicles
    WHERE vehicle_id=?
    AND driver_id=?
    `,
    [vehicleId, driverId]
  );

  return rows[0];
};

// Update vehicle
exports.update = async (vehicleId, driverId, data) => {

    console.log(vehicleId);
    console.log(driverId);
    console.log(data);

    await db.execute(
        `
        UPDATE vehicles
        SET
            reg_number=?,
            make=?,
            model=?,
            vehicle_type=?,
            total_seats=?,
            is_active=?
        WHERE
            vehicle_id=?
            AND driver_id=?
        `,
        [
            data.reg_number,
            data.make,
            data.model,
            data.vehicle_type,
            data.total_seats,
            data.is_active,
            vehicleId,
            driverId
        ]
    );
};

// Delete vehicle
exports.remove = async (vehicleId) => {
  await db.execute(
    `
    DELETE FROM vehicles
    WHERE vehicle_id=?
    `,
    [vehicleId]
  );
};
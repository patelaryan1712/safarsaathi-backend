const service = require("../services/vehicle.service");
const db = require("../config/database");

// ======================================================
// ADD VEHICLE
// ======================================================

exports.create = async (req, res) => {

    try {

        const [rows] = await db.execute(
            `
            SELECT driver_id
            FROM drivers
            WHERE user_id=?
            `,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Driver not found"
            });
        }

        const vehicleId = await service.create({
            driver_id: rows[0].driver_id,
            ...req.body
        });

        res.status(201).json({
            success: true,
            message: "Vehicle added successfully",
            vehicle_id: vehicleId
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};


// ======================================================
// GET ALL VEHICLES
// ======================================================

exports.getAll = async (req, res) => {

    try {

        const [rows] = await db.execute(
            `
            SELECT driver_id
            FROM drivers
            WHERE user_id=?
            `,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Driver not found"
            });
        }

        const vehicles = await service.findAll(rows[0].driver_id);

        res.json({
            success: true,
            vehicles
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};


// ======================================================
// GET SINGLE VEHICLE
// ======================================================

exports.getOne = async (req, res) => {

    try {

        const [rows] = await db.execute(
            `
            SELECT driver_id
            FROM drivers
            WHERE user_id=?
            `,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Driver not found"
            });
        }

        const vehicle = await service.findOne(
            req.params.id,
            rows[0].driver_id
        );

        res.json({
            success: true,
            vehicle
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};


// ======================================================
// UPDATE VEHICLE
// ======================================================

exports.update = async (req, res) => {

    try {

        const [rows] = await db.execute(
            `
            SELECT driver_id
            FROM drivers
            WHERE user_id=?
            `,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Driver not found"
            });
        }

        await service.update(
            req.params.id,
            rows[0].driver_id,
            req.body
        );

        res.json({
            success: true,
            message: "Vehicle updated successfully"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};


// ======================================================
// DELETE VEHICLE
// ======================================================

exports.remove = async (req, res) => {

    try {

        const [rows] = await db.execute(
            `
            SELECT driver_id
            FROM drivers
            WHERE user_id=?
            `,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Driver not found"
            });
        }

        await service.remove(
            req.params.id,
            rows[0].driver_id
        );

        res.json({
            success: true,
            message: "Vehicle deleted successfully"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};
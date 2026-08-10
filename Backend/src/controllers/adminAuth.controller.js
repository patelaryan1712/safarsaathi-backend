const service = require("../services/adminAuth.service");


// Register Admin
exports.register = async (req, res) => {

    try {
        const adminSecret = process.env.ADMIN_REGISTER_SECRET || "safarsaathi_admin_secret";
        if (req.body.admin_secret !== adminSecret) {
            return res.status(403).json({
                success: false,
                message: "Forbidden: Invalid admin registration secret"
            });
        }

        const id = await service.register(req.body);

        res.status(201).json({
            success: true,
            message: "Admin created successfully",
            adminId: id
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};



// Login Admin
exports.login = async (req, res) => {

    try {

        const data = await service.login(req.body);

        res.json({
            success: true,
            ...data
        });

    } catch (err) {

        res.status(401).json({
            success: false,
            message: err.message
        });

    }

};
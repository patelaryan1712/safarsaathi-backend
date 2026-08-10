const bcrypt = require("bcrypt");

const service = require("../services/user.service");

const { generateToken } = require("../utils/jwt");


// REGISTER
exports.register = async (req, res) => {
    try {

        const exists = await service.findByEmail(req.body.email);

        if (exists) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(
            req.body.password,
            10
        );

        const userId = await service.createUser({
            name: req.body.name,
            phone: req.body.phone,
            email: req.body.email,
            password: hashedPassword,
            role: "RIDER" // Enforce RIDER role, prevent self-registering as ADMIN
        });

        res.status(201).json({
            message: "User Created Successfully",
            userId
        });

    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};



// LOGIN
exports.loginUser = async (req, res) => {
    try {

        const user = await service.findByEmail(req.body.email);

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        const match = await bcrypt.compare(
            req.body.password,
            user.password
        );

        if (!match) {
            return res.status(401).json({
                message: "Invalid password"
            });
        }

        const token = generateToken({
            id: user.user_id,
            role: user.role
        });

        // Remove password before sending response
        delete user.password;

        res.json({
            message: "Login successful",
            token,
            user
        });

    } catch (err) {

        console.log(err);

        res.status(500).json({
            message: err.message
        });

    }
};

// GET PROFILE
exports.getProfile = async (req, res) => {
    try {

        const user = await service.getUserById(
            req.user.id
        );


        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }


        res.json({
            success: true,
            user
        });


    } catch (err) {

        res.status(500).json({
            message: err.message
        });

    }
};



// UPDATE PROFILE
exports.update = async (req, res) => {
    try {

        await service.updateProfile(
            req.user.id,
            req.body
        );


        res.json({
            message: "Profile updated"
        });


    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};



// CHANGE PASSWORD
exports.changePassword = async (req, res) => {

    try {

        const user = await service.getUserByIdWithPassword(
            req.user.id
        );
  

        const match = await bcrypt.compare(
            req.body.oldPassword,
            user.password
        );


        if (!match) {
            return res.status(401).json({
                message: "Old password incorrect"
            });
        }


        const newPassword = await bcrypt.hash(
            req.body.newPassword,
            10
        );


        await service.changePassword(
            req.user.id,
            newPassword
        );


        res.json({
            message: "Password changed"
        });


    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};



// LOGOUT
exports.logout = async (req, res) => {
    // Note: Since JWT is stateless, the frontend must discard the token.
    // In a production app, we would add the token to a blacklist database table here.
    res.json({
        success: true,
        message: "Logout successful. Please clear your local token."
    });
};



// DELETE USER
exports.remove = async (req, res) => {
    try {

        await service.deleteUser(
            req.user.id
        );


        res.json({
            message: "User deleted"
        });


    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};



// UPLOAD PROFILE IMAGE
exports.uploadProfileImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No image file provided" });
        }

        await service.updateProfileImage(
            req.user.id,
            req.file.path
        );


        res.json({
            message: "Profile image uploaded",
            image: req.file.path
        });


    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};



// EDIT PROFILE IMAGE
exports.editProfileImage = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No image file provided" });
        }

        await service.updateProfileImage(
            req.user.id,
            req.file.path
        );


        res.json({
            message: "Profile image updated"
        });


    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};



// REMOVE PROFILE IMAGE
exports.removeProfileImage = async (req, res) => {
    try {

        await service.removeProfileImage(
            req.user.id
        );


        res.json({
            message: "Profile image removed"
        });


    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};



// ADMIN GET ALL USERS
exports.getAllUsers = async (req, res) => {
    try {

        const users = await service.getAllUsers();

        res.json({
            success: true,
            users
        });


    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};



// ADMIN GET USER BY ID
exports.getUserById = async (req, res) => {
    try {

        const user = await service.getUserById(
            req.params.id
        );


        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }


        res.json({
            success: true,
            user
        });


    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};



// ADMIN UPDATE STATUS
exports.updateStatus = async (req, res) => {
    try {

        await service.updateStatus(
            req.params.id,
            req.body.is_active
        );


        res.json({
            message: "User status updated"
        });


    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};



// ADMIN CHANGE ROLE
exports.changeRole = async (req, res) => {
    try {

        await service.changeRole(
            req.params.id,
            req.body.role
        );


        res.json({
            message: "User role changed"
        });


    } catch (err) {
        res.status(500).json({
            message: err.message
        });
    }
};
// In-memory store for OTPs (For production, use a database or Redis)
const otpStore = new Map();

// FORGOT PASSWORD
exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await service.findByEmail(email);

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Generate 4-digit OTP
        const otp = Math.floor(1000 + Math.random() * 9000).toString();
        
        // Save to in-memory store with expiry (e.g., 10 minutes)
        otpStore.set(email, {
            otp,
            expiresAt: Date.now() + 10 * 60 * 1000
        });

        // Simulate sending email
        console.log(`\n\n=== PASSWORD RESET ===\nEmail: ${email}\nOTP: ${otp}\n======================\n\n`);

        res.json({
            success: true,
            message: "Password reset OTP has been sent to your email (check server console)."
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        
        if (!email || !otp || !newPassword) {
            return res.status(400).json({ message: "Email, OTP, and newPassword are required." });
        }

        const storedOtpData = otpStore.get(email);
        
        if (!storedOtpData) {
            return res.status(400).json({ message: "No OTP request found for this email." });
        }
        
        if (Date.now() > storedOtpData.expiresAt) {
            otpStore.delete(email);
            return res.status(400).json({ message: "OTP has expired." });
        }
        
        if (storedOtpData.otp !== otp.toString()) {
            return res.status(401).json({ message: "Invalid OTP." });
        }

        const user = await service.findByEmail(email);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Hash new password and update
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        
        // Use an internal function to change password (might need to add to service if it requires user_id instead of req.user.id)
        // service.changePassword uses user_id, which we have.
        await service.changePassword(user.user_id, hashedPassword);
        
        // Clear OTP
        otpStore.delete(email);

        res.json({
            success: true,
            message: "Password has been reset successfully."
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// ======================================================
// SUBMIT RATING
// ======================================================
exports.submitRating = async (req, res) => {
    try {
        const { trip_id, ratee_id, rating_value, comment } = req.body;
        const rater_id = req.user.id;

        console.log("[submitRating] Body:", req.body);
        console.log("[submitRating] rater_id from token:", rater_id);

        if (!trip_id || !ratee_id || !rating_value) {
            return res.status(400).json({ message: "trip_id, ratee_id, and rating_value are required" });
        }

        const ratingId = await service.submitRating({
            trip_id,
            rater_id,
            ratee_id,
            rating_value,
            comment: comment || null
        });

        res.json({
            success: true,
            message: "Rating submitted successfully",
            rating_id: ratingId
        });
    } catch (err) {
        console.error("[submitRating] ERROR:", err.message, err.stack);
        res.status(500).json({ message: err.message });
    }
};
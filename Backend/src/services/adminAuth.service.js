const db = require("../config/database");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");


// ==========================
// REGISTER ADMIN
// ==========================

exports.register = async (data) => {

    // Check existing email
    const [existing] = await db.execute(
        `
        SELECT user_id
        FROM users
        WHERE email = ?
        `,
        [
            data.email
        ]
    );


    if (existing.length > 0) {
        throw new Error("Email already exists");
    }


    const hashedPassword = await bcrypt.hash(
        data.password,
        10
    );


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
        VALUES
        (?, ?, ?, ?, 'ADMIN')
        `,
        [
            data.name,
            data.phone,
            data.email,
            hashedPassword
        ]
    );


    return result.insertId;

};



// ==========================
// ADMIN LOGIN
// ==========================

exports.login = async (data) => {


    const [rows] = await db.execute(
        `
        SELECT
            user_id,
            name,
            email,
            password,
            role
        FROM users
        WHERE email=?
        AND role='ADMIN'
        `,
        [
            data.email
        ]
    );


    if (rows.length === 0) {

        throw new Error(
            "Admin not found"
        );

    }


    const admin = rows[0];


    const isMatch = await bcrypt.compare(
        data.password,
        admin.password
    );


    if (!isMatch) {

        throw new Error(
            "Invalid password"
        );

    }



    const token = jwt.sign(
        {
            id: admin.user_id,
            role: admin.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );


    return {

        token,

        admin: {

            id: admin.user_id,

            name: admin.name,

            email: admin.email,

            role: admin.role

        }

    };

};
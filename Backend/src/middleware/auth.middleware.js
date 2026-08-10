const jwt = require("jsonwebtoken");


exports.authMiddleware = (req, res, next) => {

    try {

        const authHeader = req.headers.authorization;


        if (!authHeader) {

            return res.status(401).json({
                message: "No token provided"
            });

        }


        const token = authHeader.split(" ")[1];


        if (!token) {

            return res.status(401).json({
                message:"Invalid token format"
            });

        }



        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

      


        req.user = {

            id: decoded.id,

            role: decoded.role

        };


        next();   // IMPORTANT

    }


    catch(err){

        console.log(err);


        return res.status(401).json({

            message:"Invalid token"

        });

    }

};
exports.authorizeAdmin = (req, res, next) => {

    if (!req.user) {
        return res.status(401).json({
            message: "Unauthorized"
        });
    }


    if (req.user.role !== "ADMIN") {
        return res.status(403).json({
            message: "Admin access required"
        });
    }


    next();
};
// ======================================================
// DRIVER AUTHORIZATION
// ======================================================

exports.authorizeDriver = (req, res, next) => {


    if (!req.user) {

        return res.status(401).json({
            message: "Unauthorized"
        });

    }


    if (req.user.role !== "DRIVER") {

        return res.status(403).json({
            message: "Driver access required"
        });

    }


    next();

};
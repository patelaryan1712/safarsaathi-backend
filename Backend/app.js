const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();

app.use(cors());
// Allow images to load from any origin — disable CSP for now
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json());

// ── Serve uploaded files (profile images, documents) as static ──
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 300, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again after 15 minutes"
});
app.use(apiLimiter);

const userRoutes = require("./src/routes/user.routes");
const adminRoutes = require("./src/routes/admin.routes");
const driverRoutes = require("./src/routes/driver.routes");
const vehicleRoutes = require("./src/routes/vehicle.routes");
const driverLocationRoutes = require("./src/routes/driverLocation.routes");
const rideRoutes = require("./src/routes/ride.routes");
const adminAuthRoutes = require("./src/routes/adminAuth.routes");
const adminRideRoutes = require("./src/routes/adminRide.routes");
const paymentRoutes = require("./src/routes/payment.routes");
const ratingRoutes = require("./src/routes/rating.routes");
const notificationRoutes = require("./src/routes/notification.routes");
const rideMatchRoutes = require("./src/routes/rideMatch.routes");
const sharedRideRoutes = require("./src/routes/sharedRide.routes");
const shareGroupRoutes = require("./src/routes/shareGroup.routes");

// user APIs
app.use("/users", userRoutes);


// Admin public APIs (NO TOKEN)
app.use("/admin/auth", adminAuthRoutes);


// Admin protected APIs (TOKEN REQUIRED)
app.use("/admin", adminRoutes);

// driver APIs
app.use("/drivers", driverRoutes);

// vehicles APIs
app.use("/vehicles", vehicleRoutes);

// driver-location APIs
app.use("/driver-location", driverLocationRoutes);

// ride APIs
app.use("/rides", rideRoutes);

// adminRide APIs
app.use("/admin/rides", adminRideRoutes);

// payment APIs
app.use("/payments", paymentRoutes);

// ratings APIs
app.use("/ratings", ratingRoutes);

// notification APIs
app.use("/notifications", notificationRoutes);

// ride-match APIs
app.use("/ride-match", rideMatchRoutes);

// shared-rides APIs
app.use("/shared-rides", sharedRideRoutes);

// shared-group APIs
app.use("/share-groups", shareGroupRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "SafarSaathi Backend Running",
  });
});

app.use((err, req, res, next) => {

  console.log("GLOBAL ERROR =================");
  console.log(err.stack);

  res.status(500).json({
    success: false,
    message: err.message
  });

});

module.exports = app;

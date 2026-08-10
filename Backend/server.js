require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");

const app = require("./app");

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST", "PATCH"],
  },
});

global.io = io;

io.on("connection", (socket) => {
  console.log("✅ Socket Connected:", socket.id);

  // -----------------------------
  // Driver joins his room
  // -----------------------------
  socket.on("joinDriver", (driverId) => {
    const room = `driver_${driverId}`;
    socket.join(room);

    console.log(`🚗 Driver ${driverId} joined ${room}`);
  });

  // -----------------------------
  // User (Rider) joins his room for notifications
  // -----------------------------
  socket.on("joinUser", (userId) => {
    const room = `user_${userId}`;
    socket.join(room);
    console.log(`👤 User ${userId} joined ${room}`);
  });

  // -----------------------------
  // Rider joins ride room
  // -----------------------------
  socket.on("joinRide", ({ rideId }) => {
    const room = `ride_${rideId}`;
    socket.join(room);

    console.log(`🚕 Rider joined ${room}`);
  });

  // -----------------------------
  // Driver accepts ride
  // -----------------------------
  socket.on("acceptRide", (data) => {
    const {
      rideId,
      latitude,
      longitude,
      driverName,
      phone,
      vehicleNumber,
    } = data;

    io.to(`ride_${rideId}`).emit("tripAccepted", {
      driver: {
        latitude,
        longitude,
        name: driverName,
        phone,
        vehicleNumber,
      },
    });

    console.log(`✅ tripAccepted sent for ride ${rideId}`);
  });

  // -----------------------------
  // Driver location updates
  // -----------------------------
  socket.on("driverLocation", (data) => {
    io.to(`ride_${data.rideId}`).emit("driverLocation", data);
  });

  // -----------------------------
  // Trip Started
  // -----------------------------
  socket.on("tripStarted", ({ rideId }) => {
    io.to(`ride_${rideId}`).emit("tripStarted");
  });

  // -----------------------------
  // Trip Completed
  // -----------------------------
  socket.on("tripCompleted", ({ rideId }) => {
    io.to(`ride_${rideId}`).emit("tripCompleted");
  });

  // -----------------------------
  // Test Ride
  // -----------------------------
  socket.on("sendTestRide", (driverId) => {
    io.to(`driver_${driverId}`).emit("newRideRequest", {
      ride_id: 101,
      pickup: "City Mall",
      drop: "Railway Station",
      distance: "6.4 km",
      fare: 200,
    });
  });

  socket.on("disconnect", (reason) => {
    console.log(`❌ Socket Disconnected: ${socket.id}`);
    console.log("Reason:", reason);
  });
});

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
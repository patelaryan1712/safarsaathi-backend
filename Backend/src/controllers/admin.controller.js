const service = require("../services/admin.service");


// ==========================
// ADMIN DASHBOARD
// ==========================

exports.dashboard = async (req, res) => {

    try {

        const data = await service.dashboard();

        res.json({
            success: true,
            dashboard: data
        });


    } catch (error) {

        console.error("Dashboard Error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to fetch dashboard data"
        });

    }

};

exports.getAnalytics = async (req, res) => {
    try {
        const data = await service.getAnalytics();
        res.json({
            success: true,
            data
        });
    } catch (error) {
        console.error("Analytics Error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to fetch analytics data"
        });
    }
};



// ==========================
// GET ALL RIDES
// ==========================

exports.getAllRides = async (req, res) => {

    try {

        const rides = await service.getAllRides();


        res.json({
            success: true,
            rides
        });


    } catch (error) {

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};



// ==========================
// GET SINGLE RIDE
// ==========================

exports.getRideById = async (req,res)=>{

    try {


        const ride = await service.getRideById(
            req.params.id
        );


        if(!ride){

            return res.status(404).json({
                success:false,
                message:"Ride not found"
            });

        }


        res.json({
            success:true,
            ride
        });


    } catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};



// ==========================
// CANCEL RIDE
// ==========================

exports.cancelRide = async(req,res)=>{

    try{


        await service.cancelRide(
            req.params.id
        );


        res.json({

            success:true,

            message:"Ride cancelled successfully"

        });



    }catch(error){


        res.status(500).json({

            success:false,

            message:error.message

        });


    }

};



// ==========================
// RIDES
// ==========================


// Get All Rides

exports.getAllRides = async(req,res)=>{

    try{

        const rides = await service.getAllRides();


        res.json({
            success:true,
            rides
        });


    }catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};




// ==========================
// USERS
// ==========================


// Get All Users

exports.getAllUsers = async(req,res)=>{

    try{


        const users = await service.getAllUsers();


        res.json({

            success:true,

            users

        });


    }catch(error){

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};



// Get User By ID

exports.getUserById = async(req,res)=>{


    try{


        const user = await service.getUserById(
            req.params.id
        );


        if(!user){

            return res.status(404).json({

                success:false,

                message:"User not found"

            });

        }


        res.json({

            success:true,

            user

        });


    }catch(error){

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};



// Update User Status

exports.updateStatus = async(req,res)=>{


    try{


        await service.updateUserStatus(

            req.params.id,

            req.body.status

        );


        res.json({

            success:true,

            message:"User status updated successfully"

        });


    }catch(error){

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};



// Change User Role

exports.changeRole = async(req,res)=>{


    try{


        await service.changeUserRole(

            req.params.id,

            req.body.role

        );


        res.json({

            success:true,

            message:"User role updated successfully"

        });


    }catch(error){

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};



// Delete User

exports.deleteUser = async(req,res)=>{


    try{


        await service.deleteUser(
            req.params.id
        );


        res.json({

            success:true,

            message:"User deleted successfully"

        });


    }catch(error){

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};



// ==========================
// DRIVERS
// ==========================


// Get All Drivers

exports.getAllDrivers = async(req,res)=>{


    try{


        const drivers = await service.getAllDrivers();


        res.json({

            success:true,

            drivers

        });


    }catch(error){

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};



// Verify Driver

exports.verifyDriver = async(req,res)=>{


    try{


        await service.verifyDriver(
            req.params.id
        );


        res.json({

            success:true,

            message:"Driver verified successfully"

        });


    }catch(error){

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};



// ==========================
// PAYMENTS
// ==========================


exports.getAllPayments = async(req,res)=>{


    try{


        const payments = await service.getAllPayments();


        res.json({

            success:true,

            payments

        });


    }catch(error){

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};



exports.getPaymentById = async(req,res)=>{


    try{


        const payment = await service.getPaymentById(
            req.params.id
        );


        res.json({

            success:true,

            payment

        });


    }catch(error){

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};



// ==========================
// RATINGS
// ==========================


exports.getAllRatings = async(req,res)=>{


    try{


        const ratings = await service.getAllRatings();


        res.json({

            success:true,

            ratings

        });


    }catch(error){

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};



// ==========================
// SYSTEM STATS
// ==========================

exports.systemStats = async(req,res)=>{


    try{


        const stats = await service.systemStats();


        res.json({

            success:true,

            stats

        });


    }catch(error){

        res.status(500).json({

            success:false,

            message:error.message

        });

    }

};

exports.getPendingDrivers = async (req, res) => {

    try {

        const drivers = await service.getPendingDrivers();

        res.json({
            success: true,
            count: drivers.length,
            drivers
        });


    } catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }
};

exports.rejectDriver = async (req, res) => {

    try {

        const driverId = req.params.id;
        const { remark } = req.body;


        await service.rejectDriver(driverId, remark);


        res.json({
            success:true,
            message:"Driver rejected successfully"
        });


    } catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }
};

exports.getDriverDocuments = async (req, res) => {

    try {

        const driverId = req.params.id;

        const documents = await service.getDriverDocuments(driverId);


        res.json({
            success:true,
            documents
        });


    } catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }
};

// Suspend Driver
exports.suspendDriver = async (req, res) => {

    try {

        const driverId = req.params.id;


        const result = await service.suspendDriver(driverId);


        res.json({
            success: true,
            message: "Driver suspended successfully",
            data: result
        });


    } catch (error) {

        console.log(error);

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// Delete Driver

exports.deleteDriver = async (req, res) => {

    try {

        const driverId = req.params.id;


        const result = await service.deleteDriver(driverId);


        res.json({
            success:true,
            message:"Driver deleted successfully",
            data:result
        });


    } catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};

// Get Driver By ID

exports.getDriverById = async (req, res) => {

    try {

        const driverId = req.params.id;

        const driver = await service.getDriverById(driverId);


        if(!driver){
            return res.status(404).json({
                success:false,
                message:"Driver not found"
            });
        }


        res.json({
            success:true,
            driver
        });


    } catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};


// Activate Driver

exports.activateDriver = async (req, res) => {

    try {

        const driverId = req.params.id;


        const result = await service.activateDriver(driverId);


        res.json({
            success:true,
            message:"Driver activated successfully",
            data:result
        });


    } catch(error){

        res.status(500).json({
            success:false,
            message:error.message
        });

    }

};

// ==========================
// FORCE DRIVER OFFLINE
// ==========================

exports.forceDriverOffline = async (req, res) => {

    try {

        const driverId = req.params.id;

        const result = await service.forceDriverOffline(driverId);

        res.json({
            success: true,
            message: "Driver forced offline successfully",
            data: result
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// Get Driver Location

exports.getDriverLocation = async (req, res) => {

    try {

        const driverId = req.params.id;

        const driver = await service.getDriverLocation(driverId);

        if (!driver) {
            return res.status(404).json({
                success: false,
                message: "Driver not found"
            });
        }

        res.json({
            success: true,
            driver
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// ==========================
// GET DRIVER RIDE HISTORY
// ==========================

exports.getDriverRides = async (req, res) => {

    try {

        const driverId = req.params.id;

        const rides = await service.getDriverRides(driverId);

        res.json({
            success: true,
            total: rides.length,
            rides
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};
// ==========================
// GET DRIVER EARNINGS
// ==========================

exports.getDriverEarnings = async (req, res) => {

    try {

        const earnings = await service.getDriverEarnings(req.params.id);

        res.json({
            success: true,
            earnings
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// ==========================
// APPROVE DRIVER DOCUMENTS
// ==========================

exports.approveDriverDocuments = async (req, res) => {

    try {

        const driverId = req.params.id;

        const result = await service.approveDriverDocuments(driverId);

        res.json({
            success: true,
            message: "Driver documents approved successfully",
            data: result
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }

};

// ==========================
// REJECT DRIVER DOCUMENTS
// ==========================

exports.rejectDriverDocuments = async (req, res) => {

    try {

        const driverId = req.params.id;
        const { remark } = req.body;

        const result = await service.rejectDriverDocuments(driverId, remark);

        res.json({
            success: true,
            message: "Driver documents rejected successfully",
            data: result
        });

    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==========================
// VEHICLES (Admin)
// ==========================

exports.getAllVehicles = async (req, res) => {
    try {
        const data = await service.getAllVehicles();
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.updateVehicleStatus = async (req, res) => {
    try {
        const data = await service.updateVehicleStatus(req.params.id, req.body.is_active);
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

// ==========================
// NOTIFICATIONS (Admin)
// ==========================

exports.getAllNotifications = async (req, res) => {
    try {
        const data = await service.getAllNotifications();
        res.json({ success: true, notifications: data });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.getUnreadNotifications = async (req, res) => {
    try {
        const data = await service.getUnreadNotifications();
        res.json({ success: true, notifications: data });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.markNotificationRead = async (req, res) => {
    try {
        const data = await service.markNotificationRead(req.params.id);
        res.json({ success: true, message: "Marked read" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.markAllNotificationsRead = async (req, res) => {
    try {
        const data = await service.markAllNotificationsRead();
        res.json({ success: true, message: "All marked read" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

exports.deleteNotification = async (req, res) => {
    try {
        const data = await service.deleteNotification(req.params.id);
        res.json({ success: true, message: "Deleted" });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

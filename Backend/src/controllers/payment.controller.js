const service = require("../services/payment.service");


// CREATE PAYMENT

exports.create = async (req, res) => {

    try {

        const id = await service.create({
            ...req.body,
            rider_id: req.user.id
        });


        res.status(201).json({
            success:true,
            message:"Payment created successfully",
            paymentId:id
        });


    } catch(err) {

        res.status(500).json({
            success:false,
            message:err.message
        });

    }
};



// GET PAYMENT

exports.get = async (req, res) => {

    try {

        const payment = await service.findByRide(
            req.params.tripPassengerId
        );


        if(!payment){

            return res.status(404).json({
                success:false,
                message:"Payment not found"
            });

        }


        res.json({
            success:true,
            payment
        });


    } catch(err){

        res.status(500).json({
            success:false,
            message:err.message
        });

    }
};



// PAY PAYMENT

exports.pay = async (req,res)=>{

    try{

        const payment = await service.findByIdWithRider(req.params.id);
        if (!payment) {
            return res.status(404).json({ success: false, message: "Payment not found" });
        }
        if (payment.rider_id !== req.user.id) {
            return res.status(403).json({ success: false, message: "Forbidden: You don't own this payment" });
        }

        await service.pay(
            req.params.id,
            req.body.txn_reference
        );

        res.json({
            success:true,
            message:"Payment successful"
        });


    }catch(err){

        res.status(500).json({
            success:false,
            message:err.message
        });

    }
};



// REFUND PAYMENT

exports.refund = async(req,res)=>{

    try{

        const payment = await service.findByIdWithRider(req.params.id);
        if (!payment) {
            return res.status(404).json({ success: false, message: "Payment not found" });
        }
        if (payment.rider_id !== req.user.id) {
            return res.status(403).json({ success: false, message: "Forbidden: You don't own this payment" });
        }

        await service.refund(
            req.params.id
        );

        res.json({
            success:true,
            message:"Refund successful"
        });


    }catch(err){

        res.status(500).json({
            success:false,
            message:err.message
        });

    }
};

// PAYMENT HISTORY

exports.history = async (req, res) => {

    try {

        console.log("Decoded User:", req.user);

        const userId = req.user.id;

        console.log("Searching payments for rider:", userId);

        const payments = await service.getHistory(userId);

        res.status(200).json({
            success: true,
            payments
        });


    } catch (error) {

        res.status(500).json({
            success: false,
            message: error.message
        });

    }
};
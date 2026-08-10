const service = require("../services/rating.service");


// CREATE RATING

exports.create = async (req, res) => {

    try {

        const id = await service.createRating({
            ...req.body,
            rater_id: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Rating submitted successfully",
            ratingId: id
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};


// GET DRIVER RATINGS

exports.getDriver = async (req, res) => {

    try {

        const ratings = await service.getDriverRatings(
            req.params.driverId
        );

        res.status(200).json({
            success: true,
            ratings
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};


// GET RATING BY TRIP

exports.getRide = async (req, res) => {

    try {

        const rating = await service.getRideRating(
            req.params.tripId
        );

        if (!rating) {
            return res.status(404).json({
                success: false,
                message: "Rating not found"
            });
        }

        res.status(200).json({
            success: true,
            rating
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};


// GET MY GIVEN RATINGS

exports.getMine = async (req, res) => {

    try {

        const ratings = await service.getMyRatings(
            req.user.id
        );

        res.status(200).json({
            success: true,
            ratings
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};

exports.getRide = async (req, res) => {

    try {

        const rating = await service.getRideRating(
            req.params.tripId
        );

        if (!rating) {
            return res.status(404).json({
                success: false,
                message: "Rating not found"
            });
        }

        res.json({
            success: true,
            rating
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};
exports.getAverage = async (req, res) => {

    try {

        const average = await service.getDriverAverage(
            req.params.driverId
        );

        res.json({
            success: true,
            average
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};

exports.update = async (req, res) => {

    try {

        const updated = await service.updateRating(
            req.params.id,
            req.user.id,
            req.body
        );

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Rating not found"
            });
        }

        res.json({
            success: true,
            message: "Rating updated successfully"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};

exports.remove = async (req, res) => {

    try {

        const deleted = await service.deleteRating(
            req.params.id,
            req.user.id
        );

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Rating not found"
            });
        }

        res.json({
            success: true,
            message: "Rating deleted successfully"
        });

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

};
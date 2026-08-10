exports.validate = (schema, source = "body") => {

    return (req, res, next) => {

        if (!schema) {

            return res.status(500).json({
                message: "Validation schema missing"
            });

        }


        let data;


        if (source === "params") {

            data = req.params;

        } 
        else if (source === "query") {

            data = req.query;

        } 
        else {

            data = req.body;

        }



        const { error } = schema.validate(data);



        if (error) {

            console.log(
                "❌ VALIDATION ERROR:",
                error.details[0].message
            );


            return res.status(400).json({
                message: error.details[0].message
            });

        }



        next();

    };

};
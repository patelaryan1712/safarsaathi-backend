  const db = require("../config/database");


  // ======================================================
  // FIND USER BY EMAIL
  // ======================================================

  exports.findByEmail = async (email) => {

      const [rows] = await db.execute(
          `
          SELECT *
          FROM users
          WHERE email=?
          `,
          [email]
      );

      return rows[0];

  };



  // ======================================================
  // CREATE USER
  // ======================================================

  exports.createUser = async(data)=>{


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

          VALUES (?,?,?,?,?)

          `,

          [
              data.name,
              data.phone,
              data.email,
              data.password,
              data.role
          ]

      );


      return result.insertId;

  };



  // ======================================================
  // GET USER BY ID
  // ======================================================

  exports.getUserById = async(userId)=>{


    const [rows] = await db.execute(
        `
        SELECT
        user_id,
        name,
        phone,
        email,
        profile_image,
        gender,
        dob,
        home_lat,
        home_lng,
        rating_avg,
        role,
        status,
        created_at,
        updated_at
        FROM users
        WHERE user_id=?
        `,
        [userId]
    );

    return rows[0];
};

exports.getUserByIdWithPassword = async(userId)=>{
    const [rows] = await db.execute(
        `
        SELECT *
        FROM users
        WHERE user_id=?
        `,
        [userId]
    );
    return rows[0];
};


  // ======================================================
  // UPDATE PROFILE
  // ======================================================



// ======================================================
// UPDATE PROFILE
// ======================================================

exports.updateProfile = async(userId, data)=>{

    let query = "UPDATE users SET ";
    let values = [];

    if(data.name){
        query += "name=?, ";
        values.push(data.name);
    }


    if(data.phone){
        query += "phone=?, ";
        values.push(data.phone);
    }


    if(data.email){
        query += "email=?, ";
        values.push(data.email);
    }


    if(data.gender){
        let userGender = "OTHER";
        const g = data.gender.toUpperCase();
        if (g === "MALE" || g === "M") userGender = "M";
        else if (g === "FEMALE" || g === "F") userGender = "F";

        query += "gender=?, ";
        values.push(userGender);
    }


    if(data.dob){
        query += "dob=?, ";
        values.push(data.dob);
    }


    if(data.profile_image){
        query += "profile_image=?, ";
        values.push(data.profile_image);
    }


    if(data.home_lat){
        query += "home_lat=?, ";
        values.push(data.home_lat);
    }


    if(data.home_lng){
        query += "home_lng=?, ";
        values.push(data.home_lng);
    }


    if(values.length === 0) {
        throw new Error("No fields provided for update");
    }

    // remove last comma and space
    query = query.slice(0, -2);

    query += " WHERE user_id=?";
    values.push(userId);


    await db.execute(
        query,
        values
    );

};




  // ======================================================
  // CHANGE PASSWORD
  // ======================================================

  exports.changePassword = async(userId,password)=>{


      await db.execute(

          `
          UPDATE users

          SET password=?

          WHERE user_id=?

          `,

          [
              password,
              userId
          ]

      );

  };



  // ======================================================
  // DELETE USER
  // ======================================================

  exports.deleteUser = async(userId)=>{


      await db.execute(

          `
          DELETE FROM users

          WHERE user_id=?

          `,

          [userId]

      );

  };



  // ======================================================
  // UPDATE PROFILE IMAGE
  // ======================================================

  exports.updateProfileImage = async(userId,image)=>{


      await db.execute(

          `
          UPDATE users

          SET profile_image=?

          WHERE user_id=?

          `,

          [
              image,
              userId
          ]

      );

  };



  // ======================================================
  // REMOVE PROFILE IMAGE
  // ======================================================

  exports.removeProfileImage = async(userId)=>{


      await db.execute(

          `
          UPDATE users

          SET profile_image=NULL

          WHERE user_id=?

          `,

          [userId]

      );

  };



  // ======================================================
  // ADMIN GET ALL USERS
  // ======================================================

  exports.getAllUsers = async()=>{


      const [rows]=await db.execute(

          `
          SELECT
          user_id,
          name,
          phone,
          email,
          role,
          status,
          created_at
          FROM users
          `

      );


      return rows;

  };



  // ======================================================
  // ADMIN UPDATE STATUS
  // ======================================================

  exports.updateStatus = async(userId,status)=>{


      await db.execute(

          `
          UPDATE users
          SET status=?
          WHERE user_id=?
          `,

          [
              status,
              userId
          ]

      );

  };



  // ======================================================
  // ADMIN CHANGE ROLE
  // ======================================================

  exports.changeRole = async(userId,role)=>{


      await db.execute(

          `
          UPDATE users

          SET role=?

          WHERE user_id=?

          `,

          [
              role,
              userId
          ]

      );

  };

// ======================================================
// SUBMIT RATING
// ======================================================

exports.submitRating = async (ratingData) => {
    let { trip_id, rater_id, ratee_id, rating_value, comment } = ratingData;

    // Resolve the real trip_id because frontend might pass request_id masquerading as trip_id
    const [trips] = await db.execute(
        `SELECT trip_id FROM trips WHERE trip_id = ? OR request_id = ? LIMIT 1`,
        [trip_id, trip_id]
    );

    if (trips.length > 0) {
        trip_id = trips[0].trip_id;
    } else {
        throw new Error("Invalid trip identifier provided for rating");
    }

    console.log("[submitRating] Inserting:", { trip_id, rater_id, ratee_id, rating_value, comment });
    
    // INSERT IGNORE handles duplicate (trip_id, rater_id, ratee_id) gracefully
    const [result] = await db.execute(
        `
        INSERT IGNORE INTO ratings (trip_id, rater_id, ratee_id, rating_value, comment)
        VALUES (?, ?, ?, ?, ?)
        `,
        [trip_id, rater_id, ratee_id, rating_value, comment]
    );

    console.log("[submitRating] Result:", result);
    return result.insertId || 0;
};
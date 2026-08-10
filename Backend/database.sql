CREATE DATABASE IF NOT EXISTS safarsaathi;
USE safarsaathi;

-- =========================================================
-- USERS & AUTH
-- =========================================================

CREATE TABLE users (
    user_id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    phone          VARCHAR(15) NOT NULL UNIQUE,
    email          VARCHAR(150) UNIQUE,
    password       VARCHAR(255) NOT NULL,
    profile_image  VARCHAR(255),
    gender         ENUM('M','F','OTHER'),
    home_lat       DECIMAL(10,7),
    home_lng       DECIMAL(10,7),
    rating_avg     DECIMAL(3,2) NOT NULL DEFAULT 5.00,
    role           ENUM('RIDER','DRIVER','ADMIN') NOT NULL DEFAULT 'RIDER',
    status         ENUM('ACTIVE','SUSPENDED','DELETED') NOT NULL DEFAULT 'ACTIVE',
    created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
                   ON UPDATE CURRENT_TIMESTAMP
);

ALTER TABLE users
ADD COLUMN dob DATE;


-- =========================================================
-- DRIVER PROFILES & VERIFICATION
-- =========================================================

CREATE TABLE drivers (
    driver_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL UNIQUE,

    date_of_birth DATE,
    gender ENUM('MALE', 'FEMALE', 'OTHER'),

    license_number VARCHAR(50) NOT NULL UNIQUE,
    license_expiry DATE,
    driving_experience_years TINYINT UNSIGNED NOT NULL DEFAULT 0,

    aadhaar_number VARCHAR(20),
    aadhaar_image VARCHAR(255),
    license_front_image VARCHAR(255),
    license_back_image VARCHAR(255),
    selfie_image VARCHAR(255),
    profile_image VARCHAR(255),

    is_verified TINYINT(1) NOT NULL DEFAULT 0,

    account_status ENUM(
        'PENDING',
        'UNDER_REVIEW',
        'APPROVED',
        'REJECTED',
        'SUSPENDED',
        'BLOCKED'
    ) NOT NULL DEFAULT 'PENDING',

    verification_remark TEXT,
    verified_at DATETIME,

    availability_status ENUM(
        'ONLINE',
        'OFFLINE',
        'ON_RIDE'
    ) NOT NULL DEFAULT 'OFFLINE',

    is_active TINYINT(1) NOT NULL DEFAULT 1,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_driver_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);

******************************************
ALTER TABLE drivers
ADD COLUMN current_lat DECIMAL(10,7) NULL,
ADD COLUMN current_lng DECIMAL(10,7) NULL,
ADD COLUMN last_location_update DATETIME NULL; ***<-- ADD this ***
*******************************************
-- =========================================================
-- VEHICLES
-- =========================================================

CREATE TABLE vehicles (
    vehicle_id       BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    driver_id        INT UNSIGNED NOT NULL,

    reg_number       VARCHAR(20) NOT NULL UNIQUE,
    make             VARCHAR(50),
    model            VARCHAR(50),

    vehicle_type     VARCHAR(50) NOT NULL,

    total_seats      TINYINT UNSIGNED NOT NULL,

    rc_verified_status
        ENUM(
            'PENDING',
            'VERIFIED',
            'REJECTED'
        ) NOT NULL DEFAULT 'PENDING',

    is_active        BOOLEAN NOT NULL DEFAULT TRUE,

    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_vehicle_driver
        FOREIGN KEY (driver_id)
        REFERENCES drivers(driver_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    INDEX idx_driver_active (driver_id, is_active)
);


-- =========================================================
-- RIDE REQUESTS
-- =========================================================

ALTER TABLE ride_requests
ADD COLUMN cancelled_by ENUM('RIDER','DRIVER','ADMIN') NULL,
ADD COLUMN cancellation_reason VARCHAR(255) NULL,
ADD COLUMN cancelled_at DATETIME NULL;


CREATE TABLE ride_requests (
    request_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    rider_id INT UNSIGNED NOT NULL,

    ride_mode ENUM(
        'PRIVATE',
        'SHARED'
    ) NOT NULL,

    pickup_lat DECIMAL(10,7) NOT NULL,
    pickup_lng DECIMAL(10,7) NOT NULL,

    drop_lat DECIMAL(10,7) NOT NULL,
    drop_lng DECIMAL(10,7) NOT NULL,

    pickup_address VARCHAR(255),
    drop_address VARCHAR(255),

    requested_seats TINYINT UNSIGNED NOT NULL DEFAULT 1,

    earliest_pickup_at TIMESTAMP NOT NULL,
    latest_pickup_at TIMESTAMP NOT NULL,

    max_detour_minutes SMALLINT UNSIGNED DEFAULT 10,

    status ENUM(
        'PENDING',
        'MATCHING',
        'MATCHED',
        'ASSIGNED',
        'CANCELLED',
        'EXPIRED'
    ) NOT NULL DEFAULT 'PENDING',

    route_polyline MEDIUMTEXT,

    estimated_distance_km DECIMAL(6,2),
    estimated_duration_min SMALLINT UNSIGNED,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
               ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_req_rider
        FOREIGN KEY (rider_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    INDEX idx_status_mode (status, ride_mode),
    INDEX idx_pickup_geo (pickup_lat, pickup_lng),
    INDEX idx_time_window (
        earliest_pickup_at,
        latest_pickup_at
    )
);


-- =========================================================
-- ML / COMPATIBILITY ENGINE OUTPUT
-- =========================================================

CREATE TABLE compatibility_scores (
    score_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    request_id_a BIGINT UNSIGNED NOT NULL,
    request_id_b BIGINT UNSIGNED NOT NULL,

    route_similarity DECIMAL(5,4),
    time_overlap_score DECIMAL(5,4),
    detour_cost_minutes DECIMAL(6,2),
    seat_fit_score DECIMAL(5,4),

    final_compatibility DECIMAL(5,4) NOT NULL,

    model_version VARCHAR(30),

    computed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_score_req_a
        FOREIGN KEY (request_id_a)
        REFERENCES ride_requests(request_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_score_req_b
        FOREIGN KEY (request_id_b)
        REFERENCES ride_requests(request_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    UNIQUE KEY uq_pair (
        request_id_a,
        request_id_b
    ),

    INDEX idx_final_score (
        final_compatibility
    )
);


-- =========================================================
-- RIDE GROUPS
-- =========================================================

CREATE TABLE ride_groups (
    group_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    vehicle_id BIGINT UNSIGNED,

    status ENUM(
        'FORMING',
        'LOCKED',
        'ASSIGNED',
        'IN_PROGRESS',
        'COMPLETED',
        'CANCELLED'
    ) NOT NULL DEFAULT 'FORMING',

    total_seats_used TINYINT UNSIGNED DEFAULT 0,

    optimized_polyline MEDIUMTEXT,

    total_distance_km DECIMAL(6,2),
    total_duration_min SMALLINT UNSIGNED,

    avg_compatibility DECIMAL(5,4),

    formed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    locked_at TIMESTAMP NULL,

    CONSTRAINT fk_group_vehicle
        FOREIGN KEY (vehicle_id)
        REFERENCES vehicles(vehicle_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);


-- =========================================================
-- RIDE GROUP MEMBERS
-- =========================================================

CREATE TABLE ride_group_members (
    group_member_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    group_id BIGINT UNSIGNED NOT NULL,
    request_id BIGINT UNSIGNED NOT NULL,

    pickup_sequence TINYINT UNSIGNED,
    drop_sequence TINYINT UNSIGNED,

    seats_allocated TINYINT UNSIGNED NOT NULL DEFAULT 1,

    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_grpmem_group
        FOREIGN KEY (group_id)
        REFERENCES ride_groups(group_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_grpmem_request
        FOREIGN KEY (request_id)
        REFERENCES ride_requests(request_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    UNIQUE KEY uq_request_in_group (
        request_id
    )
);


-- =========================================================
-- TRIPS
-- =========================================================

ALTER TABLE trips
ADD COLUMN start_otp VARCHAR(6) NULL,
ADD COLUMN otp_verified TINYINT(1) DEFAULT 0;


ALTER TABLE trips
MODIFY COLUMN status ENUM(
    'SCHEDULED',
    'EN_ROUTE_PICKUP',
    'ARRIVED',
    'IN_PROGRESS',
    'COMPLETED',
    'CANCELLED'
) NOT NULL DEFAULT 'SCHEDULED';

ALTER TABLE trips
ADD COLUMN arrived_at TIMESTAMP NULL AFTER started_at;

ALTER TABLE trips
ADD COLUMN arrived_at TIMESTAMP NULL AFTER started_at;

ALTER TABLE trips
ADD COLUMN request_id BIGINT UNSIGNED AFTER trip_id;

ALTER TABLE trips
ADD CONSTRAINT fk_trip_request
FOREIGN KEY (request_id)
REFERENCES ride_requests(request_id)
ON DELETE CASCADE;

CREATE TABLE trips (
    trip_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    group_id BIGINT UNSIGNED NULL,

    driver_id INT UNSIGNED NOT NULL,

    vehicle_id BIGINT UNSIGNED NOT NULL,

    trip_type ENUM(
        'PRIVATE',
        'SHARED'
    ) NOT NULL,

    status ENUM(
        'SCHEDULED',
        'EN_ROUTE_PICKUP',
        'IN_PROGRESS',
        'COMPLETED',
        'CANCELLED'
    ) NOT NULL DEFAULT 'SCHEDULED',

    started_at TIMESTAMP NULL,
    ended_at TIMESTAMP NULL,

    actual_distance_km DECIMAL(6,2),
    actual_duration_min SMALLINT UNSIGNED,

    CONSTRAINT fk_trip_group
        FOREIGN KEY (group_id)
        REFERENCES ride_groups(group_id)
        ON UPDATE CASCADE
        ON DELETE SET NULL,

    CONSTRAINT fk_trip_driver
        FOREIGN KEY (driver_id)
        REFERENCES drivers(driver_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_trip_vehicle
        FOREIGN KEY (vehicle_id)
        REFERENCES vehicles(vehicle_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);


-- =========================================================
-- TRIP PASSENGERS
-- =========================================================

CREATE TABLE trip_passengers (
    trip_passenger_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    trip_id BIGINT UNSIGNED NOT NULL,

    request_id BIGINT UNSIGNED NOT NULL,

    rider_id INT UNSIGNED NOT NULL,

    pickup_time TIMESTAMP NULL,
    drop_time TIMESTAMP NULL,

    fare_share DECIMAL(8,2),

    status ENUM(
        'WAITING',
        'PICKED_UP',
        'DROPPED',
        'NO_SHOW'
    ) NOT NULL DEFAULT 'WAITING',

    CONSTRAINT fk_tp_trip
        FOREIGN KEY (trip_id)
        REFERENCES trips(trip_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_tp_request
        FOREIGN KEY (request_id)
        REFERENCES ride_requests(request_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_tp_rider
        FOREIGN KEY (rider_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    UNIQUE KEY uq_trip_request (
        trip_id,
        request_id
    )
);


-- =========================================================
-- FARE BREAKDOWN
-- =========================================================

CREATE TABLE fare_breakdown (
    fare_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    trip_passenger_id BIGINT UNSIGNED NOT NULL,

    base_fare DECIMAL(8,2) NOT NULL,
    distance_fare DECIMAL(8,2) DEFAULT 0,
    time_fare DECIMAL(8,2) DEFAULT 0,

    pooling_discount DECIMAL(8,2) DEFAULT 0,

    surge_multiplier DECIMAL(4,2) DEFAULT 1.00,

    taxes DECIMAL(8,2) DEFAULT 0,

    total_fare DECIMAL(8,2) NOT NULL,

    CONSTRAINT fk_fare_tp
        FOREIGN KEY (trip_passenger_id)
        REFERENCES trip_passengers(trip_passenger_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    UNIQUE KEY uq_fare_trip_passenger (
        trip_passenger_id
    )
);


-- =========================================================
-- PAYMENTS
-- =========================================================

CREATE TABLE payments (
    payment_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    trip_passenger_id BIGINT UNSIGNED NOT NULL,

    amount DECIMAL(8,2) NOT NULL,

    method ENUM(
        'UPI',
        'CARD',
        'WALLET',
        'CASH'
    ) NOT NULL,

    status ENUM(
        'PENDING',
        'SUCCESS',
        'FAILED',
        'REFUNDED'
    ) NOT NULL DEFAULT 'PENDING',

    txn_reference VARCHAR(100),

    paid_at TIMESTAMP NULL,

    CONSTRAINT fk_payment_tp
        FOREIGN KEY (trip_passenger_id)
        REFERENCES trip_passengers(trip_passenger_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    UNIQUE KEY uq_txn_reference (
        txn_reference
    )
);


-- =========================================================
-- RATINGS & FEEDBACK
-- =========================================================

CREATE TABLE ratings (
    rating_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    trip_id BIGINT UNSIGNED NOT NULL,

    rater_id INT UNSIGNED NOT NULL,
    ratee_id INT UNSIGNED NOT NULL,

    rating_value TINYINT UNSIGNED NOT NULL,

    comment VARCHAR(500),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_rating_value
        CHECK (rating_value BETWEEN 1 AND 5),

    CONSTRAINT fk_rating_trip
        FOREIGN KEY (trip_id)
        REFERENCES trips(trip_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_rating_rater
        FOREIGN KEY (rater_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_rating_ratee
        FOREIGN KEY (ratee_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    UNIQUE KEY uq_trip_rating (
        trip_id,
        rater_id,
        ratee_id
    )
);


-- =========================================================
-- ML MODEL METADATA
-- =========================================================

CREATE TABLE ml_model_versions (
    model_version VARCHAR(30) PRIMARY KEY,

    description VARCHAR(255),

    feature_weights JSON,

    deployed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE notifications (

    notification_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    user_id INT UNSIGNED NOT NULL,

    title VARCHAR(150) NOT NULL,

    message VARCHAR(500) NOT NULL,

    type ENUM(
        'RIDE',
        'PAYMENT',
        'RATING',
        'SYSTEM'
    ) NOT NULL,

    is_read BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_notification_user
        FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE

);
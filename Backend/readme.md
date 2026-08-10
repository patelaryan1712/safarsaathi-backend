# 🚖 SafarSaathi Backend API
Built using modern backend architecture with modular services, validation layers, and scalable REST APIs.

---

# Tech Stack

* Node.js
* Express.js
* MySQL 8
* Sequelize ORM
* JWT Authentication
* bcrypt Password Hashing
* REST APIs
* Middleware Architecture
* Validation Layer
* Service Layer
* Repository Pattern
* Postman

---

# Features

✅ JWT Authentication
✅ User Management
✅ Driver Management
✅ Vehicle Management
✅ Ride Management
✅ Shared Ride System
✅ Ride Matching
✅ Payment Handling
✅ Notification System
✅ Validation Layer
✅ Role Based Authorization
✅ Modular Architecture

---

# Project Structure

Backend
│
├── app.js
├── server.js
├── package.json
├── package-lock.json
├── db.sql
├── uploads/
├── node_modules/
├
Backend/src
├── config/
│   ├── configuration.js
│   └── database.js
│
├── controllers/
│   ├── adminRide.controller.js
│   ├── driver.controller.js
│   ├── driverLocation.controller.js
│   ├── notification.controller.js
│   ├── payment.controller.js
│   ├── rating.controller.js
│   ├── ride.controller.js
│   ├── rideMatch.controller.js
│   ├── sharedRide.controller.js
│   ├── shareGroup.controller.js
│   ├── user.controller.js
│   └── vehicle.controller.js
│
├── middleware/
│   ├── auth.middleware.js
│   ├── role.middleware.js
│   ├── upload.middleware.js
│   └── validate.middleware.js
│
├── models/
├── repositories/
│
├── routes/
│   ├── admin.routes.js
│   ├── adminRide.routes.js
│   ├── driver.routes.js
│   ├── driverLocation.routes.js
│   ├── notification.routes.js
│   ├── payment.routes.js
│   ├── rating.routes.js
│   ├── ride.routes.js
│   ├── rideMatch.routes.js
│   ├── sharedRide.routes.js
│   ├── shareGroup.routes.js
│   ├── user.routes.js
│   └── vehicle.routes.js
│
├── services/
├── repositories/
├── utils/
└── validators/
```

---

# System Architecture

Client
 ↓
Route
 ↓
Middleware
 ↓
Validation
 ↓
Controller
 ↓
Service
 ↓
Repository
 ↓
Database
```

---

# Folder Responsibilities

## config/

Application configuration and database setup.

## controllers/

Handles request and response.

## middleware/

Reusable middleware.

* Authentication
* Authorization
* Validation
* Upload

## models/

Database entities.

## repositories/

Database interaction layer.

## routes/

REST endpoint definitions.

## services/

Business logic.

## utils/

Common utilities.

## validators/

Request validation schemas.

---

# Authentication

Authentication implemented using:

* JWT Token
* bcrypt Password Hashing
* Authorization Middleware

Header:

```http
Authorization: Bearer <JWT_TOKEN>
```

---

# API Modules

Base URL

```plaintext
http://localhost:5000/api
```

---

## User APIs

```http
POST    /users/register
POST    /users/login

GET     /users
GET     /users/:id
GET     /users/profile

PUT     /users/:id

DELETE  /users/:id
```

Operations:

* Register
* Login
* Get All
* Get By ID
* Update
* Delete

---

## Driver APIs

```http
POST    /drivers/register
POST    /drivers/login

GET     /drivers
GET     /drivers/:id

PUT     /drivers/:id

DELETE  /drivers/:id
```

Operations:

* Driver onboarding
* Driver management

---

## Driver Location APIs

```http
POST    /driver-location

GET     /driver-location

GET     /driver-location/:driverId

PUT     /driver-location/:driverId
```

Operations:

* Live tracking
* Location update

---

## Vehicle APIs

```http
POST    /vehicles

GET     /vehicles

GET     /vehicles/:id

PUT     /vehicles/:id

DELETE  /vehicles/:id
```

Operations:

* Vehicle CRUD

---

## Ride APIs

```http
POST    /rides

GET     /rides

GET     /rides/:id

PUT     /rides/:id

DELETE  /rides/:id
```

Operations:

* Ride booking
* Ride updates

---

## Admin Ride APIs

```http
GET     /admin-rides

GET     /admin-rides/:id

PUT     /admin-rides/:id

DELETE  /admin-rides/:id
```

Operations:

* Ride monitoring
* Ride administration

---

## Ride Match APIs

```http
POST    /ride-match

GET     /ride-match

PUT     /ride-match/:id
```

Operations:

* Match rider with nearby drivers

---

## Shared Ride APIs

```http
POST    /shared-rides

GET     /shared-rides

PUT     /shared-rides/:id

DELETE  /shared-rides/:id
```

Operations:

* Shared ride management

---

## Share Group APIs

```http
POST    /share-groups

GET     /share-groups

PUT     /share-groups/:id

DELETE  /share-groups/:id
```

Operations:

* Group ride creation

---

## Payment APIs

```http
POST    /payments

GET     /payments

GET     /payments/:id

PUT     /payments/:id
```

Operations:

* Payment management

---

## Rating APIs

```http
POST    /ratings

GET     /ratings

GET     /ratings/:id

DELETE  /ratings/:id
```

Operations:

* Driver/User ratings

---

## Notification APIs

```http
POST    /notifications

GET     /notifications

DELETE  /notifications/:id
```

Operations:

* Alerts
* Notifications

---

# Validation

Validation modules:

admin.validation.js
adminRide.validation.js
driver.validation.js
driverLocation.validation.js
notification.validation.js
payment.validation.js
rating.validation.js
ride.validation.js
rideMatch.validation.js
sharedRide.validation.js
shareGroup.validation.js
user.validation.js
vehicle.validation.js
```

---

# Middleware

auth.middleware.js
role.middleware.js
upload.middleware.js
validate.middleware.js

Responsibilities:

* JWT verification
* Access control
* Upload handling
* Input validation

---

# Environment Variables

Create `.env`

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306

DB_NAME=safarsaathi

DB_USER=root
DB_PASSWORD=

JWT_SECRET=your_secret

JWT_EXPIRE=7d
```

---

# Database Setup

Create database:

```sql
CREATE DATABASE safarsaathi;
```

Run:

```bash
npm install
```

Start development:

```bash
npm run dev
```

Production:

```bash
npm start
```

---

# Sample Request

Register User

```http
POST /api/users/register
```

Body

```json
{
  "name": "John",
  "phone": "9999999999",
  "email": "john@example.com",
  "password": "123456"
}
```

Response

```json
{
  "message": "User created successfully"
}
```

---

# Future Improvements

* Redis caching
* Socket.IO live tracking
* OTP verification
* Payment gateway integration
* AI ride matching
* Analytics dashboard

---

# Author

SafarSaathi Backend

Ride Sharing Platform Backend Architecture

const express = require("express");

const router = express.Router();

const controller = require("../controllers/user.controller");
console.log("USER CONTROLLER FUNCTIONS:", Object.keys(controller));

const {
  authMiddleware,
  authorizeAdmin,
} = require("../middleware/auth.middleware");

const { validate } = require("../middleware/validate.middleware");

const upload = require("../middleware/upload.middleware");

const {
  registerSchema,
  loginSchema,
  updateSchema,
  changePasswordSchema,
  forgotPasswordSchema,
} = require("../validators/user.validation");

/*
|--------------------------------------------------------------------------
| AUTH
|--------------------------------------------------------------------------
*/

// ======================================================
// REGISTER ROUTES
// ======================================================

router.post("/register", validate(registerSchema), controller.register);
router.post("/login", validate(loginSchema), controller.loginUser);
router.post(
  "/forgot-password",
  validate(forgotPasswordSchema),
  controller.forgotPassword,
);
router.post("/reset-password", controller.resetPassword);
router.post("/ratings", authMiddleware, controller.submitRating);

/*
|--------------------------------------------------------------------------
| USER (PROTECTED)
|--------------------------------------------------------------------------
*/

router.get("/profile", authMiddleware, controller.getProfile);

router.put(
  "/profile",
  authMiddleware,
  validate(updateSchema),
  controller.update,
);

router.post(
  "/change-password",
  authMiddleware,
  validate(changePasswordSchema),
  controller.changePassword,
);

router.post("/logout", authMiddleware, controller.logout);

router.delete("/delete", authMiddleware, controller.remove);

/*
|--------------------------------------------------------------------------
| PROFILE IMAGE
|--------------------------------------------------------------------------
*/

router.post(
  "/upload-profile-image",

  authMiddleware,

  upload.single("image"),

  controller.uploadProfileImage,
);

router.put(
  "/edit-profile-image",

  authMiddleware,

  upload.single("image"),

  controller.editProfileImage,
);

router.delete(
  "/remove-profile-image",

  authMiddleware,

  controller.removeProfileImage,
);
router.get("/admin/users", authMiddleware, authorizeAdmin, controller.getAllUsers);

router.get("/admin/users/:id", authMiddleware, authorizeAdmin, controller.getUserById);

router.patch("/admin/users/:id/status", authMiddleware, authorizeAdmin, controller.updateStatus);

router.patch("/admin/users/:id/role", authMiddleware, authorizeAdmin, controller.changeRole);
module.exports = router;

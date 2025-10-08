// routes/authRoutes.js

const express = require("express");
const { registerUser, loginUser , getUser} = require("../controllers/userController"); // Import from userController
const { check } = require("express-validator");
const authMiddleware = require("../middleware/authMiddleware"); // Add this line
const router = express.Router();

// Register Route
router.post(
  "/register",
  [
    check("name", "Name is required").not().isEmpty(),
    check("email", "Please include a valid email").isEmail(),
    check("password", "Password must be at least 6 characters").isLength({ min: 6 }),
  ],
  registerUser
);
// Update authRoutes.js
router.get('/user', authMiddleware, getUser);
// Login Route
router.post(
  "/login",
  [
    check("email", "Please include a valid email").isEmail(),
    check("password", "Password is required").exists(),
  ],
  loginUser
);

module.exports = router;

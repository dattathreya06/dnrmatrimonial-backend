const express = require("express");
const {
  registerUser,
  listUsers,
  getUser,
  updateAvailability,
  deleteUser,
  searchUsers,
  getPublicProfile,
  submitEnquiry,
} = require("../controllers/userController");
const { protectAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

// Public Routes
router.get("/public/:id", getPublicProfile);
router.post("/enquiry", submitEnquiry);
// Public
router.post("/register", registerUser);

// Protected (admin only)
router.use(protectAdmin);
router.get("/", listUsers);
router.get("/search", searchUsers);
router.get("/:id", getUser);
router.patch("/:id/availability", updateAvailability);
router.delete("/:id", deleteUser);

module.exports = router;

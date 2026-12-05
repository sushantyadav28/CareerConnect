
const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/authMiddleware");
const adminOnly = require("../middleware/adminMiddleware");

const {
  getDashboardStats,
  getAllUsers,
  deleteUser,
  getAllAdminJobs,
  deleteAdminJob,
  getAllAdminApplications,
} = require("../controllers/adminController");

// All admin routes require authentication and admin role
router.use(protect, adminOnly);

router.get("/stats", getDashboardStats);

router.get("/users", getAllUsers);
router.delete("/users/:userId", deleteUser);

router.get("/jobs", getAllAdminJobs);
router.delete("/jobs/:jobId", deleteAdminJob);

router.get("/applications", getAllAdminApplications);

module.exports = router;

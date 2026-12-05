const express = require("express");
const router = express.Router();

const {
  createJob,
  getAllJobs,
  getJobById,
  updateJob,
  deleteJob,
} = require("../controllers/jobController");

const { protect } = require("../middleware/authMiddleware");

// Public routes
router.get("/", getAllJobs);
router.get("/:id", getJobById);

// Protected recruiter routes
router.post(
  "/",
  protect,
  (req, res, next) => {
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can post jobs",
      });
    }
    next();
  },
  createJob,
);

router.put(
  "/:id",
  protect,
  (req, res, next) => {
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can update jobs",
      });
    }
    next();
  },
  updateJob,
);

router.delete(
  "/:id",
  protect,
  (req, res, next) => {
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can delete jobs",
      });
    }
    next();
  },
  deleteJob,
);

module.exports = router;

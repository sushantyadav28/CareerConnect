const express = require("express");
const router = express.Router();

const uploadResume = require("../middleware/uploadResume");

const { protect } = require("../middleware/authMiddleware");

const {
  applyForJob,
  getMyApplications,
  updateMyApplication,
  getJobApplications,
  updateApplicationStatus,
} = require("../controllers/applicationController");

// Only jobseekers can apply
router.post(
  "/apply/:jobId",
  protect,
  (req, res, next) => {
    if (req.user.role !== "jobseeker") {
      return res.status(403).json({
        success: false,
        message: "Only jobseekers can apply",
      });
    }
    next();
  },
  uploadResume.single("resumeFile"),
  applyForJob,
);

// Jobseeker views their applications
router.get(
  "/my-applications",
  protect,
  (req, res, next) => {
    if (req.user.role !== "jobseeker") {
      return res.status(403).json({
        success: false,
        message: "Only job seekers can view their applications",
      });
    }
    next();
  },
  getMyApplications,
);

// Jobseeker updates their existing application
router.put(
  "/my-application/:applicationId",
  protect,
  (req, res, next) => {
    if (req.user.role !== "jobseeker") {
      return res.status(403).json({
        success: false,
        message: "Only jobseekers can update applications",
      });
    }
    next();
  },
  uploadResume.single("resumeFile"),
  updateMyApplication,
);

// Recruiter views applicants
router.get(
  "/job/:jobId",
  protect,
  (req, res, next) => {
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can view job applicants",
      });
    }
    next();
  },
  getJobApplications,
);

// Recruiter updates application status
router.put(
  "/:applicationId/status",
  protect,
  (req, res, next) => {
    if (req.user.role !== "recruiter") {
      return res.status(403).json({
        success: false,
        message: "Only recruiters can update application status",
      });
    }
    next();
  },
  updateApplicationStatus,
);

module.exports = router;

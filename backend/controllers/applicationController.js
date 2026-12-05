const Application = require("../models/Application");
const Job = require("../models/Job");
const cloudinary = require("../config/cloudinary");
const Notification = require("../models/Notification");
const sendEmail = require("../utils/sendEmail");

const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const publicId = `resume-${Date.now()}-${Math.round(Math.random() * 100000)}`;

    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        folder: "careerconnect/resumes",
        public_id: `${publicId}.pdf`,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result.secure_url);
      },
    );

    stream.end(file.buffer);
  });
};

// Apply for a job
const applyForJob = async (req, res) => {
  try {
    const { resumeUrl, coverLetter } = req.body;

    const resume = req.file ? await uploadToCloudinary(req.file) : resumeUrl;
    const { jobId } = req.params;

    if (!resume) {
      return res.status(400).json({
        success: false,
        message: "Please provide your resume URL",
      });
    }

    const job = await Job.findById(jobId);

    if (!job || job.status !== "active") {
      return res.status(404).json({
        success: false,
        message: "Active job not found",
      });
    }

    if (job.recruiter.toString() === req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot apply to your own job",
      });
    }

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      resume,
      coverLetter: coverLetter || "",
    });

    const populatedJob = await Job.findById(jobId).populate("recruiter", "name email");
    if (populatedJob?.recruiter?.email) {
      await sendEmail({
        to: populatedJob.recruiter.email,
        subject: "New job application received",
        text: `${req.user.name} has applied for ${populatedJob.title} at ${populatedJob.company}.`,
        html: `<p><strong>${req.user.name}</strong> has applied for <strong>${populatedJob.title}</strong> at ${populatedJob.company}.</p>`,
      });
    }

    res.status(201).json({
      success: true,
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already applied for this job",
      });
    }

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get candidate's applications
const getMyApplications = async (req, res) => {
  try {
    const applications = await Application.find({
      applicant: req.user._id,
    })
      .populate("job")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update candidate's existing application
const updateMyApplication = async (req, res) => {
  try {
    const { resumeUrl, coverLetter } = req.body;

    const resume = req.file ? await uploadToCloudinary(req.file) : resumeUrl;

    if (!resume) {
      return res.status(400).json({
        success: false,
        message: "Please provide your resume URL",
      });
    }

    const application = await Application.findOne({
      _id: req.params.applicationId,
      applicant: req.user._id,
    });

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    application.resume = resume;
    application.coverLetter = coverLetter || "";

    await application.save();

    res.json({
      success: true,
      message: "Application details updated successfully",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get applicants for recruiter-owned job
const getJobApplications = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: "Job not found",
      });
    }

    if (job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You can only view applicants for your own jobs",
      });
    }

    const applications = await Application.find({
      job: job._id,
    })
      .populate("applicant", "name email phone location skills")
      .populate("job", "title company")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update application status
const updateApplicationStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "reviewed",
      "shortlisted",
      "rejected",
      "accepted",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid application status",
      });
    }

    const application = await Application.findById(
      req.params.applicationId,
    ).populate("job");

    if (!application) {
      return res.status(404).json({
        success: false,
        message: "Application not found",
      });
    }

    if (application.job.recruiter.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this application",
      });
    }

    application.status = status;
    await application.save();

    const notification = await Notification.create({
      recipient: application.applicant,
      title: "Application status updated",
      message: `Your application for ${application.job.title} is now ${status}.`,
      type: "application",
      relatedId: application._id,
    });

    const io = req.app.get("io");
    if (io) {
      io.to(`user:${application.applicant.toString()}`).emit("notification:new", notification);
    }

    const applicant = await require("../models/User").findById(application.applicant);
    if (applicant?.email) {
      await sendEmail({
        to: applicant.email,
        subject: "Your CareerConnect application status changed",
        text: `Your application for ${application.job.title} is now ${status}.`,
        html: `<p>Your application for <strong>${application.job.title}</strong> is now <strong>${status}</strong>.</p>`,
      });
    }

    res.json({
      success: true,
      message: "Application status updated",
      application,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  applyForJob,
  getMyApplications,
  updateMyApplication,
  getJobApplications,
  updateApplicationStatus,
};

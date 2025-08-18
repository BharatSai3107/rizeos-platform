const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const Job = require('../models/Job');

// Create new job after payment (for hiring managers)
router.post('/', authenticateToken, async (req, res) => {
  try {
    const {
      title,
      companyName,
      location,
      jobType,
      experience,
      salary,
      description,
      requirements,
      benefits,
      tier = 'basic',
      paymentStatus = 'completed'
    } = req.body;

    // Validate required fields
    if (!title || !companyName || !location || !description) {
      return res.status(400).json({ 
        success: false, 
        message: 'Missing required fields: title, companyName, location, description' 
      });
    }

    // Create new job
    const job = new Job({
      title,
      companyName,
      location,
      jobType: jobType || 'full-time',
      experience: experience || 'mid-level',
      salary,
      description,
      requirements,
      benefits,
      postedBy: req.user.id,
      postedByEmail: req.user.email,
      tier,
      paymentStatus,
      tags: [jobType, experience, location],
      skills: requirements ? requirements.split(',').map(s => s.trim()) : []
    });

    const savedJob = await job.save();

    res.status(201).json({
      success: true,
      message: 'Job posted successfully!',
      job: savedJob
    });
  } catch (error) {
    console.error('Error creating job:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Failed to create job',
      error: error.message 
    });
  }
});

// Get all active jobs (for job seekers)
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      location, 
      type, 
      experience, 
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    // Build filter object
    const filter = { status: 'active' };
    
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (type) filter.jobType = type;
    if (experience) filter.experience = experience;
    if (search) {
      filter.$text = { $search: search };
    }

    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get jobs with pagination
    const jobs = await Job.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('postedBy', 'firstName lastName companyName')
      .select('-applications'); // Don't send application details to job seekers

    // Get total count
    const total = await Job.countDocuments(filter);

    res.json({
      success: true,
      jobs,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch jobs' });
  }
});

// Get job by ID (for job seekers)
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('postedBy', 'firstName lastName companyName')
      .select('-applications'); // Don't send application details

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Increment views
    job.views += 1;
    await job.save();

    res.json({ success: true, job });
  } catch (error) {
    console.error('Error fetching job:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch job' });
  }
});

// Apply for a job (for job seekers)
router.post('/:id/apply', authenticateToken, async (req, res) => {
  try {
    const { coverLetter, resume } = req.body;
    const jobId = req.params.id;
    const userId = req.user.id;

    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    // Check if job is active
    if (job.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Job is not accepting applications' });
    }

    // Check if user has already applied
    if (!job.canApply(userId)) {
      return res.status(400).json({ success: false, message: 'You have already applied for this job' });
    }

    // Add application
    const applicationData = {
      applicantId: userId,
      applicantEmail: req.user.email,
      coverLetter: coverLetter || '',
      resume: resume || ''
    };

    await job.addApplication(applicationData);

    res.json({
      success: true,
      message: 'Application submitted successfully!',
      applicationId: job.applications[job.applications.length - 1]._id
    });
  } catch (error) {
    console.error('Error applying for job:', error);
    res.status(500).json({ success: false, message: 'Failed to submit application' });
  }
});

// Get jobs posted by user (for hiring managers)
router.get('/my-postings', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    
    const filter = { postedBy: req.user.id };
    if (status) filter.status = status;

    const skip = (page - 1) * limit;

    const jobs = await Job.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Job.countDocuments(filter);

    res.json({
      success: true,
      jobs,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    console.error('Error fetching user jobs:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch your job postings' });
  }
});

// Get job details with applications (for hiring managers)
router.get('/my-postings/:id', authenticateToken, async (req, res) => {
  try {
    const job = await Job.findOne({
      _id: req.params.id,
      postedBy: req.user.id
    }).populate('applications.applicantId', 'firstName lastName email headline location');

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    res.json({ success: true, job });
  } catch (error) {
    console.error('Error fetching job details:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch job details' });
  }
});

// Update job status (for hiring managers)
router.patch('/my-postings/:id/status', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, postedBy: req.user.id },
      { status },
      { new: true }
    );

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    res.json({ success: true, job, message: 'Job status updated successfully' });
  } catch (error) {
    console.error('Error updating job status:', error);
    res.status(500).json({ success: false, message: 'Failed to update job status' });
  }
});

// Update application status (for hiring managers)
router.patch('/my-postings/:jobId/applications/:applicationId', authenticateToken, async (req, res) => {
  try {
    const { status } = req.body;
    const job = await Job.findOne({
      _id: req.params.jobId,
      postedBy: req.user.id
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    await job.updateApplicationStatus(req.params.applicationId, status);

    res.json({ success: true, message: 'Application status updated successfully' });
  } catch (error) {
    console.error('Error updating application status:', error);
    res.status(500).json({ success: false, message: 'Failed to update application status' });
  }
});

// Delete job (for hiring managers)
router.delete('/my-postings/:id', authenticateToken, async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({
      _id: req.params.id,
      postedBy: req.user.id
    });

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    res.json({ success: true, message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Error deleting job:', error);
    res.status(500).json({ success: false, message: 'Failed to delete job' });
  }
});

// Get job statistics (for hiring managers)
router.get('/my-postings/stats/overview', authenticateToken, async (req, res) => {
  try {
    const stats = await Job.aggregate([
      { $match: { postedBy: req.user.id } },
      {
        $group: {
          _id: null,
          totalJobs: { $sum: 1 },
          activeJobs: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } },
          totalViews: { $sum: '$views' },
          totalApplications: { $sum: { $size: '$applications' } }
        }
      }
    ]);

    const result = stats[0] || {
      totalJobs: 0,
      activeJobs: 0,
      totalViews: 0,
      totalApplications: 0
    };

    res.json({ success: true, stats: result });
  } catch (error) {
    console.error('Error fetching job stats:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch job statistics' });
  }
});

module.exports = router;

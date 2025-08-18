const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  companyName: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    type: String,
    required: true,
    trim: true
  },
  jobType: {
    type: String,
    enum: ['full-time', 'part-time', 'contract', 'internship', 'freelance'],
    default: 'full-time'
  },
  experience: {
    type: String,
    enum: ['entry-level', 'mid-level', 'senior', 'lead', 'executive'],
    default: 'mid-level'
  },
  salary: {
    type: String,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  requirements: {
    type: String
  },
  benefits: {
    type: String
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  postedByEmail: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'paused', 'closed', 'expired'],
    default: 'active'
  },
  tier: {
    type: String,
    enum: ['basic', 'premium', 'enterprise'],
    default: 'basic'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  views: {
    type: Number,
    default: 0
  },
  applications: [{
    applicantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    applicantEmail: String,
    appliedAt: {
      type: Date,
      default: Date.now
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'shortlisted', 'rejected', 'hired'],
      default: 'pending'
    },
    coverLetter: String,
    resume: String
  }],
  expiresAt: {
    type: Date,
    default: function() {
      // Default expiration based on tier
      const now = new Date();
      switch (this.tier) {
        case 'basic':
          return new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000)); // 30 days
        case 'premium':
          return new Date(now.getTime() + (60 * 24 * 60 * 60 * 1000)); // 60 days
        case 'enterprise':
          return new Date(now.getTime() + (90 * 24 * 60 * 60 * 1000)); // 90 days
        default:
          return new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000)); // 30 days
      }
    }
  },
  featured: {
    type: Boolean,
    default: false
  },
  tags: [String],
  skills: [String]
}, {
  timestamps: true
});

// Index for better search performance
jobSchema.index({ title: 'text', description: 'text', location: 'text', skills: 'text' });
jobSchema.index({ status: 1, expiresAt: 1 });
jobSchema.index({ postedBy: 1 });

// Virtual for checking if job is expired
jobSchema.virtual('isExpired').get(function() {
  return this.expiresAt < new Date();
});

// Virtual for application count
jobSchema.virtual('applicationCount').get(function() {
  return this.applications.length;
});

// Method to check if user can apply
jobSchema.methods.canApply = function(userId) {
  // Check if user has already applied
  return !this.applications.some(app => app.applicantId.toString() === userId.toString());
};

// Method to add application
jobSchema.methods.addApplication = function(applicationData) {
  this.applications.push(applicationData);
  return this.save();
};

// Method to update application status
jobSchema.methods.updateApplicationStatus = function(applicationId, status) {
  const application = this.applications.id(applicationId);
  if (application) {
    application.status = status;
    return this.save();
  }
  throw new Error('Application not found');
};

// Pre-save middleware to handle expiration
jobSchema.pre('save', function(next) {
  if (this.isExpired && this.status === 'active') {
    this.status = 'expired';
  }
  next();
});

module.exports = mongoose.model('Job', jobSchema);



const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  // Basic Job Information
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [100, 'Job title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
    maxlength: [5000, 'Job description cannot exceed 5000 characters']
  },
  summary: {
    type: String,
    maxlength: [500, 'Job summary cannot exceed 500 characters']
  },

  // Company Information
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: [true, 'Company is required']
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Posted by is required']
  },

  // Job Details
  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'],
    required: [true, 'Job type is required']
  },
  experienceLevel: {
    type: String,
    enum: ['Entry', 'Junior', 'Mid-level', 'Senior', 'Lead', 'Executive'],
    required: [true, 'Experience level is required']
  },
  location: {
    type: {
      type: String,
      enum: ['On-site', 'Remote', 'Hybrid'],
      required: [true, 'Location type is required']
    },
    city: String,
    state: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },

  // Compensation
  salary: {
    min: {
      type: Number,
      required: [true, 'Minimum salary is required']
    },
    max: {
      type: Number,
      required: [true, 'Maximum salary is required']
    },
    currency: {
      type: String,
      default: 'USD'
    },
    period: {
      type: String,
      enum: ['hourly', 'daily', 'weekly', 'monthly', 'yearly'],
      default: 'yearly'
    },
    isNegotiable: {
      type: Boolean,
      default: true
    }
  },

  // Requirements and Skills
  requiredSkills: [{
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill'
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate'
    },
    isRequired: {
      type: Boolean,
      default: true
    }
  }],
  preferredSkills: [{
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill'
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate'
    }
  }],
  requirements: {
    education: {
      type: String,
      enum: ['High School', 'Associate', 'Bachelor', 'Master', 'PhD', 'None'],
      default: 'None'
    },
    experience: {
      min: Number,
      max: Number
    },
    certifications: [String],
    languages: [String]
  },

  // Benefits and Perks
  benefits: [{
    category: {
      type: String,
      enum: ['Health', 'Financial', 'Work-Life', 'Professional', 'Other'],
      default: 'Other'
    },
    name: String,
    description: String
  }],
  perks: [String],

  // Application Process
  applicationDeadline: Date,
  applicationProcess: {
    steps: [{
      step: Number,
      title: String,
      description: String,
      estimatedTime: String
    }],
    requirements: [String],
    documents: [{
      type: String,
      required: Boolean,
      description: String
    }]
  },

  // AI and Matching
  aiTags: [String],
  matchingCriteria: {
    skillsWeight: { type: Number, default: 0.4 },
    experienceWeight: { type: Number, default: 0.3 },
    locationWeight: { type: Number, default: 0.2 },
    salaryWeight: { type: Number, default: 0.1 }
  },
  recommendedCandidates: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    matchScore: Number,
    matchedSkills: [String],
    recommendedAt: {
      type: Date,
      default: Date.now
    }
  }],

  // Web3 Features
  web3: {
    tokenized: {
      type: Boolean,
      default: false
    },
    tokenContract: String,
    tokenId: String,
    blockchain: {
      type: String,
      enum: ['Ethereum', 'Polygon', 'Solana', 'Other'],
      default: 'Ethereum'
    },
    smartContract: {
      address: String,
      abi: Object
    },
    escrowEnabled: {
      type: Boolean,
      default: false
    }
  },

  // Status and Visibility
  status: {
    type: String,
    enum: ['draft', 'active', 'paused', 'closed', 'expired'],
    default: 'draft'
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  isUrgent: {
    type: Boolean,
    default: false
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'invite-only'],
    default: 'public'
  },

  // Analytics
  views: {
    type: Number,
    default: 0
  },
  applications: {
    type: Number,
    default: 0
  },
  saves: {
    type: Number,
    default: 0
  },
  shares: {
    type: Number,
    default: 0
  },

  // SEO and Marketing
  seo: {
    keywords: [String],
    metaDescription: String,
    slug: String
  },

  // Timestamps
  postedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: Date
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for application rate
jobSchema.virtual('applicationRate').get(function() {
  if (this.views === 0) return 0;
  return ((this.applications / this.views) * 100).toFixed(2);
});

// Virtual for days since posted
jobSchema.virtual('daysSincePosted').get(function() {
  const now = new Date();
  const posted = new Date(this.postedAt);
  const diffTime = Math.abs(now - posted);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Virtual for salary range display
jobSchema.virtual('salaryRange').get(function() {
  const formatSalary = (amount) => {
    if (this.salary.period === 'yearly') {
      return `$${(amount / 1000).toFixed(0)}k`;
    }
    return `$${amount}`;
  };
  
  return `${formatSalary(this.salary.min)} - ${formatSalary(this.salary.max)}`;
});

// Index for search optimization
jobSchema.index({ 
  title: 'text', 
  description: 'text', 
  'requiredSkills.skill': 'text',
  'aiTags': 'text'
});

// Index for filtering
jobSchema.index({ 
  status: 1, 
  jobType: 1, 
  experienceLevel: 1, 
  'location.type': 1,
  'salary.min': 1,
  'salary.max': 1,
  postedAt: -1
});

// Pre-save middleware to update timestamps
jobSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  next();
});

// Static method to find active jobs
jobSchema.statics.findActive = function() {
  return this.find({
    status: 'active',
    $or: [
      { expiresAt: { $gt: new Date() } },
      { expiresAt: null }
    ]
  });
};

// Static method to find jobs by skills
jobSchema.statics.findBySkills = function(skillIds) {
  return this.find({
    'requiredSkills.skill': { $in: skillIds },
    status: 'active'
  }).populate('requiredSkills.skill');
};

// Method to increment views
jobSchema.methods.incrementViews = function() {
  this.views += 1;
  return this.save();
};

// Method to increment applications
jobSchema.methods.incrementApplications = function() {
  this.applications += 1;
  return this.save();
};

module.exports = mongoose.model('Job', jobSchema);



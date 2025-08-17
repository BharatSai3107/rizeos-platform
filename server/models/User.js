const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  // Basic Information
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: [50, 'First name cannot exceed 50 characters']
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: [50, 'Last name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long']
  },
  phone: {
    type: String,
    match: [/^\+?[\d\s-]+$/, 'Please enter a valid phone number']
  },
  avatar: {
    type: String,
    default: ''
  },
  coverPhoto: {
    type: String,
    default: ''
  },

  // User Type and Company
  userType: {
    type: String,
    enum: ['jobseeker', 'company', 'admin'],
    default: 'jobseeker'
  },
  companyName: {
    type: String,
    required: function() {
      return this.userType === 'company';
    },
    trim: true,
    maxlength: [100, 'Company name cannot exceed 100 characters']
  },

  // Professional Information
  headline: {
    type: String,
    maxlength: [200, 'Headline cannot exceed 200 characters']
  },
  bio: {
    type: String,
    maxlength: [1000, 'Bio cannot exceed 1000 characters']
  },
  location: {
    city: String,
    country: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  timezone: String,
  languages: [{
    language: String,
    proficiency: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Native'],
      default: 'Intermediate'
    }
  }],

  // Skills and Expertise
  skills: [{
    skill: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Skill'
    },
    level: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate'
    },
    verified: {
      type: Boolean,
      default: false
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    verifiedAt: Date
  }],

  // Experience and Education
  experience: [{
    title: String,
    company: String,
    location: String,
    startDate: Date,
    endDate: Date,
    current: {
      type: Boolean,
      default: false
    },
    description: String,
    achievements: [String]
  }],
  education: [{
    degree: String,
    institution: String,
    field: String,
    startDate: Date,
    endDate: Date,
    gpa: Number,
    description: String
  }],

  // Job Preferences
  jobPreferences: {
    desiredRoles: [String],
    preferredLocations: [String],
    remotePreference: {
      type: String,
      enum: ['On-site', 'Hybrid', 'Remote', 'Flexible'],
      default: 'Flexible'
    },
    salaryRange: {
      min: Number,
      max: Number,
      currency: {
        type: String,
        default: 'USD'
      }
    },
    workType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Freelance'],
      default: 'Full-time'
    }
  },

  // Web3 Integration
  web3: {
    walletAddress: String,
    walletType: {
      type: String,
      enum: ['MetaMask', 'WalletConnect', 'Coinbase', 'Other'],
      default: 'MetaMask'
    },
    nfts: [{
      tokenId: String,
      contractAddress: String,
      name: String,
      description: String,
      image: String
    }],
    achievements: [{
      title: String,
      description: String,
      tokenId: String,
      contractAddress: String,
      earnedAt: Date
    }],
    reputation: {
      type: Number,
      default: 0
    }
  },

  // Social and Networking
  socialLinks: {
    linkedin: String,
    github: String,
    twitter: String,
    portfolio: String,
    blog: String
  },
  connections: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'blocked'],
      default: 'pending'
    },
    connectedAt: Date
  }],
  followers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  following: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],

  // Job Application History
  applications: [{
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job'
    },
    status: {
      type: String,
      enum: ['applied', 'reviewing', 'interviewing', 'offered', 'rejected', 'withdrawn'],
      default: 'applied'
    },
    appliedAt: {
      type: Date,
      default: Date.now
    },
    updatedAt: Date,
    notes: String
  }],

  // Settings and Preferences
  settings: {
    emailNotifications: {
      jobAlerts: { type: Boolean, default: true },
      messages: { type: Boolean, default: true },
      connections: { type: Boolean, default: true },
      updates: { type: Boolean, default: true }
    },
    privacy: {
      profileVisibility: {
        type: String,
        enum: ['public', 'connections', 'private'],
        default: 'public'
      },
      showEmail: { type: Boolean, default: false },
      showPhone: { type: Boolean, default: false }
    },
    theme: {
      type: String,
      enum: ['light', 'dark', 'auto'],
      default: 'dark'
    }
  },

  // Account Status
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastActive: {
    type: Date,
    default: Date.now
  },
  emailVerified: {
    type: Boolean,
    default: true  // Set to true to skip email verification
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,

  // Analytics
  profileViews: {
    type: Number,
    default: 0
  },
  searchAppearances: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for full name
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// Virtual for connection count
userSchema.virtual('connectionCount').get(function() {
  return this.connections.filter(conn => conn.status === 'accepted').length;
});

// Index for search optimization
userSchema.index({ 
  firstName: 'text', 
  lastName: 'text', 
  headline: 'text', 
  'skills.skill': 'text' 
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get public profile
userSchema.methods.getPublicProfile = function() {
  const userObject = this.toObject();
  delete userObject.password;
  delete userObject.emailVerificationToken;
  delete userObject.passwordResetToken;
  delete userObject.settings;
  return userObject;
};

// Static method to find users by skills
userSchema.statics.findBySkills = function(skillIds) {
  return this.find({
    'skills.skill': { $in: skillIds }
  }).populate('skills.skill');
};

module.exports = mongoose.model('User', userSchema);



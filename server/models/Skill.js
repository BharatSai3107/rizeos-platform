const mongoose = require('mongoose');

const skillSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Skill name is required'],
    trim: true,
    unique: true,
    maxlength: [100, 'Skill name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'Programming Languages',
      'Frameworks & Libraries',
      'Databases',
      'Cloud & DevOps',
      'Design & UI/UX',
      'Mobile Development',
      'Data Science & AI',
      'Project Management',
      'Soft Skills',
      'Other'
    ]
  },
  level: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
    default: 'Intermediate'
  },
  tags: [String],
  usageCount: {
    type: Number,
    default: 0
  },
  demandScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  averageSalary: {
    type: Number,
    default: 0
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for demand level
skillSchema.virtual('demandLevel').get(function() {
  if (this.demandScore >= 80) return 'Very High';
  if (this.demandScore >= 60) return 'High';
  if (this.demandScore >= 40) return 'Medium';
  if (this.demandScore >= 20) return 'Low';
  return 'Very Low';
});

// Index for search optimization
skillSchema.index({ 
  name: 'text', 
  description: 'text', 
  tags: 'text' 
});

// Index for filtering
skillSchema.index({ 
  category: 1, 
  level: 1, 
  isActive: 1,
  demandScore: -1
});

// Pre-save middleware to update usage count
skillSchema.pre('save', function(next) {
  if (this.isNew) {
    this.usageCount = 1;
  }
  next();
});

// Static method to increment usage count
skillSchema.statics.incrementUsage = function(skillId) {
  return this.findByIdAndUpdate(
    skillId,
    { $inc: { usageCount: 1 } },
    { new: true }
  );
};

// Static method to get trending skills
skillSchema.statics.getTrending = function(limit = 10) {
  return this.find({ isActive: true })
    .sort({ usageCount: -1, demandScore: -1 })
    .limit(limit)
    .select('name category description demandScore usageCount');
};

module.exports = mongoose.model('Skill', skillSchema);

const Joi = require('joi');

// Job validation schema
const jobSchema = Joi.object({
  title: Joi.string().required().max(100),
  description: Joi.string().required().max(5000),
  summary: Joi.string().max(500),
  jobType: Joi.string().valid('Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship').required(),
  experienceLevel: Joi.string().valid('Entry', 'Junior', 'Mid-level', 'Senior', 'Lead', 'Executive').required(),
  location: Joi.object({
    type: Joi.string().valid('On-site', 'Remote', 'Hybrid').required(),
    city: Joi.string(),
    state: Joi.string(),
    country: Joi.string()
  }).required(),
  salary: Joi.object({
    min: Joi.number().required().min(0),
    max: Joi.number().required().min(0),
    currency: Joi.string().default('USD'),
    period: Joi.string().valid('hourly', 'daily', 'weekly', 'monthly', 'yearly').default('yearly'),
    isNegotiable: Joi.boolean().default(true)
  }).required(),
  requiredSkills: Joi.array().items(
    Joi.object({
      skill: Joi.string().required(),
      level: Joi.string().valid('Beginner', 'Intermediate', 'Advanced', 'Expert').default('Intermediate'),
      isRequired: Joi.boolean().default(true)
    })
  ),
  preferredSkills: Joi.array().items(
    Joi.object({
      skill: Joi.string().required(),
      level: Joi.string().valid('Beginner', 'Intermediate', 'Advanced', 'Expert').default('Intermediate')
    })
  ),
  requirements: Joi.object({
    education: Joi.string().valid('High School', 'Associate', 'Bachelor', 'Master', 'PhD', 'None').default('None'),
    experience: Joi.object({
      min: Joi.number().min(0),
      max: Joi.number().min(0)
    }),
    certifications: Joi.array().items(Joi.string()),
    languages: Joi.array().items(Joi.string())
  }),
  benefits: Joi.array().items(
    Joi.object({
      category: Joi.string().valid('Health', 'Financial', 'Work-Life', 'Professional', 'Other').default('Other'),
      name: Joi.string().required(),
      description: Joi.string()
    })
  ),
  perks: Joi.array().items(Joi.string()),
  applicationDeadline: Joi.date(),
  isFeatured: Joi.boolean().default(false),
  isUrgent: Joi.boolean().default(false),
  visibility: Joi.string().valid('public', 'private', 'invite-only').default('public')
});

// User validation schema
const userSchema = Joi.object({
  firstName: Joi.string().required().max(50),
  lastName: Joi.string().required().max(50),
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required(),
  phone: Joi.string().pattern(/^\+?[\d\s-]+$/),
  headline: Joi.string().max(200),
  bio: Joi.string().max(1000),
  location: Joi.object({
    city: Joi.string(),
    country: Joi.string(),
    coordinates: Joi.object({
      lat: Joi.number(),
      lng: Joi.number()
    })
  }),
  languages: Joi.array().items(
    Joi.object({
      language: Joi.string().required(),
      proficiency: Joi.string().valid('Beginner', 'Intermediate', 'Advanced', 'Native').default('Intermediate')
    })
  ),
  socialLinks: Joi.object({
    linkedin: Joi.string().uri(),
    github: Joi.string().uri(),
    twitter: Joi.string().uri(),
    portfolio: Joi.string().uri(),
    blog: Joi.string().uri()
  }),
  jobPreferences: Joi.object({
    desiredRoles: Joi.array().items(Joi.string()),
    preferredLocations: Joi.array().items(Joi.string()),
    remotePreference: Joi.string().valid('On-site', 'Hybrid', 'Remote', 'Flexible').default('Flexible'),
    salaryRange: Joi.object({
      min: Joi.number().min(0),
      max: Joi.number().min(0),
      currency: Joi.string().default('USD')
    }),
    workType: Joi.string().valid('Full-time', 'Part-time', 'Contract', 'Freelance').default('Full-time')
  })
});

// Company validation schema
const companySchema = Joi.object({
  name: Joi.string().required().max(100),
  description: Joi.string().max(2000),
  industry: Joi.string().required(),
  size: Joi.string().valid('1-10', '11-50', '51-200', '201-500', '501-1000', '1000+').default('1-10'),
  founded: Joi.number().integer().min(1800).max(new Date().getFullYear()),
  website: Joi.string().uri(),
  logo: Joi.string().uri(),
  location: Joi.object({
    city: Joi.string(),
    state: Joi.string(),
    country: Joi.string(),
    coordinates: Joi.object({
      lat: Joi.number(),
      lng: Joi.number()
    })
  }),
  contact: Joi.object({
    email: Joi.string().email(),
    phone: Joi.string(),
    linkedin: Joi.string().uri(),
    twitter: Joi.string().uri()
  }),
  benefits: Joi.array().items(
    Joi.object({
      category: Joi.string().valid('Health', 'Financial', 'Work-Life', 'Professional', 'Other').default('Other'),
      name: Joi.string().required(),
      description: Joi.string()
    })
  ),
  culture: Joi.object({
    values: Joi.array().items(Joi.string()),
    perks: Joi.array().items(Joi.string()),
    workStyle: Joi.string().valid('On-site', 'Remote', 'Hybrid').default('On-site')
  })
});

// Skill validation schema
const skillSchema = Joi.object({
  name: Joi.string().required().max(100),
  description: Joi.string().max(500),
  category: Joi.string().valid(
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
  ).required(),
  level: Joi.string().valid('Beginner', 'Intermediate', 'Advanced', 'Expert').default('Intermediate'),
  tags: Joi.array().items(Joi.string()),
  demandScore: Joi.number().min(0).max(100).default(0),
  averageSalary: Joi.number().min(0).default(0)
});

// Validation middleware functions
const validateJob = (req, res, next) => {
  const { error } = jobSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }
  next();
};

const validateUser = (req, res, next) => {
  const { error } = userSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }
  next();
};

const validateCompany = (req, res, next) => {
  const { error } = companySchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }
  next();
};

const validateSkill = (req, res, next) => {
  const { error } = skillSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      error: error.details[0].message
    });
  }
  next();
};

// Generic validation middleware
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        error: error.details[0].message
      });
    }
    next();
  };
};

module.exports = {
  validateJob,
  validateUser,
  validateCompany,
  validateSkill,
  validate,
  jobSchema,
  userSchema,
  companySchema,
  skillSchema
};

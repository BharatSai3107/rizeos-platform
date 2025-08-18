const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const aiSkillsService = require('../services/aiSkillsService');
const User = require('../models/User');
const Job = require('../models/Job');

/**
 * @route   POST /api/ai-skills/extract-from-job
 * @desc    Extract skills from job description using AI
 * @access  Private
 */
router.post('/extract-from-job', authenticateToken, async (req, res) => {
  try {
    const { jobDescription, maxSkills = 15 } = req.body;
    
    if (!jobDescription || jobDescription.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Job description must be at least 10 characters long'
      });
    }

    const result = await aiSkillsService.extractSkillsFromJobDescription(jobDescription, maxSkills);

    if (result.success) {
      res.json({
        success: true,
        data: {
          skills: result.skills,
          count: result.skills.length,
          extractedText: result.extractedText
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error || 'Failed to extract skills'
      });
    }
  } catch (error) {
    console.error('AI skills extraction error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/ai-skills/suggest-for-user
 * @desc    Suggest skills for user based on job requirements
 * @access  Private
 */
router.post('/suggest-for-user', authenticateToken, async (req, res) => {
  try {
    const { userSkills, jobRequirements, userExperience = 'intermediate' } = req.body;
    
    if (!userSkills || !Array.isArray(userSkills) || userSkills.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'User skills array is required'
      });
    }

    if (!jobRequirements || jobRequirements.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: 'Job requirements must be at least 10 characters long'
      });
    }

    const result = await aiSkillsService.suggestSkillsForUser(userSkills, jobRequirements, userExperience);

    if (result.success) {
      res.json({
        success: true,
        data: {
          suggestions: result.suggestions,
          extractedText: result.extractedText
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error || 'Failed to generate skill suggestions'
      });
    }
  } catch (error) {
    console.error('AI skills suggestion error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/ai-skills/analyze-compatibility
 * @desc    Analyze skill compatibility between user and job
 * @access  Private
 */
router.post('/analyze-compatibility', authenticateToken, async (req, res) => {
  try {
    const { userSkills, jobSkills } = req.body;
    
    if (!userSkills || !Array.isArray(userSkills) || userSkills.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'User skills array is required'
      });
    }

    if (!jobSkills || !Array.isArray(jobSkills) || jobSkills.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Job skills array is required'
      });
    }

    const result = await aiSkillsService.analyzeSkillCompatibility(userSkills, jobSkills);

    if (result.success) {
      res.json({
        success: true,
        data: {
          analysis: result.analysis,
          extractedText: result.extractedText
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error || 'Failed to analyze skill compatibility'
      });
    }
  } catch (error) {
    console.error('AI skill compatibility analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/ai-skills/job-recommendations
 * @desc    Generate job recommendations based on user skills
 * @access  Private
 */
router.post('/job-recommendations', authenticateToken, async (req, res) => {
  try {
    const { userSkills, industry = 'technology' } = req.body;
    
    if (!userSkills || !Array.isArray(userSkills) || userSkills.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'User skills array is required'
      });
    }

    const result = await aiSkillsService.generateSkillBasedJobRecommendations(userSkills, industry);

    if (result.success) {
      res.json({
        success: true,
        data: {
          recommendations: result.recommendations,
          extractedText: result.extractedText
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error || 'Failed to generate job recommendations'
      });
    }
  } catch (error) {
    console.error('AI job recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/ai-skills/enhance-profile
 * @desc    Enhance user profile with AI-suggested skills and improvements
 * @access  Private
 */
router.post('/enhance-profile', authenticateToken, async (req, res) => {
  try {
    const { currentSkills, targetRole, experience, industry } = req.body;
    
    if (!currentSkills || !Array.isArray(currentSkills)) {
      return res.status(400).json({
        success: false,
        message: 'Current skills array is required'
      });
    }

    if (!targetRole || targetRole.trim().length < 3) {
      return res.status(400).json({
        success: false,
        message: 'Target role is required'
      });
    }

    // Generate comprehensive profile enhancement suggestions
    const jobRequirements = `Role: ${targetRole}, Industry: ${industry || 'technology'}, Experience: ${experience || 'intermediate'}`;
    
    const skillSuggestions = await aiSkillsService.suggestSkillsForUser(
      currentSkills, 
      jobRequirements, 
      experience || 'intermediate'
    );

    const jobRecommendations = await aiSkillsService.generateSkillBasedJobRecommendations(
      currentSkills, 
      industry || 'technology'
    );

    if (skillSuggestions.success && jobRecommendations.success) {
      res.json({
        success: true,
        data: {
          skillSuggestions: skillSuggestions.suggestions,
          jobRecommendations: jobRecommendations.recommendations,
          profileEnhancement: {
            missingSkills: skillSuggestions.suggestions.gapFillers || [],
            trendingSkills: skillSuggestions.suggestions.trending || [],
            complementarySkills: skillSuggestions.suggestions.complementary || [],
            targetRoles: jobRecommendations.recommendations || []
          }
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Failed to generate profile enhancement suggestions'
      });
    }
  } catch (error) {
    console.error('AI profile enhancement error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @route   POST /api/ai-skills/analyze-resume
 * @desc    Analyze resume text and extract skills using AI
 * @access  Private
 */
router.post('/analyze-resume', authenticateToken, async (req, res) => {
  try {
    const { resumeText, maxSkills = 20 } = req.body;
    
    if (!resumeText || resumeText.trim().length < 50) {
      return res.status(400).json({
        success: false,
        message: 'Resume text must be at least 50 characters long'
      });
    }

    // Use the same extraction logic but with resume-specific prompt
    const result = await aiSkillsService.extractSkillsFromJobDescription(resumeText, maxSkills);

    if (result.success) {
      res.json({
        success: true,
        data: {
          skills: result.skills,
          count: result.skills.length,
          extractedText: result.extractedText,
          analysis: {
            skillCategories: {
              technical: result.skills.filter(skill => 
                ['JavaScript', 'Python', 'React', 'Node.js', 'MongoDB', 'AWS'].some(tech => 
                  skill.toLowerCase().includes(tech.toLowerCase())
                )
              ),
              soft: result.skills.filter(skill => 
                ['Leadership', 'Communication', 'Teamwork', 'Problem Solving'].some(soft => 
                  skill.toLowerCase().includes(soft.toLowerCase())
                )
              ),
              tools: result.skills.filter(skill => 
                ['Git', 'Docker', 'Jenkins', 'Figma'].some(tool => 
                  skill.toLowerCase().includes(tool.toLowerCase())
                )
              )
            }
          }
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: result.error || 'Failed to analyze resume'
      });
    }
  } catch (error) {
    console.error('AI resume analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error'
    });
  }
});

/**
 * @route   GET /api/ai-skills/health
 * @desc    Check AI service health
 * @access  Public
 */
router.get('/health', async (req, res) => {
  try {
    // Simple test to check if Gemini API is working
    const testResult = await aiSkillsService.extractSkillsFromJobDescription(
      'React Developer with JavaScript experience',
      5
    );

    if (testResult.success) {
      res.json({
        success: true,
        message: 'AI Skills Service is healthy',
        timestamp: new Date().toISOString(),
        apiStatus: 'operational'
      });
    } else {
      res.status(503).json({
        success: false,
        message: 'AI Skills Service is experiencing issues',
        timestamp: new Date().toISOString(),
        apiStatus: 'degraded',
        error: testResult.error
      });
    }
  } catch (error) {
    res.status(503).json({
      success: false,
      message: 'AI Skills Service is down',
      timestamp: new Date().toISOString(),
      apiStatus: 'down',
      error: error.message
    });
  }
});

/**
 * @route   GET /api/ai-skills/find-suitable-jobs
 * @desc    Use Gemini to find suitable jobs for the current user from DB
 * @access  Private
 */
router.get('/find-suitable-jobs', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('skills.skill', 'name')
      .lean();
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const userProfile = {
      headline: user.headline,
      skills: (user.skills || []).map(s => (s.skill && s.skill.name) ? s.skill.name : (s.name || s.skillName)).filter(Boolean),
      experience: user.experience || [],
      jobPreferences: user.jobPreferences || {}
    };

    const jobs = await Job.find({ status: 'active' }).sort({ createdAt: -1 }).limit(100).lean();

    let result = await aiSkillsService.rankJobsForUser(userProfile, jobs);
    const jobIdToJob = new Map(jobs.map(j => [j._id.toString(), j]));

    // If AI failed or returned empty, compute a simple fallback based on skill overlap and preferences
    let ranked = [];
    if (result && result.success && Array.isArray(result.matches) && result.matches.length > 0) {
      ranked = result.matches
        .map(m => ({ ...m, job: jobIdToJob.get(m.jobId) }))
        .filter(item => item.job);
    } else {
      const userSkillsLower = (userProfile.skills || []).map(s => String(s).toLowerCase());
      const preferredRolesLower = (userProfile.jobPreferences?.desiredRoles || []).map(r => String(r).toLowerCase());
      const preferredLocationsLower = (userProfile.jobPreferences?.preferredLocations || []).map(l => String(l).toLowerCase());

      ranked = jobs.map(j => {
        const jobSkillsLower = (j.skills || []).map(s => String(s).toLowerCase());
        const skillOverlap = userSkillsLower.filter(s => jobSkillsLower.some(js => js.includes(s) || s.includes(js)));

        let score = Math.min(100, Math.round((skillOverlap.length / Math.max(1, jobSkillsLower.length)) * 100));

        // Small boosts for role/keyword and location preference
        const titleLower = String(j.title || '').toLowerCase();
        if (preferredRolesLower.some(r => titleLower.includes(r))) score += 10;
        if (preferredLocationsLower.length > 0) {
          const locLower = String(j.location || '').toLowerCase();
          if (preferredLocationsLower.some(l => locLower.includes(l))) score += 5;
        }
        score = Math.max(0, Math.min(100, score));
        return { jobId: j._id.toString(), matchScore: score, reasons: skillOverlap.slice(0, 5), job: j };
      }).sort((a, b) => b.matchScore - a.matchScore).slice(0, 10);
    }

    res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.json({ success: true, data: { matches: ranked } });
  } catch (error) {
    console.error('Find suitable jobs error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

/**
 * @route   POST /api/ai-skills/_seed-demo-jobs
 * @desc    Demo-only seed endpoint to add jobs (non-production)
 * @access  Private (but guarded for non-production)
 */
router.post('/_seed-demo-jobs', authenticateToken, async (req, res) => {
  try {
    if ((process.env.NODE_ENV || 'development') === 'production') {
      return res.status(403).json({ success: false, message: 'Seeding disabled in production' });
    }

    const sample = [
      {
        title: 'Full Stack Engineer (React/Node)',
        companyName: 'Acme Tech',
        location: 'Bangalore, India',
        jobType: 'full-time',
        experience: 'mid-level',
        salary: '₹18L - ₹28L',
        description: 'Build and scale web apps using React and Node.js',
        requirements: 'React, Node.js, TypeScript, MongoDB, AWS',
        benefits: 'Health insurance, ESOPs',
        postedBy: req.user._id,
        postedByEmail: req.user.email,
        status: 'active',
        tier: 'basic',
        paymentStatus: 'completed',
        skills: ['react', 'node.js', 'typescript', 'mongodb', 'aws'],
      },
      {
        title: 'Frontend Engineer (React/TypeScript)',
        companyName: 'DesignFirst',
        location: 'Remote',
        jobType: 'full-time',
        experience: 'mid-level',
        salary: '$100k - $130k',
        description: 'Frontend product work with React, TS, Tailwind',
        requirements: 'React, TypeScript, Tailwind, Testing',
        benefits: 'Remote-first, Learning budget',
        postedBy: req.user._id,
        postedByEmail: req.user.email,
        status: 'active',
        tier: 'basic',
        paymentStatus: 'completed',
        skills: ['react', 'typescript', 'tailwind', 'testing'],
      },
      {
        title: 'Backend Engineer (Node.js)',
        companyName: 'APIWorks',
        location: 'Hyderabad, India',
        jobType: 'full-time',
        experience: 'mid-level',
        salary: '₹15L - ₹24L',
        description: 'APIs and microservices with Node.js',
        requirements: 'Node.js, Express, PostgreSQL, Redis',
        benefits: 'Hybrid work, Bonus',
        postedBy: req.user._id,
        postedByEmail: req.user.email,
        status: 'active',
        tier: 'basic',
        paymentStatus: 'completed',
        skills: ['node.js', 'express', 'postgresql', 'redis'],
      }
    ];

    const inserted = await Job.insertMany(sample);
    res.json({ success: true, data: { inserted: inserted.length } });
  } catch (error) {
    console.error('Seed jobs error:', error);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

module.exports = router;

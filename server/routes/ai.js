const express = require('express');
const router = express.Router();
const OpenAI = require('openai');
const User = require('../models/User');
const Job = require('../models/Job');
const { authenticateToken } = require('../middleware/auth');

const openai = process.env.OPENAI_API_KEY ? new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
}) : null;

// Get AI-powered job recommendations
router.get('/job-recommendations', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('skills.skill', 'name category description')
      .populate('experience')
      .populate('education');

    // Build user profile for AI analysis
    const userProfile = {
      skills: user.skills.map(s => s.skill.name).join(', '),
      experience: user.experience.map(exp => `${exp.title} at ${exp.company}`).join(', '),
      education: user.education.map(edu => `${edu.degree} in ${edu.field}`).join(', '),
      preferences: user.jobPreferences
    };

    // Get active jobs
    const activeJobs = await Job.find({ status: 'active' })
      .populate('company', 'name industry')
      .populate('requiredSkills.skill', 'name category')
      .limit(50);

    // AI-powered matching
    const recommendations = await getAIRecommendations(userProfile, activeJobs);

    res.json({
      success: true,
      data: { recommendations }
    });
  } catch (error) {
    console.error('Job recommendations error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get job recommendations',
      error: error.message
    });
  }
});

// Parse resume and extract skills
router.post('/parse-resume', authenticateToken, async (req, res) => {
  try {
    const { resumeText } = req.body;

    if (!resumeText) {
      return res.status(400).json({
        success: false,
        message: 'Resume text is required'
      });
    }

    const prompt = `
      Analyze the following resume and extract:
      1. Skills (technical and soft skills)
      2. Work experience (job titles, companies, duration)
      3. Education (degrees, institutions, fields)
      4. Key achievements
      
      Resume:
      ${resumeText}
      
      Return the analysis in JSON format with the following structure:
      {
        "skills": ["skill1", "skill2", ...],
        "experience": [
          {
            "title": "Job Title",
            "company": "Company Name",
            "duration": "Duration",
            "description": "Job Description"
          }
        ],
        "education": [
          {
            "degree": "Degree Name",
            "institution": "Institution Name",
            "field": "Field of Study",
            "year": "Year"
          }
        ],
        "achievements": ["achievement1", "achievement2", ...]
      }
    `;

    if (!openai) {
      return res.status(503).json({
        success: false,
        message: 'AI service is not available. Please configure OpenAI API key.',
        data: { analysis: getBasicResumeAnalysis(resumeText) }
      });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    });

    const analysis = JSON.parse(completion.choices[0].message.content);

    res.json({
      success: true,
      data: { analysis }
    });
  } catch (error) {
    console.error('Resume parsing error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to parse resume',
      error: error.message
    });
  }
});

// Get salary prediction
router.post('/salary-prediction', authenticateToken, async (req, res) => {
  try {
    const { jobTitle, location, experience, skills, companySize } = req.body;

    const prompt = `
      Predict the salary range for a ${jobTitle} position with the following details:
      - Location: ${location}
      - Years of Experience: ${experience}
      - Skills: ${skills.join(', ')}
      - Company Size: ${companySize}
      
      Consider market rates, location cost of living, and skill demand.
      Return the prediction in JSON format:
      {
        "minSalary": number,
        "maxSalary": number,
        "currency": "USD",
        "confidence": "high/medium/low",
        "factors": ["factor1", "factor2", ...]
      }
    `;

    if (!openai) {
      return res.status(503).json({
        success: false,
        message: 'AI service is not available. Please configure OpenAI API key.',
        data: { 
          prediction: {
            minSalary: 50000,
            maxSalary: 80000,
            currency: "USD",
            confidence: "low",
            factors: ["Basic estimation without AI analysis"]
          }
        }
      });
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
    });

    const prediction = JSON.parse(completion.choices[0].message.content);

    res.json({
      success: true,
      data: { prediction }
    });
  } catch (error) {
    console.error('Salary prediction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to predict salary',
      error: error.message
    });
  }
});

// Get interview preparation tips
router.post('/interview-prep', authenticateToken, async (req, res) => {
  try {
    const { jobTitle, company, jobDescription, userSkills } = req.body;

    const prompt = `
      Provide interview preparation tips for a ${jobTitle} position at ${company}.
      
      Job Description:
      ${jobDescription}
      
      Candidate Skills:
      ${userSkills.join(', ')}
      
      Provide comprehensive preparation advice including:
      1. Technical questions to expect
      2. Behavioral questions
      3. Company-specific research
      4. Skill gaps to address
      5. Interview tips
      
      Return in JSON format:
      {
        "technicalQuestions": ["question1", "question2", ...],
        "behavioralQuestions": ["question1", "question2", ...],
        "companyResearch": ["point1", "point2", ...],
        "skillGaps": ["gap1", "gap2", ...],
        "interviewTips": ["tip1", "tip2", ...],
        "preparationTime": "estimated hours"
      }
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.4,
    });

    const preparation = JSON.parse(completion.choices[0].message.content);

    res.json({
      success: true,
      data: { preparation }
    });
  } catch (error) {
    console.error('Interview prep error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate interview preparation',
      error: error.message
    });
  }
});

// Generate job description
router.post('/generate-job-description', authenticateToken, async (req, res) => {
  try {
    const { jobTitle, company, requirements, responsibilities, benefits } = req.body;

    const prompt = `
      Generate a professional job description for a ${jobTitle} position at ${company}.
      
      Requirements: ${requirements}
      Responsibilities: ${responsibilities}
      Benefits: ${benefits}
      
      Create a comprehensive job description that includes:
      1. Company overview
      2. Job summary
      3. Key responsibilities
      4. Required qualifications
      5. Preferred qualifications
      6. Benefits and perks
      7. Application instructions
      
      Make it engaging and professional.
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.5,
    });

    const jobDescription = completion.choices[0].message.content;

    res.json({
      success: true,
      data: { jobDescription }
    });
  } catch (error) {
    console.error('Generate job description error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate job description',
      error: error.message
    });
  }
});

// Analyze job market trends
router.get('/market-trends', async (req, res) => {
  try {
    const { location, industry, skills } = req.query;

    const prompt = `
      Analyze current job market trends for:
      - Location: ${location || 'Global'}
      - Industry: ${industry || 'Technology'}
      - Skills: ${skills || 'General'}
      
      Provide insights on:
      1. Demand trends
      2. Salary trends
      3. Emerging skills
      4. Market opportunities
      5. Future outlook
      
      Return in JSON format with specific data points and trends.
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    });

    const trends = JSON.parse(completion.choices[0].message.content);

    res.json({
      success: true,
      data: { trends }
    });
  } catch (error) {
    console.error('Market trends error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze market trends',
      error: error.message
    });
  }
});

// Helper function for AI job recommendations
async function getAIRecommendations(userProfile, jobs) {
  try {
    const prompt = `
      Analyze the following user profile and job listings to provide personalized job recommendations.
      
      User Profile:
      - Skills: ${userProfile.skills}
      - Experience: ${userProfile.experience}
      - Education: ${userProfile.education}
      - Preferences: ${JSON.stringify(userProfile.preferences)}
      
      Available Jobs (first 10):
      ${jobs.slice(0, 10).map(job => `
        - ${job.title} at ${job.company.name}
          Skills: ${job.requiredSkills.map(s => s.skill.name).join(', ')}
          Salary: ${job.salary.min}-${job.salary.max} ${job.salary.currency}
          Location: ${job.location.city}, ${job.location.country}
      `).join('\n')}
      
      Rank the jobs by match score (0-100) and provide reasoning.
      Return in JSON format:
      {
        "recommendations": [
          {
            "jobId": "job_id",
            "matchScore": 85,
            "reasoning": "Strong skill match and aligned with career goals",
            "keyFactors": ["skill1", "skill2"]
          }
        ]
      }
    `;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.3,
    });

    const result = JSON.parse(completion.choices[0].message.content);
    
    // Map recommendations to actual job data
    const recommendations = result.recommendations.map(rec => {
      const job = jobs.find(j => j._id.toString() === rec.jobId);
      return {
        ...rec,
        job: job
      };
    }).filter(rec => rec.job);

    return recommendations;
  } catch (error) {
    console.error('AI recommendation error:', error);
    // Fallback to basic skill matching
    return getBasicRecommendations(userProfile, jobs);
  }
}

// Basic resume analysis function
function getBasicResumeAnalysis(resumeText) {
  const skills = [];
  const experience = [];
  const education = [];
  const achievements = [];

  // Simple keyword extraction
  const skillKeywords = ['javascript', 'python', 'react', 'node', 'mongodb', 'sql', 'html', 'css', 'java', 'c++', 'php', 'ruby', 'go', 'rust', 'swift', 'kotlin', 'typescript', 'angular', 'vue', 'express', 'django', 'flask', 'spring', 'docker', 'kubernetes', 'aws', 'azure', 'gcp', 'git', 'linux', 'agile', 'scrum'];
  
  skillKeywords.forEach(skill => {
    if (resumeText.toLowerCase().includes(skill)) {
      skills.push(skill);
    }
  });

  return {
    skills,
    experience,
    education,
    achievements
  };
}

// Fallback function for basic recommendations
function getBasicRecommendations(userProfile, jobs) {
  const userSkills = userProfile.skills.toLowerCase().split(', ');
  
  return jobs.map(job => {
    const jobSkills = job.requiredSkills.map(s => s.skill.name.toLowerCase());
    const matchingSkills = userSkills.filter(skill => 
      jobSkills.some(jobSkill => jobSkill.includes(skill) || skill.includes(jobSkill))
    );
    
    const matchScore = Math.min(100, (matchingSkills.length / jobSkills.length) * 100);
    
    return {
      jobId: job._id.toString(),
      matchScore: Math.round(matchScore),
      reasoning: `Matches ${matchingSkills.length} out of ${jobSkills.length} required skills`,
      keyFactors: matchingSkills,
      job: job
    };
  }).sort((a, b) => b.matchScore - a.matchScore).slice(0, 10);
}

module.exports = router;

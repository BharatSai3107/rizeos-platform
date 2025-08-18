const { GoogleGenerativeAI } = require('@google/generative-ai');

class AISkillsService {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const modelName = process.env.GEMINI_MODEL || "gemini-1.5-flash";
    this.model = this.genAI.getGenerativeModel({ model: modelName });
  }

  /**
   * Extract skills from job description
   */
  async extractSkillsFromJobDescription(jobDescription, maxSkills = 15) {
    try {
      const prompt = `
        Analyze the following job description and extract relevant technical skills, programming languages, frameworks, tools, and technologies.
        
        Job Description:
        ${jobDescription}
        
        Please provide:
        1. A list of ${maxSkills} most relevant skills
        2. Categorize them as: Technical Skills, Programming Languages, Frameworks, Tools, or Soft Skills
        3. For each skill, provide a confidence level (High/Medium/Low)
        4. Include any specific versions or technologies mentioned
        
        Format the response as a structured JSON object.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Try to parse JSON from the response
      try {
        const skillsData = JSON.parse(text);
        return {
          success: true,
          skills: skillsData.skills || skillsData,
          extractedText: text
        };
      } catch (parseError) {
        // If JSON parsing fails, extract skills from text
        return this.parseSkillsFromText(text, maxSkills);
      }
    } catch (error) {
      console.error('AI skills extraction failed:', error);
      return {
        success: false,
        error: error.message,
        skills: []
      };
    }
  }

  /**
   * Suggest skills based on user profile and job requirements
   */
  async suggestSkillsForUser(userSkills, jobRequirements, userExperience = 'intermediate') {
    try {
      const prompt = `
        Based on the following information, suggest additional skills that would make the user more competitive for this role:
        
        User's Current Skills: ${userSkills.join(', ')}
        Job Requirements: ${jobRequirements}
        User Experience Level: ${userExperience}
        
        Please suggest:
        1. 5-8 skills that complement their existing skills
        2. Skills that are trending in the industry
        3. Skills that would bridge any gaps in the job requirements
        4. Learning priority (High/Medium/Low) for each suggested skill
        
        Format as JSON with categories: complementary, trending, gap-fillers
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        const suggestions = JSON.parse(text);
        return {
          success: true,
          suggestions: suggestions,
          extractedText: text
        };
      } catch (parseError) {
        return this.parseSuggestionsFromText(text);
      }
    } catch (error) {
      console.error('AI skills suggestion failed:', error);
      return {
        success: false,
        error: error.message,
        suggestions: []
      };
    }
  }

  /**
   * Analyze skill compatibility between user and job
   */
  async analyzeSkillCompatibility(userSkills, jobSkills) {
    try {
      const prompt = `
        Analyze the compatibility between user skills and job requirements:
        
        User Skills: ${userSkills.join(', ')}
        Job Skills: ${jobSkills.join(', ')}
        
        Provide:
        1. Match percentage (0-100%)
        2. Strong matches (skills that align perfectly)
        3. Partial matches (skills that are related)
        4. Missing skills (skills the user lacks)
        5. Recommendations for improvement
        
        Format as JSON with detailed analysis.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        const analysis = JSON.parse(text);
        return {
          success: true,
          analysis: analysis,
          extractedText: text
        };
      } catch (parseError) {
        return this.parseAnalysisFromText(text);
      }
    } catch (error) {
      console.error('AI skill compatibility analysis failed:', error);
      return {
        success: false,
        error: error.message,
        analysis: {}
      };
    }
  }

  /**
   * Generate skill-based job recommendations
   */
  async generateSkillBasedJobRecommendations(userSkills, industry = 'technology') {
    try {
      const prompt = `
        Based on these user skills, suggest job roles and positions they would be qualified for:
        
        User Skills: ${userSkills.join(', ')}
        Industry: ${industry}
        
        Provide:
        1. 5-8 job titles that match their skill set
        2. Required skills for each job title
        3. Salary range estimates
        4. Companies that typically hire for these roles
        5. Growth opportunities in each role
        
        Format as JSON with detailed job recommendations.
      `;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        const recommendations = JSON.parse(text);
        return {
          success: true,
          recommendations: recommendations,
          extractedText: text
        };
      } catch (parseError) {
        return this.parseRecommendationsFromText(text);
      }
    } catch (error) {
      console.error('AI job recommendations failed:', error);
      return {
        success: false,
        error: error.message,
        recommendations: []
      };
    }
  }

  /**
   * Parse skills from AI text response when JSON parsing fails
   */
  parseSkillsFromText(text, maxSkills = 15) {
    const skills = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      if (skills.length >= maxSkills) break;
      
      // Extract skills from various formats
      const skillMatch = line.match(/(?:^|\s)([A-Za-z0-9+#]+(?:\s*[A-Za-z0-9+#]+)*)/);
      if (skillMatch && skillMatch[1]) {
        const skill = skillMatch[1].trim();
        if (skill.length > 2 && skill.length < 50 && !skills.includes(skill)) {
          skills.push(skill);
        }
      }
    }
    
    return {
      success: true,
      skills: skills,
      extractedText: text
    };
  }

  /**
   * Parse suggestions from AI text response
   */
  parseSuggestionsFromText(text) {
    const suggestions = {
      complementary: [],
      trending: [],
      gapFillers: []
    };
    
    // Simple parsing logic for suggestions
    const lines = text.split('\n');
    let currentCategory = 'complementary';
    
    for (const line of lines) {
      if (line.toLowerCase().includes('complementary')) currentCategory = 'complementary';
      else if (line.toLowerCase().includes('trending')) currentCategory = 'trending';
      else if (line.toLowerCase().includes('gap')) currentCategory = 'gapFillers';
      
      const skillMatch = line.match(/(?:^|\s)([A-Za-z0-9+#]+(?:\s*[A-Za-z0-9+#]+)*)/);
      if (skillMatch && skillMatch[1]) {
        const skill = skillMatch[1].trim();
        if (skill.length > 2 && skill.length < 50) {
          suggestions[currentCategory].push(skill);
        }
      }
    }
    
    return {
      success: true,
      suggestions: suggestions,
      extractedText: text
    };
  }

  /**
   * Parse analysis from AI text response
   */
  parseAnalysisFromText(text) {
    const analysis = {
      matchPercentage: 0,
      strongMatches: [],
      partialMatches: [],
      missingSkills: [],
      recommendations: []
    };
    
    // Extract percentage
    const percentageMatch = text.match(/(\d+)%/);
    if (percentageMatch) {
      analysis.matchPercentage = parseInt(percentageMatch[1]);
    }
    
    // Extract skills from text
    const lines = text.split('\n');
    for (const line of lines) {
      if (line.toLowerCase().includes('strong') || line.toLowerCase().includes('perfect')) {
        const skills = this.extractSkillsFromLine(line);
        analysis.strongMatches.push(...skills);
      } else if (line.toLowerCase().includes('partial') || line.toLowerCase().includes('related')) {
        const skills = this.extractSkillsFromLine(line);
        analysis.partialMatches.push(...skills);
      } else if (line.toLowerCase().includes('missing') || line.toLowerCase().includes('lack')) {
        const skills = this.extractSkillsFromLine(line);
        analysis.missingSkills.push(...skills);
      }
    }
    
    return {
      success: true,
      analysis: analysis,
      extractedText: text
    };
  }

  /**
   * Parse recommendations from AI text response
   */
  parseRecommendationsFromText(text) {
    const recommendations = [];
    const lines = text.split('\n');
    
    for (const line of lines) {
      if (line.toLowerCase().includes('job') || line.toLowerCase().includes('role')) {
        const jobMatch = line.match(/(?:^|\s)([A-Za-z\s]+(?:Developer|Engineer|Manager|Analyst|Specialist))/i);
        if (jobMatch && jobMatch[1]) {
          recommendations.push({
            title: jobMatch[1].trim(),
            requiredSkills: [],
            salaryRange: 'Competitive',
            companies: [],
            growthOpportunities: []
          });
        }
      }
    }
    
    return {
      success: true,
      recommendations: recommendations,
      extractedText: text
    };
  }

  /**
   * Extract skills from a single line of text
   */
  extractSkillsFromLine(line) {
    const skills = [];
    const skillPattern = /([A-Za-z0-9+#]+(?:\s*[A-Za-z0-9+#]+)*)/g;
    let match;
    
    while ((match = skillPattern.exec(line)) !== null) {
      const skill = match[1].trim();
      if (skill.length > 2 && skill.length < 50 && !skills.includes(skill)) {
        skills.push(skill);
      }
    }
    
    return skills;
  }

  /**
   * Rank a list of concrete jobs for a given user profile using Gemini
   * Returns array: [{ jobId, matchScore (0-100), reasons: string[] }]
   */
  async rankJobsForUser(userProfile, jobs) {
    try {
      const jobSummaries = jobs.slice(0, 50).map(j => ({
        id: j._id?.toString?.() || j.id,
        title: j.title,
        companyName: j.companyName,
        location: j.location,
        jobType: j.jobType,
        experience: j.experience,
        skills: Array.isArray(j.skills) ? j.skills : [],
        description: (j.description || '').slice(0, 500)
      }));

      const prompt = `You are a job-matching assistant. Given a user's profile and a list of open jobs, score each job from 0 to 100 for suitability. Consider skills overlap, experience level, job type, and location fit. Return STRICT JSON with this shape:
{
  "matches": [
    { "jobId": "<id>", "matchScore": 0-100, "reasons": ["reason1", "reason2"] }
  ]
}

User Profile:
Skills: ${userProfile.skills?.join(', ') || ''}
Headline: ${userProfile.headline || ''}
Experience: ${(userProfile.experience||[]).map(e => `${e.title} at ${e.company}`).join(', ')}
Preferred roles: ${(userProfile.jobPreferences?.desiredRoles||[]).join(', ')}
Preferred locations: ${(userProfile.jobPreferences?.preferredLocations||[]).join(', ')}

Jobs:
${JSON.stringify(jobSummaries, null, 2)}
`;

      const result = await this.model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      try {
        const parsed = JSON.parse(text);
        const matches = Array.isArray(parsed.matches) ? parsed.matches : [];
        return { success: true, matches };
      } catch (parseErr) {
        // Fallback: simple keyword-based matching
        const userSkills = (userProfile.skills || []).map(s => s.toLowerCase());
        const matches = jobSummaries.map(j => {
          const jobSkills = (j.skills || []).map(s => (s || '').toLowerCase());
          const overlap = userSkills.filter(s => jobSkills.some(js => js.includes(s) || s.includes(js)));
          const matchScore = Math.min(100, Math.round((overlap.length / Math.max(1, jobSkills.length)) * 100));
          return { jobId: j.id, matchScore, reasons: overlap.slice(0, 5) };
        }).sort((a,b) => b.matchScore - a.matchScore).slice(0, 10);
        return { success: true, matches, extractedText: text };
      }
    } catch (error) {
      console.error('AI job ranking failed:', error);
      return { success: false, error: error.message, matches: [] };
    }
  }
}

module.exports = new AISkillsService();

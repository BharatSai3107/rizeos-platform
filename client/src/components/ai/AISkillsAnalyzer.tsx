import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Brain, 
  Search, 
  Lightbulb, 
  Target, 
  TrendingUp, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Sparkles
} from 'lucide-react';

interface Skill {
  name: string;
  category: string;
  confidence: string;
  priority?: string;
}

interface SkillSuggestion {
  complementary: string[];
  trending: string[];
  gapFillers: string[];
}

interface AISkillsAnalyzerProps {
  onSkillsExtracted?: (skills: Skill[]) => void;
}

const AISkillsAnalyzer: React.FC<AISkillsAnalyzerProps> = ({ onSkillsExtracted }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [extractedSkills, setExtractedSkills] = useState<Skill[]>([]);
  const [skillSuggestions, setSkillSuggestions] = useState<SkillSuggestion | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'extract' | 'suggest' | 'analyze'>('extract');

  const analyzeJobDescription = async () => {
    if (!jobDescription.trim()) {
      setError('Please enter a job description');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/ai-skills/extract-from-job', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          jobDescription: jobDescription.trim(),
          maxSkills: 15
        })
      });

      const data = await response.json();

      if (data.success) {
        setExtractedSkills(data.data.skills || []);
        setSkillSuggestions(null);
        onSkillsExtracted?.(data.data.skills || []);
      } else {
        setError(data.message || 'Failed to analyze job description');
      }
    } catch (err) {
      setError('Failed to connect to AI service');
      console.error('AI analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getSkillSuggestions = async () => {
    if (!extractedSkills.length) {
      setError('Please extract skills from a job description first');
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch('http://localhost:5000/api/ai-skills/suggest-for-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          userSkills: extractedSkills.map(skill => skill.name),
          jobRequirements: jobDescription,
          userExperience: 'intermediate'
        })
      });

      const data = await response.json();

      if (data.success) {
        setSkillSuggestions(data.data.suggestions);
      } else {
        setError(data.message || 'Failed to get skill suggestions');
      }
    } catch (err) {
      setError('Failed to connect to AI service');
      console.error('AI suggestions error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'technical skills':
        return 'bg-blue-500/20 text-blue-300 border-blue-500/30';
      case 'programming languages':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'frameworks':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'tools':
        return 'bg-orange-500/20 text-orange-300 border-orange-500/30';
      case 'soft skills':
        return 'bg-pink-500/20 text-pink-300 border-pink-500/30';
      default:
        return 'bg-gray-500/20 text-gray-300 border-gray-500/30';
    }
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence.toLowerCase()) {
      case 'high':
        return 'text-green-400';
      case 'medium':
        return 'text-yellow-400';
      case 'low':
        return 'text-red-400';
      default:
        return 'text-gray-400';
    }
  };

  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
          <Brain className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-white">AI Skills Analyzer</h3>
          <p className="text-gray-400 text-sm">Powered by Gemini 2.0 Flash</p>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-white/5 rounded-lg p-1">
        <button
          onClick={() => setActiveTab('extract')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'extract'
              ? 'bg-blue-500 text-white'
              : 'text-gray-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <Search className="w-4 h-4 inline mr-2" />
          Extract Skills
        </button>
        <button
          onClick={() => setActiveTab('suggest')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'suggest'
              ? 'bg-green-500 text-white'
              : 'text-gray-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <Lightbulb className="w-4 h-4 inline mr-2" />
          Get Suggestions
        </button>
        <button
          onClick={() => setActiveTab('analyze')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
            activeTab === 'analyze'
              ? 'bg-purple-500 text-white'
              : 'text-gray-400 hover:text-white hover:bg-white/10'
          }`}
        >
          <Target className="w-4 h-4 inline mr-2" />
          Analyze Profile
        </button>
      </div>

      {/* Extract Skills Tab */}
      {activeTab === 'extract' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div>
            <label className="block text-gray-300 text-sm mb-2">
              Job Description
            </label>
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here to extract relevant skills..."
              rows={6}
              className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <button
            onClick={analyzeJobDescription}
            disabled={isAnalyzing || !jobDescription.trim()}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Analyzing with AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                <span>Extract Skills with AI</span>
              </>
            )}
          </button>

          {error && (
            <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-3 flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-red-400" />
              <span className="text-red-400">{error}</span>
            </div>
          )}

          {extractedSkills.length > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white/5 rounded-lg p-4 border border-white/20"
            >
              <h4 className="text-white font-semibold mb-3 flex items-center">
                <CheckCircle className="w-5 h-5 text-green-400 mr-2" />
                Extracted Skills ({extractedSkills.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {extractedSkills.map((skill, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-lg border ${getCategoryColor(skill.category)}`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{skill.name}</span>
                      <span className={`text-xs ${getConfidenceColor(skill.confidence)}`}>
                        {skill.confidence}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 mt-1">
                      {skill.category}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Get Suggestions Tab */}
      {activeTab === 'suggest' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          {extractedSkills.length === 0 ? (
            <div className="text-center py-8">
              <Lightbulb className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-400 mb-4">
                Extract skills from a job description first to get personalized suggestions
              </p>
              <button
                onClick={() => setActiveTab('extract')}
                className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
              >
                Go to Extract Skills
              </button>
            </div>
          ) : (
            <>
              <div className="bg-white/5 rounded-lg p-4 border border-white/20">
                <h4 className="text-white font-semibold mb-3">Current Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {extractedSkills.map((skill, index) => (
                    <span
                      key={index}
                      className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30"
                    >
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={getSkillSuggestions}
                disabled={isAnalyzing}
                className="w-full bg-gradient-to-r from-green-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-teal-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Getting AI Suggestions...</span>
                  </>
                ) : (
                  <>
                    <TrendingUp className="w-5 h-5" />
                    <span>Get Skill Suggestions</span>
                  </>
                )}
              </button>

              {skillSuggestions && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4"
                >
                  {/* Complementary Skills */}
                  {skillSuggestions.complementary.length > 0 && (
                    <div className="bg-white/5 rounded-lg p-4 border border-white/20">
                      <h5 className="text-white font-semibold mb-3 flex items-center">
                        <CheckCircle className="w-5 h-5 text-green-400 mr-2" />
                        Complementary Skills
                      </h5>
                      <div className="flex flex-wrap gap-2">
                        {skillSuggestions.complementary.map((skill, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-sm border border-green-500/30"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Trending Skills */}
                  {skillSuggestions.trending.length > 0 && (
                    <div className="bg-white/5 rounded-lg p-4 border border-white/20">
                      <h5 className="text-white font-semibold mb-3 flex items-center">
                        <TrendingUp className="w-5 h-5 text-orange-400 mr-2" />
                        Trending Skills
                      </h5>
                      <div className="flex flex-wrap gap-2">
                        {skillSuggestions.trending.map((skill, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-orange-500/20 text-orange-300 rounded-full text-sm border border-orange-500/30"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Gap Fillers */}
                  {skillSuggestions.gapFillers.length > 0 && (
                    <div className="bg-white/5 rounded-lg p-4 border border-white/20">
                      <h5 className="text-white font-semibold mb-3 flex items-center">
                        <Target className="w-5 h-5 text-purple-400 mr-2" />
                        Skills to Bridge Gaps
                      </h5>
                      <div className="flex flex-wrap gap-2">
                        {skillSuggestions.gapFillers.map((skill, index) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm border border-purple-500/30"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </>
          )}
        </motion.div>
      )}

      {/* Analyze Profile Tab */}
      {activeTab === 'analyze' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-8"
        >
          <Target className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h4 className="text-white font-semibold mb-2">Profile Analysis</h4>
          <p className="text-gray-400 mb-4">
            Get comprehensive analysis of your profile and skill gaps
          </p>
          <button
            onClick={() => setActiveTab('extract')}
            className="bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 transition-colors"
          >
            Start with Skill Extraction
          </button>
        </motion.div>
      )}
    </div>
  );
};

export default AISkillsAnalyzer;

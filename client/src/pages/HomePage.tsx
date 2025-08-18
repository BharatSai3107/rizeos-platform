import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  Search, 
  Users, 
  Briefcase, 
  Zap, 
  ArrowRight,
  Play,
  TrendingUp,
  Award,
  Code,
  Database,
  Cpu,
  Wallet,
  User,
  Mail,
  MapPin,
  Building,
  Star,
  CheckCircle
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';

const HomePage: React.FC = () => {
  const [currentFeature, setCurrentFeature] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [showQuickEdit, setShowQuickEdit] = useState(false);
  const [quickEditData, setQuickEditData] = useState({
    headline: '',
    location: '',
    bio: ''
  });
  const [showSuccessMessage, setShowSuccessMessage] = useState<string | null>(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Initialize quick edit data when modal opens
  useEffect(() => {
    if (showQuickEdit && user) {
      setQuickEditData({
        headline: user.headline || '',
        location: user.location || '',
        bio: user.bio || ''
      });
    }
  }, [showQuickEdit, user]);

  const features = [
    {
      icon: <Search className="w-8 h-8" />,
      title: "AI-Powered Job Matching",
      description: "Advanced algorithms match you with the perfect opportunities based on your skills, experience, and preferences.",
      color: "from-blue-500 to-purple-600"
    },
    {
      icon: <Users className="w-8 h-8" />,
      title: "Professional Networking",
      description: "Connect with industry leaders, mentors, and peers to expand your professional network and career opportunities.",
      color: "from-green-500 to-teal-600"
    },
    {
      icon: <Wallet className="w-8 h-8" />,
      title: "Web3 Integration",
      description: "Blockchain-based skill verification, tokenized achievements, and decentralized identity management.",
      color: "from-orange-500 to-red-600"
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: "Real-time Collaboration",
      description: "Live chat, video calls, and collaborative tools to work seamlessly with teams across the globe.",
      color: "from-purple-500 to-pink-600"
    }
  ];

  const stats = [
    { number: "50K+", label: "Active Users", icon: <Users className="w-6 h-6" /> },
    { number: "10K+", label: "Job Postings", icon: <Briefcase className="w-6 h-6" /> },
    { number: "95%", label: "Success Rate", icon: <TrendingUp className="w-6 h-6" /> },
    { number: "500+", label: "Companies", icon: <Award className="w-6 h-6" /> }
  ];

  const technologies = [
    { name: "React", icon: <Code className="w-6 h-6" />, color: "text-blue-500" },
    { name: "Node.js", icon: <Database className="w-6 h-6" />, color: "text-green-500" },
    { name: "AI/ML", icon: <Cpu className="w-6 h-6" />, color: "text-purple-500" },
    { name: "Web3", icon: <Wallet className="w-6 h-6" />, color: "text-orange-500" }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % features.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [features.length]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Helmet>
        <title>RizeOS - Next-Generation Job & Networking Portal</title>
        <meta name="description" content="AI-powered job matching, Web3 integration, and professional networking platform" />
      </Helmet>

      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center space-x-2"
            >
              <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">RizeOS</span>
            </motion.div>

            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className="text-gray-300 hover:text-white transition-colors">Features</a>
              <a href="#about" className="text-gray-300 hover:text-white transition-colors">About</a>
              <a href="#contact" className="text-gray-300 hover:text-white transition-colors">Contact</a>
            </div>

            <div className="flex items-center space-x-4">
              {user ? (
                <>
                  <span className="text-gray-300">Welcome, {user.firstName}!</span>
                  <Link 
                    to="/dashboard"
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
                  >
                    Dashboard
                  </Link>
                  <Link 
                    to="/profile"
                    className="bg-gradient-to-r from-green-500 to-teal-600 text-white px-6 py-2 rounded-lg hover:from-green-600 hover:to-teal-700 transition-all duration-300 transform hover:scale-105"
                  >
                    Edit Profile
                  </Link>
                  <Link 
                    to="/jobs"
                    className="bg-gradient-to-r from-orange-500 to-red-600 text-white px-6 py-2 rounded-lg hover:from-orange-600 hover:to-red-700 transition-all duration-300 transform hover:scale-105"
                  >
                    Browse Jobs
                  </Link>
                  {user.userType === 'company' && (
                    <>
                      <Link 
                        to="/app/recruiter/post-job"
                        className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-6 py-2 rounded-lg hover:from-purple-600 hover:to-pink-700 transition-all duration-300 transform hover:scale-105"
                      >
                        Post Job
                      </Link>
                      <Link 
                        to="/app/recruiter/my-jobs"
                        className="bg-gradient-to-r from-indigo-500 to-blue-600 text-white px-6 py-2 rounded-lg hover:from-indigo-600 hover:to-blue-700 transition-all duration-300 transform hover:scale-105"
                      >
                        My Jobs
                      </Link>
                    </>
                  )}
                  <button 
                    onClick={() => {
                      if (window.confirm('Are you sure you want to logout?')) {
                        logout();
                        setShowSuccessMessage('Successfully logged out!');
                        setTimeout(() => {
                          setShowSuccessMessage(null);
                        }, 3000);
                        // Redirect to homepage after logout
                        navigate('/');
                      }
                    }}
                    className="text-gray-300 hover:text-white transition-colors cursor-pointer"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link 
                    to="/login"
                    className="text-gray-300 hover:text-white transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link 
                    to="/register"
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
              The Future of
              <span className="block bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Professional Networking
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
              AI-powered job matching, Web3 integration, and real-time collaboration. 
              Discover opportunities that match your skills and aspirations.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
              {user ? (
                <>
                  <Link 
                    to="/dashboard"
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link 
                    to="/profile"
                    className="bg-gradient-to-r from-green-500 to-teal-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-green-600 hover:to-teal-700 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
                  >
                    <span>Edit Profile</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link 
                    to="/jobs"
                    className="bg-gradient-to-r from-purple-500 to-pink-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-purple-600 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
                  >
                    <span>Browse Jobs</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  {user.userType === 'company' && (
                    <Link 
                      to="/app/recruiter/post-job"
                      className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
                    >
                      <span>Post a Job</span>
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link 
                    to="/register"
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
                  >
                    <span>Start Your Journey</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                  <Link 
                    to="/login"
                    className="bg-gradient-to-r from-green-500 to-teal-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-green-600 hover:to-teal-700 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
                  >
                    <span>Sign In</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </>
              )}
            </div>
            
            {/* Demo Button */}
        
            
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-center"
              >
                <div className="w-12 h-12 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-blue-400" />
                </div>
                <div className="text-2xl font-bold text-white">50K+</div>
                <div className="text-gray-400 text-sm">Active Users</div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-center"
              >
                <div className="w-12 h-12 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Briefcase className="w-6 h-6 text-green-400" />
                </div>
                <div className="text-2xl font-bold text-white">10K+</div>
                <div className="text-gray-400 text-sm">Job Postings</div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="text-center"
              >
                <div className="w-12 h-12 bg-purple-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <TrendingUp className="w-6 h-6 text-purple-400" />
                </div>
                <div className="text-2xl font-bold text-white">95%</div>
                <div className="text-gray-400 text-sm">Success Rate</div>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="text-center"
              >
                <div className="w-12 h-12 bg-orange-500/20 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Award className="w-6 h-6 text-orange-400" />
                </div>
                <div className="text-2xl font-bold text-white">500+</div>
                <div className="text-gray-400 text-sm">Companies</div>
              </motion.div>
            </div>
          </motion.div>

          {/* Demo Video Modal */}
          {isVideoPlaying && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setIsVideoPlaying(false)}
            >
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-4xl w-full">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-white">RizeOS Platform Demo</h3>
                  <button
                    onClick={() => setIsVideoPlaying(false)}
                    className="text-gray-400 hover:text-white text-2xl"
                  >
                    ×
                  </button>
                </div>
                <div className="aspect-video bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-lg border border-white/20 overflow-hidden relative">
                  {/* Interactive Platform Demo */}
                  <div className="absolute inset-0">
                    {/* Demo Navigation Bar */}
                    <div className="bg-black/40 backdrop-blur-sm border-b border-white/20 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded"></div>
                          <span className="text-white font-semibold">RizeOS Demo</span>
                        </div>
                        <div className="flex items-center space-x-4 text-sm text-gray-300">
                          <span>Dashboard</span>
                          <span>Jobs</span>
                          <span>Profile</span>
                          <span>Network</span>
                        </div>
                      </div>
                    </div>
                    
                    {/* Demo Content Area */}
                    <div className="p-6 h-full">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                        {/* Left Side - Dashboard Preview */}
                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
                          <h5 className="text-white font-semibold mb-4 flex items-center">
                            <User className="w-4 h-4 mr-2" />
                            Welcome, John Doe
                          </h5>
                          <div className="space-y-3">
                            <div className="bg-blue-500/20 rounded p-3 border border-blue-500/30">
                              <div className="text-blue-300 text-sm font-medium">Recommended Jobs</div>
                              <div className="text-white text-xs mt-1">5 new matches found</div>
                            </div>
                            <div className="bg-green-500/20 rounded p-3 border border-green-500/30">
                              <div className="text-green-300 text-sm font-medium">Network Activity</div>
                              <div className="text-white text-xs mt-1">3 new connections</div>
                            </div>
                            <div className="bg-purple-500/20 rounded p-3 border border-purple-500/30">
                              <div className="text-purple-300 text-sm font-medium">Skill Insights</div>
                              <div className="text-white text-xs mt-1">React trending +15%</div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Right Side - Job Matching */}
                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
                          <h5 className="text-white font-semibold mb-4 flex items-center">
                            <Search className="w-4 h-4 mr-2" />
                            AI Job Matching
                          </h5>
                          <div className="space-y-3">
                            <div className="bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded p-3 border border-white/20">
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="text-white font-medium text-sm">Senior React Developer</div>
                                  <div className="text-gray-400 text-xs">TechCorp • $120k-150k</div>
                                </div>
                                <div className="text-green-400 text-xs">95% Match</div>
                              </div>
                            </div>
                            <div className="bg-gradient-to-r from-green-500/20 to-teal-500/20 rounded p-3 border border-white/20">
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="text-white font-medium text-sm">Full Stack Engineer</div>
                                  <div className="text-gray-400 text-xs">StartupXYZ • $100k-130k</div>
                                </div>
                                <div className="text-green-400 text-xs">92% Match</div>
                              </div>
                            </div>
                            <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded p-3 border border-white/20">
                              <div className="flex items-center justify-between">
                                <div>
                                  <div className="text-white font-medium text-sm">DevOps Engineer</div>
                                  <div className="text-gray-400 text-xs">CloudTech • $110k-140k</div>
                                </div>
                                <div className="text-yellow-400 text-xs">88% Match</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                                             {/* Bottom Action Bar */}
                       <div className="absolute bottom-4 left-6 right-6">
                         <div className="bg-black/40 backdrop-blur-sm rounded-lg p-3 border border-white/20">
                           <div className="flex items-center justify-between">
                             <div className="flex items-center space-x-4">
                               <button className="bg-blue-500 text-white px-4 py-2 rounded text-sm hover:bg-blue-600 transition-colors">
                                 Apply Now
                               </button>
                               <button className="bg-green-500 text-white px-4 py-2 rounded text-sm hover:bg-green-600 transition-colors">
                                 Connect
                               </button>
                               <button className="bg-purple-500 text-white px-4 py-2 rounded text-sm hover:bg-purple-600 transition-colors">
                                 Save Job
                               </button>
                             </div>
                             <div className="text-gray-400 text-sm">
                               <span className="text-green-400">●</span> Live Demo
                             </div>
                           </div>
                         </div>
                       </div>
                       
                       {/* Demo Completion CTA */}
                       <motion.div 
                         initial={{ opacity: 0, y: 20 }}
                         animate={{ opacity: 1, y: 0 }}
                         transition={{ delay: 3 }}
                         className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black/60 backdrop-blur-md rounded-2xl p-6 border border-white/20 text-center"
                       >
                         <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                           <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 20 20">
                             <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                           </svg>
                         </div>
                         <h4 className="text-xl font-bold text-white mb-2">Ready to Get Started?</h4>
                         <p className="text-gray-300 mb-4">Join thousands of professionals using RizeOS</p>
                         <div className="flex space-x-3">
                           <button 
                             onClick={() => setIsVideoPlaying(false)}
                             className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300"
                           >
                             Start Now
                           </button>
                           <button 
                             onClick={() => setIsVideoPlaying(false)}
                             className="bg-white/10 text-white px-6 py-3 rounded-lg border border-white/20 hover:bg-white/20 transition-all duration-300"
                           >
                             Learn More
                           </button>
                         </div>
                       </motion.div>
                    </div>
                  </div>
                  
                  {/* Floating Elements with Animation */}
                  <motion.div 
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1 }}
                    className="absolute top-20 right-6 bg-green-500/20 backdrop-blur-sm rounded-lg p-3 border border-green-500/30"
                  >
                    <div className="text-green-300 text-sm flex items-center">
                      <span className="mr-2">🎯</span>
                      AI Match Found!
                    </div>
                  </motion.div>
                  <motion.div 
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 2 }}
                    className="absolute top-32 left-6 bg-blue-500/20 backdrop-blur-sm rounded-lg p-3 border border-blue-500/30"
                  >
                    <div className="text-blue-300 text-sm flex items-center">
                      <span className="mr-2">💬</span>
                      New Message
                    </div>
                  </motion.div>
                  
                  {/* Animated Progress Bar */}
                  <div className="absolute bottom-20 left-6 right-6">
                    <div className="bg-black/40 backdrop-blur-sm rounded-full p-1 border border-white/20">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: "100%" }}
                        transition={{ duration: 3, ease: "easeInOut" }}
                        className="bg-gradient-to-r from-blue-500 to-purple-600 h-2 rounded-full"
                      ></motion.div>
                    </div>
                    <div className="text-center mt-2">
                      <span className="text-gray-400 text-sm">Demo Progress</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Stats */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 mt-20"
          >
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex items-center justify-center mb-2 text-blue-400">
                  {stat.icon}
                </div>
                <div className="text-3xl md:text-4xl font-bold text-white mb-1">
                  {stat.number}
                </div>
                <div className="text-gray-400">{stat.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Revolutionary Features
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Experience the next generation of professional networking with cutting-edge technology
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* Feature Display */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
              className="relative h-96 bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-8 border border-white/10"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-purple-500/10 rounded-2xl"></div>
              <div className="relative z-10 h-full flex items-center justify-center">
                <div className="text-center">
                  <div className={`w-16 h-16 bg-gradient-to-r ${features[currentFeature].color} rounded-2xl flex items-center justify-center mb-6 mx-auto`}>
                    <div className="text-white">
                      {features[currentFeature].icon}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-4">
                    {features[currentFeature].title}
                  </h3>
                  <p className="text-gray-300">
                    {features[currentFeature].description}
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Feature List */}
            <div className="space-y-6">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className={`p-6 rounded-xl border transition-all duration-300 cursor-pointer ${
                    currentFeature === index 
                      ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 border-blue-500/50' 
                      : 'bg-slate-800/50 border-white/10 hover:border-white/20'
                  }`}
                  onClick={() => setCurrentFeature(index)}
                >
                  <div className="flex items-start space-x-4">
                    <div className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                      <div className="text-white">
                        {feature.icon}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-white mb-2">
                        {feature.title}
                      </h3>
                      <p className="text-gray-300">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-black/20">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Built with Modern Technology
            </h2>
            <p className="text-xl text-gray-300">
              Cutting-edge stack for optimal performance and scalability
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {technologies.map((tech, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center p-6 bg-slate-800/50 rounded-xl border border-white/10 hover:border-white/20 transition-all duration-300"
              >
                <div className={`w-16 h-16 mx-auto mb-4 ${tech.color}`}>
                  {tech.icon}
                </div>
                <h3 className="text-xl font-semibold text-white">{tech.name}</h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Transform Your Career?
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              Join thousands of professionals who are already using RizeOS to advance their careers
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              {user ? (
                <Link 
                  to="/dashboard"
                  className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
                >
                  Go to Dashboard
                </Link>
              ) : (
              <Link 
                to="/register"
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
              >
                Get Started Free
              </Link>
              )}
              <Link 
                to="/jobs"
                className="border border-white/20 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:bg-white/10 transition-all duration-300"
              >
                Browse Jobs
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quick Profile Summary for Logged-in Users */}
      {user && (
        <section className="py-16 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20"
            >
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-3xl font-bold text-white">Your Profile Summary</h2>
                <Link 
                  to="/profile"
                  className="bg-gradient-to-r from-green-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-teal-700 transition-all duration-300 transform hover:scale-105 flex items-center space-x-2"
                >
                  <span>Edit Full Profile</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <User className="w-5 h-5 text-blue-400" />
                    <div>
                      <p className="text-gray-400 text-sm">Name</p>
                      <p className="text-white font-medium">{user.firstName} {user.lastName}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5 text-green-400" />
                    <div>
                      <p className="text-gray-400 text-sm">Email</p>
                      <p className="text-white font-medium">{user.email}</p>
                    </div>
                  </div>
                  
                  {user.headline && (
                    <div className="flex items-center space-x-3">
                      <Briefcase className="w-5 h-5 text-purple-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Headline</p>
                        <p className="text-white font-medium">{user.headline}</p>
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  {user.location && (
                    <div className="flex items-center space-x-3">
                      <MapPin className="w-5 h-5 text-orange-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Location</p>
                        <p className="text-white font-medium">{user.location}</p>
                      </div>
                    </div>
                  )}
                  
                  {user.companyName && (
                    <div className="flex items-center space-x-3">
                      <Building className="w-5 h-5 text-red-400" />
                      <div>
                        <p className="text-gray-400 text-sm">Company</p>
                        <p className="text-white font-medium">{user.companyName}</p>
                      </div>
                    </div>
                  )}
                  
                  <div className="flex items-center space-x-3">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <div>
                      <p className="text-gray-400 text-sm">Profile Status</p>
                      <p className="text-green-400 font-medium">Active</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-8 pt-6 border-t border-white/10">
                <div className="flex flex-wrap gap-3">
                  <Link 
                    to="/jobs"
                    className="bg-blue-500/20 text-blue-300 px-4 py-2 rounded-lg border border-blue-500/30 hover:bg-blue-500/30 transition-colors"
                  >
                    🔍 Browse Jobs
                  </Link>
                  <button 
                    onClick={() => setShowQuickEdit(true)}
                    className="bg-green-500/20 text-green-300 px-4 py-2 rounded-lg border border-green-500/30 hover:bg-green-500/30 transition-colors"
                  >
                    ⚡ Quick Edit
                  </button>
                  <Link 
                    to="/profile"
                    className="bg-green-500/20 text-green-300 px-4 py-2 rounded-lg border border-green-500/30 hover:bg-green-500/30 transition-colors"
                  >
                    ✏️ Edit Skills
                  </Link>
                  <Link 
                    to="/dashboard"
                    className="bg-purple-500/20 text-purple-300 px-4 py-2 rounded-lg border border-purple-500/30 hover:bg-purple-500/30 transition-colors"
                  >
                    📊 View Stats
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                  <Zap className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-white">RizeOS</span>
              </div>
              <p className="text-gray-400">
                The future of professional networking and job discovery.
              </p>
            </div>
            
            <div>
              <h3 className="text-white font-semibold mb-4">Platform</h3>
              <ul className="space-y-2 text-gray-400">
                <li><button className="hover:text-white transition-colors text-left w-full">Jobs</button></li>
                <li><button className="hover:text-white transition-colors text-left w-full">Network</button></li>
                <li><button className="hover:text-white transition-colors text-left w-full">Skills</button></li>
                <li><button className="hover:text-white transition-colors text-left w-full">Analytics</button></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-white font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-gray-400">
                <li><button className="hover:text-white transition-colors text-left w-full">About</button></li>
                <li><button className="hover:text-white transition-colors text-left w-full">Careers</button></li>
                <li><button className="hover:text-white transition-colors text-left w-full">Blog</button></li>
                <li><button className="hover:text-white transition-colors text-left w-full">Contact</button></li>
              </ul>
            </div>
            
            <div>
              <h3 className="text-white font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><button className="hover:text-white transition-colors text-left w-full">Help Center</button></li>
                <li><button className="hover:text-white transition-colors text-left w-full">Privacy Policy</button></li>
                <li><button className="hover:text-white transition-colors text-left w-full">Terms of Service</button></li>
                <li><button className="hover:text-white transition-colors text-left w-full">Security</button></li>
              </ul>
            </div>
          </div>
          
          <div className="mt-8 pt-8 border-t border-white/10 text-center text-gray-400">
            <p>&copy; 2024 RizeOS. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Demo Video Modal */}
      {isVideoPlaying && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setIsVideoPlaying(false)}
        >
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-4xl w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-white">RizeOS Platform Demo</h3>
              <button
                onClick={() => setIsVideoPlaying(false)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>
            <div className="aspect-video bg-gradient-to-br from-blue-500/20 to-purple-600/20 rounded-lg flex items-center justify-center border border-white/20">
              <div className="text-center text-white">
                <Play className="w-16 h-16 mx-auto mb-4 text-blue-400" />
                <p className="text-xl mb-2">Demo Video Coming Soon!</p>
                <p className="text-gray-300">Experience the full RizeOS platform walkthrough</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Quick Edit Modal */}
      {showQuickEdit && user && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowQuickEdit(false)}
        >
          <div 
            className="bg-white/10 backdrop-blur-md rounded-2xl p-8 max-w-2xl w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-white">Quick Edit Profile</h3>
              <button
                onClick={() => setShowQuickEdit(false)}
                className="text-gray-400 hover:text-white text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-gray-300 text-sm mb-2">Headline</label>
                <input
                  type="text"
                  value={quickEditData.headline}
                  onChange={(e) => setQuickEditData(prev => ({ ...prev, headline: e.target.value }))}
                  placeholder="e.g., Senior React Developer"
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-gray-300 text-sm mb-2">Location</label>
                <input
                  type="text"
                  value={quickEditData.location}
                  onChange={(e) => setQuickEditData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g., Bangalore, India"
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <div>
                <label className="block text-gray-300 text-sm mb-2">Bio</label>
                <textarea
                  value={quickEditData.bio}
                  onChange={(e) => setQuickEditData(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell us about yourself..."
                  rows={3}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
              
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowQuickEdit(false)}
                  className="flex-1 bg-gray-500/20 text-gray-300 px-6 py-3 rounded-lg border border-gray-500/30 hover:bg-gray-500/30 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    // Save the changes
                    setShowQuickEdit(false);
                    setShowSuccessMessage('Profile updated successfully!');
                    
                    // Hide success message after 3 seconds
                    setTimeout(() => {
                      setShowSuccessMessage(null);
                    }, 3000);
                    
                    // In a real app, you would call an API here
                    console.log('Quick edit data:', quickEditData);
                  }}
                  className="flex-1 bg-gradient-to-r from-green-500 to-teal-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-teal-700 transition-all duration-300"
                >
                  Save Changes
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Success Message */}
      {showSuccessMessage && (
        <motion.div
          initial={{ opacity: 0, y: -50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -50 }}
          className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center space-x-2"
        >
          <CheckCircle className="w-5 h-5" />
          <span>{showSuccessMessage}</span>
        </motion.div>
      )}
    </div>
  );
};

export default HomePage;



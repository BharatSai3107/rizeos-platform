import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { 
  Briefcase, 
  Building, 
  MapPin, 
  DollarSign, 
  Calendar,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Info
} from 'lucide-react';
import WalletPayment from '../components/payments/WalletPayment';
import { useAuth } from '../contexts/AuthContext';

const PostJobPage: React.FC = () => {
  const { user } = useAuth();
  const [showPayment, setShowPayment] = useState(false);
  const [jobDetails, setJobDetails] = useState({
    title: '',
    companyName: '',
    location: '',
    type: 'full-time',
    experience: 'mid-level',
    salary: '',
    description: '',
    requirements: '',
    benefits: ''
  });

  const handleJobDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (jobDetails.title && jobDetails.companyName) {
      setShowPayment(true);
    }
  };

  const handlePaymentSuccess = (data: any) => {
    console.log('Job posting paid via wallet:', data);
  };

  const handlePaymentError = (error: string) => {
    console.error('Wallet payment failed:', error);
  };

  const handleCancel = () => {
    setShowPayment(false);
  };

  if (user?.userType !== 'company') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
        <div className="max-w-3xl mx-auto text-center text-white">
          This page is only available for company/recruiter accounts.
        </div>
      </div>
    );
  }

  if (showPayment) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <button
              onClick={handleCancel}
              className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors mb-4"
            >
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Job Details</span>
            </button>
            <h1 className="text-3xl font-bold text-white">Complete Job Posting</h1>
            <p className="text-gray-400 mt-2">Choose your posting tier and complete payment</p>
          </div>
          
          <WalletPayment
            jobDetails={jobDetails}
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
            onCancel={handleCancel}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 py-12 px-4">
      <Helmet>
        <title>Post a Job - RizeOS Platform</title>
        <meta name="description" content="Post your job opening and reach thousands of qualified candidates with RizeOS Platform" />
      </Helmet>

      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/"
            className="flex items-center space-x-2 text-gray-400 hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <h1 className="text-3xl font-bold text-white mb-2">Post a Job Opening</h1>
          <p className="text-gray-400">Reach thousands of qualified candidates with our AI-powered job matching platform</p>
        </div>

        {/* Job Details Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/20"
        >
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Job Information</h2>
              <p className="text-gray-400 text-sm">Fill in the details about your job opening</p>
            </div>
          </div>

          <form onSubmit={handleJobDetailsSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-300 text-sm mb-2">
                  Job Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Senior React Developer"
                  value={jobDetails.title}
                  onChange={(e) => setJobDetails(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">
                  Company Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., TechCorp Inc."
                  value={jobDetails.companyName}
                  onChange={(e) => setJobDetails(prev => ({ ...prev, companyName: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">
                  Location <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Bangalore, India"
                  value={jobDetails.location}
                  onChange={(e) => setJobDetails(prev => ({ ...prev, location: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">Job Type</label>
                <select
                  value={jobDetails.type}
                  onChange={(e) => setJobDetails(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="full-time">Full Time</option>
                  <option value="part-time">Part Time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                  <option value="freelance">Freelance</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">Experience Level</label>
                <select
                  value={jobDetails.experience}
                  onChange={(e) => setJobDetails(prev => ({ ...prev, experience: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="entry-level">Entry Level</option>
                  <option value="mid-level">Mid Level</option>
                  <option value="senior">Senior</option>
                  <option value="lead">Lead</option>
                  <option value="executive">Executive</option>
                </select>
              </div>

              <div>
                <label className="block text-gray-300 text-sm mb-2">Salary Range</label>
                <input
                  type="text"
                  placeholder="e.g., $80K - $120K or Competitive"
                  value={jobDetails.salary}
                  onChange={(e) => setJobDetails(prev => ({ ...prev, salary: e.target.value }))}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Job Description */}
            <div>
              <label className="block text-gray-300 text-sm mb-2">
                Job Description <span className="text-red-400">*</span>
              </label>
              <textarea
                required
                placeholder="Describe the role, responsibilities, and what you're looking for..."
                value={jobDetails.description}
                onChange={(e) => setJobDetails(prev => ({ ...prev, description: e.target.value }))}
                rows={6}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {/* Requirements */}
            <div>
              <label className="block text-gray-300 text-sm mb-2">Requirements & Skills</label>
              <textarea
                placeholder="List the required skills, qualifications, and experience..."
                value={jobDetails.requirements}
                onChange={(e) => setJobDetails(prev => ({ ...prev, requirements: e.target.value }))}
                rows={4}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {/* Benefits */}
            <div>
              <label className="block text-gray-300 text-sm mb-2">Benefits & Perks</label>
              <textarea
                placeholder="Describe the benefits, perks, and why candidates should join your company..."
                value={jobDetails.benefits}
                onChange={(e) => setJobDetails(prev => ({ ...prev, benefits: e.target.value }))}
                rows={4}
                className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={!jobDetails.title.trim() || !jobDetails.companyName.trim()}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-blue-600 hover:to-purple-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                <Briefcase className="w-5 h-5" />
                <span>Continue to Payment & Posting</span>
              </button>
            </div>
          </form>
        </motion.div>

        {/* Information Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8 bg-blue-500/10 backdrop-blur-sm rounded-2xl p-6 border border-blue-500/20"
        >
          <div className="flex items-start space-x-3">
            <Info className="w-6 h-6 text-blue-400 mt-1 flex-shrink-0" />
            <div>
              <h3 className="text-white font-semibold mb-2">Why Post Jobs on RizeOS?</h3>
              <ul className="space-y-2 text-gray-300 text-sm">
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span>AI-powered candidate matching for better hires</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span>Reach thousands of qualified professionals</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span>Advanced analytics and insights</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span>Multiple posting tiers to fit your budget</span>
                </li>
                <li className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-400" />
                  <span>Priority support and featured placement options</span>
                </li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default PostJobPage;

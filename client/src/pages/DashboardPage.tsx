import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  User,
  Briefcase,
  Users,
  Star,
  TrendingUp,
  MapPin,
  Building,
  Edit3
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="text-white">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <div className="flex space-x-3">
          {user?.userType === 'company' ? (
            <Link 
              to="/app/recruiter/post-job" 
              className="flex items-center space-x-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Briefcase className="w-4 h-4" />
              <span>Post Job</span>
            </Link>
          ) : (
            <Link 
              to="/app/seeker/profile" 
              className="flex items-center space-x-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Profile</span>
            </Link>
          )}
        </div>
      </div>

      {/* Profile Summary Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 mb-8"
      >
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white">
              {user?.firstName} {user?.lastName}
            </h2>
            <p className="text-gray-300 text-lg">{user?.headline || 'Professional'}</p>
            <div className="flex items-center space-x-4 mt-2 text-sm text-gray-400">
              {user?.location && (
                <div className="flex items-center space-x-1">
                  <MapPin className="w-4 h-4" />
                  <span>{user.location}</span>
                </div>
              )}
              {user?.companyName && (
                <div className="flex items-center space-x-1">
                  <Building className="w-4 h-4" />
                  <span>{user.companyName}</span>
                </div>
              )}
            </div>
          </div>
          <Link 
            to="/profile" 
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            View Full Profile →
          </Link>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 hover:border-white/40 transition-all duration-300 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Job Applications</p>
              <p className="text-2xl font-bold text-purple-400">12</p>
            </div>
            <Briefcase className="w-8 h-8 text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 hover:border-white/40 transition-all duration-300 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Connections</p>
              <p className="text-2xl font-bold text-blue-400">45</p>
            </div>
            <Users className="w-8 h-8 text-blue-400 group-hover:scale-110 transition-transform" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 hover:border-white/40 transition-all duration-300 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Skills</p>
              <p className="text-2xl font-bold text-green-400">8</p>
            </div>
            <Star className="w-8 h-8 text-green-400 group-hover:scale-110 transition-transform" />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="bg-white/10 backdrop-blur-md rounded-lg p-6 border border-white/20 hover:border-white/40 transition-all duration-300 cursor-pointer group"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Profile Views</p>
              <p className="text-2xl font-bold text-yellow-400">47</p>
            </div>
            <TrendingUp className="w-8 h-8 text-yellow-400 group-hover:scale-110 transition-transform" />
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.5 }}
        className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
      >
        <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link 
            to="/jobs" 
            className="flex items-center space-x-3 p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/30 transition-all duration-300 group"
          >
            <Briefcase className="w-6 h-6 text-blue-400 group-hover:scale-110 transition-transform" />
            <div>
              <h4 className="text-white font-medium">Browse Jobs</h4>
              <p className="text-gray-400 text-sm">Find new opportunities</p>
            </div>
          </Link>

          <Link 
            to="/profile" 
            className="flex items-center space-x-3 p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/30 transition-all duration-300 group"
          >
            <Edit3 className="w-6 h-6 text-green-400 group-hover:scale-110 transition-transform" />
            <div>
              <h4 className="text-white font-medium">Update Profile</h4>
              <p className="text-gray-400 text-sm">Edit skills & information</p>
            </div>
          </Link>

          <Link 
            to="/post-job" 
            className="flex items-center space-x-3 p-4 bg-white/5 rounded-lg border border-white/10 hover:border-white/30 transition-all duration-300 group"
          >
            <Briefcase className="w-6 h-6 text-purple-400 group-hover:scale-110 transition-transform" />
            <div>
              <h4 className="text-white font-medium">Post Job</h4>
              <p className="text-gray-400 text-sm">Hire talent</p>
            </div>
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default DashboardPage;

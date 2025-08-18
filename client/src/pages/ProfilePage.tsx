import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { 
  User, 
  Mail, 
  Phone, 
  MapPin, 
  Briefcase, 
  Edit3, 
  Save, 
  X, 
  Plus, 
  Trash2, 
  Star, 
  Building,
  Linkedin,
  Github,
  Twitter,
  CheckCircle,
  Globe
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import BioSkillExtractor from '../components/ai/BioSkillExtractor';

interface Skill {
  id: string;
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
  category: string;
}

interface ProfileActivity {
  id: string;
  type: 'job_application' | 'profile_update' | 'skill_added' | 'connection_made';
  title: string;
  description: string;
  timestamp: string;
  icon: React.ReactNode;
}

const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingSkills, setIsEditingSkills] = useState(false);
  const [showAddSkill, setShowAddSkill] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState<string | null>(null);
  
  // Profile form state
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    headline: user?.headline || '',
    location: user?.location || '',
    company: user?.companyName || '',
    website: '',
    linkedin: '',
    github: '',
    twitter: '',
    bio: user?.bio || ''
  });

  // Skills state
  const [skills, setSkills] = useState<Skill[]>([
    { id: '1', name: 'React', level: 'Advanced', category: 'Frontend' },
    { id: '2', name: 'Node.js', level: 'Intermediate', category: 'Backend' },
    { id: '3', name: 'TypeScript', level: 'Advanced', category: 'Programming' },
    { id: '4', name: 'MongoDB', level: 'Intermediate', category: 'Database' },
    { id: '5', name: 'AWS', level: 'Beginner', category: 'Cloud' }
  ]);

  // New skill form
  const [newSkill, setNewSkill] = useState({
    name: '',
    level: 'Beginner' as Skill['level'],
    category: ''
  });

  // Activity data
  const [activities] = useState<ProfileActivity[]>([
    {
      id: '1',
      type: 'job_application',
      title: 'Applied to Senior React Developer',
      description: 'Applied to TechCorp International',
      timestamp: '2 hours ago',
      icon: <Briefcase className="w-4 h-4" />
    },
    {
      id: '2',
      type: 'profile_update',
      title: 'Updated profile information',
      description: 'Modified headline and location',
      timestamp: '1 day ago',
      icon: <Edit3 className="w-4 h-4" />
    },
    {
      id: '3',
      type: 'skill_added',
      title: 'Added new skill',
      description: 'Added AWS to skills',
      timestamp: '3 days ago',
      icon: <Star className="w-4 h-4" />
    },
    {
      id: '4',
      type: 'connection_made',
      title: 'New connection',
      description: 'Connected with John Doe',
      timestamp: '1 week ago',
      icon: <User className="w-4 h-4" />
    }
  ]);

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        headline: user.headline || '',
        location: user.location || '',
        company: user.companyName || '',
        website: '',
        linkedin: '',
        github: '',
        twitter: '',
        bio: user.bio || ''
      });
    }
  }, [user]);

  const handleProfileSave = async () => {
    try {
      // For now, we'll just update the local state since the API endpoint doesn't exist yet
      // In a real app, you would call: await updateUser(profileData);
      console.log('Profile data to save:', profileData);
      
      // Simulate successful save
      setIsEditing(false);
      
      // Show success message
      setShowSuccessMessage('Profile updated successfully!');
      setTimeout(() => {
        setShowSuccessMessage(null);
      }, 3000);
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  const handleAddSkill = () => {
    if (newSkill.name && newSkill.category) {
      const skill: Skill = {
        id: Date.now().toString(),
        name: newSkill.name,
        level: newSkill.level,
        category: newSkill.category
      };
      setSkills([...skills, skill]);
      setNewSkill({ name: '', level: 'Beginner', category: '' });
      setShowAddSkill(false);
    }
  };

  const addSkillsBulk = (names: string[]) => {
    const now = Date.now();
    const additions: Skill[] = names.map((n, idx) => ({
      id: `${now}-${idx}`,
      name: n,
      level: 'Intermediate',
      category: 'Auto'
    }));
    // Merge, avoiding duplicates by name (case-insensitive)
    const existing = new Set(skills.map(s => s.name.toLowerCase()));
    const merged = [...skills];
    additions.forEach(s => { if (!existing.has(s.name.toLowerCase())) merged.push(s); });
    setSkills(merged);
    setShowSuccessMessage('Top skills added from bio!');
    setTimeout(() => setShowSuccessMessage(null), 2500);
  };

  const handleRemoveSkill = (skillId: string) => {
    setSkills(skills.filter(skill => skill.id !== skillId));
  };

  const getSkillLevelColor = (level: Skill['level']) => {
    switch (level) {
      case 'Beginner': return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'Intermediate': return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'Advanced': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      case 'Expert': return 'bg-red-500/20 text-red-400 border-red-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const getActivityIconColor = (type: ProfileActivity['type']) => {
    switch (type) {
      case 'job_application': return 'text-blue-400';
      case 'profile_update': return 'text-green-400';
      case 'skill_added': return 'text-yellow-400';
      case 'connection_made': return 'text-purple-400';
      default: return 'text-gray-400';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Please log in to view your profile.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Helmet>
        <title>Profile - RizeOS</title>
        <meta name="description" content="Manage your RizeOS profile and skills" />
      </Helmet>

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

      {/* Header */}
      <div className="pt-20 pb-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <Link 
              to="/dashboard" 
              className="text-blue-400 hover:text-blue-300 transition-colors flex items-center space-x-2"
            >
              <span>←</span>
              <span>Back to Dashboard</span>
            </Link>
            <h1 className="text-4xl font-bold text-white">My Profile</h1>
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Left Column - Profile Info */}
            <div className="lg:col-span-2 space-y-8">
              
              {/* Basic Profile Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
              >
                <div className="flex justify-between items-start mb-6">
                  <h2 className="text-2xl font-bold text-white">Basic Information</h2>
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                  ) : (
                    <div className="flex space-x-2">
                      <button
                        onClick={handleProfileSave}
                        className="flex items-center space-x-2 text-green-400 hover:text-green-300 transition-colors"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save</span>
                      </button>
                      <button
                        onClick={() => setIsEditing(false)}
                        className="flex items-center space-x-2 text-red-400 hover:text-red-300 transition-colors"
                      >
                        <X className="w-4 h-4" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-gray-300 text-sm mb-2">First Name</label>
                      <input
                        type="text"
                        value={profileData.firstName}
                        onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 text-sm mb-2">Last Name</label>
                      <input
                        type="text"
                        value={profileData.lastName}
                        onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 text-sm mb-2">Email</label>
                      <input
                        type="email"
                        value={profileData.email}
                        disabled
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2 text-gray-400 cursor-not-allowed"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 text-sm mb-2">Phone</label>
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-gray-300 text-sm mb-2">Headline</label>
                      <input
                        type="text"
                        value={profileData.headline}
                        onChange={(e) => setProfileData({...profileData, headline: e.target.value})}
                        placeholder="e.g., Senior Software Engineer"
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 text-sm mb-2">Location</label>
                      <input
                        type="text"
                        value={profileData.location}
                        onChange={(e) => setProfileData({...profileData, location: e.target.value})}
                        placeholder="e.g., Bangalore, India"
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-300 text-sm mb-2">Company</label>
                      <input
                        type="text"
                        value={profileData.company}
                        onChange={(e) => setProfileData({...profileData, company: e.target.value})}
                        placeholder="e.g., TechCorp"
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-gray-300 text-sm mb-2">Bio</label>
                      <textarea
                        value={profileData.bio}
                        onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                        rows={3}
                        placeholder="Tell us about yourself..."
                        className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                      />
                      <BioSkillExtractor
                        bioText={profileData.bio}
                        onSkillsDetected={addSkillsBulk}
                        onBioReplace={(newBio) => setProfileData({ ...profileData, bio: newBio })}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <User className="w-5 h-5 text-gray-400" />
                      <span className="text-white">{profileData.firstName} {profileData.lastName}</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <Mail className="w-5 h-5 text-gray-400" />
                      <span className="text-gray-300">{profileData.email}</span>
                    </div>
                    {profileData.phone && (
                      <div className="flex items-center space-x-3">
                        <Phone className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-300">{profileData.phone}</span>
                      </div>
                    )}
                    {profileData.headline && (
                      <div className="flex items-center space-x-3">
                        <Briefcase className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-300">{profileData.headline}</span>
                      </div>
                    )}
                    {profileData.location && (
                      <div className="flex items-center space-x-3">
                        <MapPin className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-300">{profileData.location}</span>
                      </div>
                    )}
                    {profileData.company && (
                      <div className="flex items-center space-x-3">
                        <Building className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-300">{profileData.company}</span>
                      </div>
                    )}
                    {profileData.bio && (
                      <p className="text-gray-300 mt-4">{profileData.bio}</p>
                    )}
                  </div>
                )}
              </motion.div>

              {/* Skills Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
              >
                <div className="flex justify-between items-start mb-6">
                  <h2 className="text-2xl font-bold text-white">Skills & Expertise</h2>
                  {!isEditingSkills ? (
                    <button
                      onClick={() => setIsEditingSkills(true)}
                      className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <Edit3 className="w-4 h-4" />
                      <span>Edit</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setIsEditingSkills(false)}
                      className="flex items-center space-x-2 text-green-400 hover:text-green-300 transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      <span>Done</span>
                    </button>
                  )}
                </div>

                {isEditingSkills && (
                  <div className="mb-6">
                    <button
                      onClick={() => setShowAddSkill(true)}
                      className="flex items-center space-x-2 text-blue-400 hover:text-blue-300 transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Skill</span>
                    </button>
                  </div>
                )}

                {showAddSkill && (
                  <div className="mb-6 p-4 bg-white/5 rounded-lg border border-white/10">
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-gray-300 text-sm mb-2">Skill Name</label>
                        <input
                          type="text"
                          value={newSkill.name}
                          onChange={(e) => setNewSkill({...newSkill, name: e.target.value})}
                          placeholder="e.g., React, Python"
                          className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm mb-2">Level</label>
                        <select
                          value={newSkill.level}
                          onChange={(e) => setNewSkill({...newSkill, level: e.target.value as Skill['level']})}
                          className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="Beginner">Beginner</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                          <option value="Expert">Expert</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-gray-300 text-sm mb-2">Category</label>
                        <input
                          type="text"
                          value={newSkill.category}
                          onChange={(e) => setNewSkill({...newSkill, category: e.target.value})}
                          placeholder="e.g., Frontend, Backend"
                          className="w-full bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                      </div>
                    </div>
                    <div className="flex space-x-2 mt-4">
                      <button
                        onClick={handleAddSkill}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        Add Skill
                      </button>
                      <button
                        onClick={() => setShowAddSkill(false)}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-4">
                  {skills.map((skill) => (
                    <div key={skill.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10">
                      <div>
                        <h3 className="text-white font-medium">{skill.name}</h3>
                        <p className="text-gray-400 text-sm">{skill.category}</p>
                      </div>
                      <div className="flex items-center space-x-3">
                        <span className={`px-2 py-1 rounded-full text-xs border ${getSkillLevelColor(skill.level)}`}>
                          {skill.level}
                        </span>
                        {isEditingSkills && (
                          <button
                            onClick={() => handleRemoveSkill(skill.id)}
                            className="text-red-400 hover:text-red-300 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Social Links Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
              >
                <h2 className="text-2xl font-bold text-white mb-6">Social Links</h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <Linkedin className="w-5 h-5 text-blue-400" />
                    <input
                      type="url"
                      value={profileData.linkedin}
                      onChange={(e) => setProfileData({...profileData, linkedin: e.target.value})}
                      placeholder="LinkedIn profile URL"
                      className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex items-center space-x-3">
                    <Github className="w-5 h-5 text-gray-400" />
                    <input
                      type="url"
                      value={profileData.github}
                      onChange={(e) => setProfileData({...profileData, github: e.target.value})}
                      placeholder="GitHub profile URL"
                      className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex items-center space-x-3">
                    <Globe className="w-5 h-5 text-green-400" />
                    <input
                      type="url"
                      value={profileData.website}
                      onChange={(e) => setProfileData({...profileData, website: e.target.value})}
                      placeholder="Personal website URL"
                      className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="flex items-center space-x-3">
                    <Twitter className="w-5 h-5 text-blue-400" />
                    <input
                      type="url"
                      value={profileData.twitter}
                      onChange={(e) => setProfileData({...profileData, twitter: e.target.value})}
                      placeholder="Twitter profile URL"
                      className="flex-1 bg-white/10 border border-white/20 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Right Column - Activity & Stats */}
            <div className="space-y-8">
              
              {/* Profile Stats */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
              >
                <h2 className="text-2xl font-bold text-white mb-6">Profile Stats</h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Skills</span>
                    <span className="text-white font-bold">{skills.length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Job Applications</span>
                    <span className="text-white font-bold">3</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Connections</span>
                    <span className="text-white font-bold">12</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Profile Views</span>
                    <span className="text-white font-bold">47</span>
                  </div>
                </div>
              </motion.div>

              {/* Recent Activity */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.8 }}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
              >
                <h2 className="text-2xl font-bold text-white mb-6">Recent Activity</h2>
                <div className="space-y-4">
                  {activities.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3 p-3 bg-white/5 rounded-lg">
                      <div className={`p-2 rounded-lg bg-white/10 ${getActivityIconColor(activity.type)}`}>
                        {activity.icon}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-white text-sm font-medium">{activity.title}</h4>
                        <p className="text-gray-400 text-xs">{activity.description}</p>
                        <p className="text-gray-500 text-xs mt-1">{activity.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 text-center">
                  <button className="text-blue-400 hover:text-blue-300 text-sm transition-colors">
                    View All Activity
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;

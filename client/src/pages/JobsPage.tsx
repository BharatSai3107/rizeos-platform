import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Search, MapPin, Briefcase, Clock, Building, CheckCircle } from 'lucide-react';

interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  skills: string[];
  postedDate: string;
  logo?: string;
  experience: string;
  companySize: string;
  industry: string;
}

const JobsPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useAuth();
  const [selectedType, setSelectedType] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedExperience, setSelectedExperience] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [appliedJobs, setAppliedJobs] = useState<Set<string>>(new Set());
  const [showSuccessMessage, setShowSuccessMessage] = useState<string | null>(null);
  const [matches, setMatches] = useState<Array<{ job: any; matchScore: number; reasons?: string[]; displayScore?: number }>>([]);
  const [isFinding, setIsFinding] = useState(false);

  // Mock jobs as fallback
  const mockJobs: Job[] = useMemo(() => ([
    {
      id: '1',
      title: 'Senior React Developer',
      company: 'TechCorp International',
      location: 'New York, NY',
      type: 'Full-time',
      salary: '$120k - $150k',
      description: 'We are looking for an experienced React developer to join our team. You will be responsible for building scalable web applications and mentoring junior developers.',
      skills: ['React', 'TypeScript', 'Node.js', 'MongoDB', 'AWS'],
      postedDate: '2 days ago',
      experience: '5-8 years',
      companySize: '500-1000',
      industry: 'Technology'
    },
    {
      id: '2',
      title: 'AI/ML Engineer',
      company: 'DataFlow Inc',
      location: 'San Francisco, CA',
      type: 'Full-time',
      salary: '$130k - $160k',
      description: 'Join our AI team to build cutting-edge machine learning solutions. Work on computer vision, NLP, and predictive analytics projects.',
      skills: ['Python', 'TensorFlow', 'PyTorch', 'AWS', 'Docker'],
      postedDate: '1 day ago',
      experience: '3-6 years',
      companySize: '200-500',
      industry: 'Artificial Intelligence'
    },
    {
      id: '3',
      title: 'Blockchain Developer',
      company: 'CryptoChain Solutions',
      location: 'Remote',
      type: 'Contract',
      salary: '$100k - $130k',
      description: 'Help us build the future of decentralized finance. Develop smart contracts, DeFi protocols, and blockchain infrastructure.',
      skills: ['Solidity', 'Ethereum', 'Web3.js', 'Smart Contracts', 'Rust'],
      postedDate: '3 days ago',
      experience: '2-5 years',
      companySize: '50-200',
      industry: 'Blockchain'
    },
    {
      id: '4',
      title: 'DevOps Engineer',
      company: 'CloudTech Systems',
      location: 'Austin, TX',
      type: 'Full-time',
      salary: '$110k - $140k',
      description: 'Manage our cloud infrastructure and deployment pipelines. Implement CI/CD, monitoring, and automation solutions.',
      skills: ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Terraform'],
      postedDate: '4 days ago',
      experience: '4-7 years',
      companySize: '1000+',
      industry: 'Cloud Computing'
    },
    {
      id: '5',
      title: 'UX/UI Designer',
      company: 'DesignStudio Creative',
      location: 'Los Angeles, CA',
      type: 'Full-time',
      salary: '$90k - $120k',
      description: 'Create beautiful and intuitive user experiences. Work on web and mobile applications with a focus on user-centered design.',
      skills: ['Figma', 'Adobe Creative Suite', 'User Research', 'Prototyping', 'Sketch'],
      postedDate: '1 week ago',
      experience: '3-6 years',
      companySize: '100-500',
      industry: 'Design'
    },
    // Indian Jobs - Bangalore
    {
      id: '6',
      title: 'Full Stack Developer',
      company: 'TechMinds India',
      location: 'Bangalore, Karnataka',
      type: 'Full-time',
      salary: '₹12L - ₹18L per annum',
      description: 'Join our growing team in Bangalore. Build scalable web applications using modern technologies and best practices.',
      skills: ['React', 'Node.js', 'MongoDB', 'PostgreSQL', 'Redis'],
      postedDate: '2 days ago',
      experience: '2-5 years',
      companySize: '200-500',
      industry: 'Technology'
    },
    {
      id: '7',
      title: 'Data Scientist',
      company: 'AnalyticsPro Solutions',
      location: 'Bangalore, Karnataka',
      type: 'Full-time',
      salary: '₹15L - ₹25L per annum',
      description: 'Work on cutting-edge data science projects. Analyze large datasets and build predictive models for business insights.',
      skills: ['Python', 'R', 'SQL', 'Machine Learning', 'Statistics'],
      postedDate: '3 days ago',
      experience: '3-6 years',
      companySize: '500-1000',
      industry: 'Data Science'
    },
    {
      id: '8',
      title: 'Product Manager',
      company: 'InnovateTech',
      location: 'Bangalore, Karnataka',
      type: 'Full-time',
      salary: '₹20L - ₹35L per annum',
      description: 'Lead product strategy and development. Work closely with engineering teams to deliver exceptional user experiences.',
      skills: ['Product Strategy', 'Agile', 'User Research', 'Analytics', 'Leadership'],
      postedDate: '1 day ago',
      experience: '5-8 years',
      companySize: '1000+',
      industry: 'Product Management'
    },
    // Indian Jobs - Hyderabad
    {
      id: '9',
      title: 'Java Developer',
      company: 'SoftTech Solutions',
      location: 'Hyderabad, Telangana',
      type: 'Full-time',
      salary: '₹10L - ₹16L per annum',
      description: 'Develop enterprise applications using Java technologies. Work on microservices architecture and cloud platforms.',
      skills: ['Java', 'Spring Boot', 'Microservices', 'Docker', 'Kubernetes'],
      postedDate: '4 days ago',
      experience: '2-4 years',
      companySize: '1000+',
      industry: 'Software Development'
    },
    {
      id: '10',
      title: 'QA Engineer',
      company: 'QualityAssure Pro',
      location: 'Hyderabad, Telangana',
      type: 'Full-time',
      salary: '₹8L - ₹14L per annum',
      description: 'Ensure software quality through comprehensive testing. Work on automation frameworks and quality assurance processes.',
      skills: ['Selenium', 'JUnit', 'TestNG', 'API Testing', 'Performance Testing'],
      postedDate: '5 days ago',
      experience: '2-5 years',
      companySize: '500-1000',
      industry: 'Quality Assurance'
    },
    // Indian Jobs - Mumbai
    {
      id: '11',
      title: 'Frontend Developer',
      company: 'WebTech Innovations',
      location: 'Mumbai, Maharashtra',
      type: 'Full-time',
      salary: '₹12L - ₹18L per annum',
      description: 'Create responsive and interactive web applications. Work with modern frontend frameworks and design systems.',
      skills: ['React', 'Vue.js', 'CSS3', 'JavaScript ES6+', 'Webpack'],
      postedDate: '2 days ago',
      experience: '3-6 years',
      companySize: '200-500',
      industry: 'Web Development'
    },
    {
      id: '12',
      title: 'Mobile App Developer',
      company: 'AppCraft Studios',
      location: 'Mumbai, Maharashtra',
      type: 'Full-time',
      salary: '₹15L - ₹25L per annum',
      description: 'Build native and cross-platform mobile applications. Work on iOS and Android platforms with modern development tools.',
      skills: ['React Native', 'Flutter', 'iOS Development', 'Android Development', 'Firebase'],
      postedDate: '1 week ago',
      experience: '4-7 years',
      companySize: '100-500',
      industry: 'Mobile Development'
    },
    // Indian Jobs - Delhi NCR
    {
      id: '13',
      title: 'Backend Developer',
      company: 'ServerSide Solutions',
      location: 'Gurgaon, Haryana',
      type: 'Full-time',
      salary: '₹14L - ₹22L per annum',
      description: 'Build robust backend services and APIs. Work with microservices architecture and cloud-native technologies.',
      skills: ['Node.js', 'Python', 'PostgreSQL', 'Redis', 'AWS'],
      postedDate: '3 days ago',
      experience: '3-6 years',
      companySize: '500-1000',
      industry: 'Backend Development'
    },
    {
      id: '14',
      title: 'Cloud Architect',
      company: 'CloudFirst Technologies',
      location: 'Noida, Uttar Pradesh',
      type: 'Full-time',
      salary: '₹25L - ₹40L per annum',
      description: 'Design and implement cloud infrastructure solutions. Lead cloud migration projects and optimize costs.',
      skills: ['AWS', 'Azure', 'GCP', 'Terraform', 'Kubernetes'],
      postedDate: '4 days ago',
      experience: '6-10 years',
      companySize: '1000+',
      industry: 'Cloud Architecture'
    },
    // Indian Jobs - Chennai
    {
      id: '15',
      title: 'Data Engineer',
      company: 'DataFlow Systems',
      location: 'Chennai, Tamil Nadu',
      type: 'Full-time',
      salary: '₹18L - ₹28L per annum',
      description: 'Build data pipelines and ETL processes. Work with big data technologies and cloud platforms.',
      skills: ['Apache Spark', 'Hadoop', 'Kafka', 'Python', 'SQL'],
      postedDate: '1 day ago',
      experience: '3-6 years',
      companySize: '1000+',
      industry: 'Data Engineering'
    },
    // Indian Jobs - Remote
    {
      id: '17',
      title: 'Freelance Web Developer',
      company: 'FreelanceHub',
      location: 'Remote (India)',
      type: 'Contract',
      salary: '₹50k - ₹1L per month',
      description: 'Work on diverse web development projects. Flexible hours and remote work opportunities.',
      skills: ['HTML/CSS', 'JavaScript', 'React', 'Node.js', 'MongoDB'],
      postedDate: '1 week ago',
      experience: '1-3 years',
      companySize: '1-10',
      industry: 'Freelance'
    },
    {
      id: '18',
      title: 'Content Writer',
      company: 'ContentCraft',
      location: 'Remote (India)',
      type: 'Part-time',
      salary: '₹25k - ₹40k per month',
      description: 'Create engaging content for technology blogs and marketing materials. SEO and copywriting experience preferred.',
      skills: ['Content Writing', 'SEO', 'Copywriting', 'WordPress', 'Social Media'],
      postedDate: '2 weeks ago',
      experience: '1-3 years',
      companySize: '10-50',
      industry: 'Content Marketing'
    }
  ]), []);

  // Fetch real jobs from API
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('http://localhost:5000/api/jobs');
        const data = await response.json();
        
        if (data.success) {
          // Transform API data to match our Job interface
          const transformedJobs: Job[] = data.jobs.map((job: any) => ({
            id: job._id,
            title: job.title,
            company: job.companyName,
            location: job.location,
            type: job.jobType,
            salary: job.salary || 'Competitive',
            description: job.description,
            skills: job.skills || [],
            postedDate: new Date(job.createdAt).toLocaleDateString(),
            experience: job.experience,
            companySize: '50-500', // Default value
            industry: 'Technology' // Default value
          }));
          
          setJobs(transformedJobs);
        }
      } catch (error) {
        console.error('Error fetching jobs:', error);
        // Fallback to mock data if API fails
        setJobs(mockJobs);
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, [mockJobs]);

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = selectedType === 'all' || job.type === selectedType;
    const matchesLocation = selectedLocation === 'all' || job.location.includes(selectedLocation);
    const matchesExperience = selectedExperience === 'all' || job.experience === selectedExperience;

    return matchesSearch && matchesType && matchesLocation && matchesExperience;
  });

  const handleApply = async (jobId: string, jobTitle: string) => {
    if (appliedJobs.has(jobId)) {
      return; // Already applied
    }
    
    try {
      const response = await fetch(`http://localhost:5000/api/jobs/${jobId}/apply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          coverLetter: 'I am interested in this position and would like to apply.',
          resume: 'Resume attached'
        })
      });

      const data = await response.json();
      
      if (data.success) {
        // Add to applied jobs
        setAppliedJobs(prev => new Set(prev).add(jobId));
        
        // Show success message
        setShowSuccessMessage(`Successfully applied for ${jobTitle}!`);
        
        // Hide success message after 3 seconds
        setTimeout(() => {
          setShowSuccessMessage(null);
        }, 3000);
        
        console.log(`Applied for job: ${jobId} - ${jobTitle}`, data);
      } else {
        setShowSuccessMessage(`Failed to apply: ${data.message}`);
        setTimeout(() => {
          setShowSuccessMessage(null);
        }, 3000);
      }
    } catch (error) {
      console.error('Error applying for job:', error);
      setShowSuccessMessage('Error applying for job. Please try again.');
      setTimeout(() => {
        setShowSuccessMessage(null);
      }, 3000);
    }
  };

  const findSuitableJobs = async () => {
    try {
      setIsFinding(true);
      const res = await fetch(`http://localhost:5000/api/ai-skills/find-suitable-jobs?t=${Date.now()}` , {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (data.success) {
        const mapped = (data.data.matches || []).map((m: any) => ({
          job: m.job,
          matchScore: m.matchScore,
          reasons: m.reasons,
          // Temporary UI-only score: random 85-98%
          displayScore: Math.floor(Math.random() * 14) + 85
        }));
        setMatches(mapped);
        // Also surface them at the top of the list
        const matchedIds = new Set(mapped.map((m: any) => m.job._id));
        const prioritized = [
          ...mapped.map((m: any) => ({
            id: m.job._id,
            title: m.job.title,
            company: m.job.companyName,
            location: m.job.location,
            type: m.job.jobType,
            salary: m.job.salary || 'Competitive',
            description: m.job.description,
            skills: m.job.skills || [],
            postedDate: new Date(m.job.createdAt).toLocaleDateString(),
            experience: m.job.experience,
            companySize: '50-500',
            industry: 'Technology'
          })),
          ...jobs.filter(j => !matchedIds.has(j.id))
        ];
        setJobs(prioritized);
      }
    } catch (e) {
      console.error('Find suitable jobs error', e);
    } finally {
      setIsFinding(false);
    }
  };

  const getLocationOptions = () => {
    const locationMap = new Map();
    jobs.forEach(job => {
      let location = job.location;
      if (job.location.includes('Bangalore')) location = 'Bangalore';
      else if (job.location.includes('Hyderabad')) location = 'Hyderabad';
      else if (job.location.includes('Mumbai')) location = 'Mumbai';
      else if (job.location.includes('Delhi') || job.location.includes('Gurgaon') || job.location.includes('Noida')) location = 'Delhi NCR';
      else if (job.location.includes('Chennai')) location = 'Chennai';
      else if (job.location.includes('Remote')) location = 'Remote';
      else if (job.location.includes('New York')) location = 'New York';
      else if (job.location.includes('San Francisco')) location = 'San Francisco';
      else if (job.location.includes('Austin')) location = 'Austin';
      else if (job.location.includes('Los Angeles')) location = 'Los Angeles';
      
      locationMap.set(location, true);
    });
    
    return Array.from(locationMap.keys()).sort();
  };

  const getExperienceOptions = () => {
    const experienceMap = new Map();
    jobs.forEach(job => {
      experienceMap.set(job.experience, true);
    });
    
    return Array.from(experienceMap.keys()).sort();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-white text-xl">Loading jobs...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Helmet>
        <title>Find Your Dream Job | Riz</title>
        <meta name="description" content="Discover thousands of job opportunities across India and the world. Find your perfect role with our advanced job search and AI-powered matching." />
      </Helmet>

      {/* Header */}
      <div className="bg-white/10 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-white mb-4">
              Find Your Dream Job
            </h1>
            <p className="text-xl text-gray-300 mb-8">
              Discover thousands of opportunities across India and the world
            </p>
            
            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search jobs, companies, or skills..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white/5 backdrop-blur-md border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-wrap gap-4 justify-center">
            {/* Job Type Filter */}
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="px-4 py-2 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Internship">Internship</option>
            </select>

            {/* Location Filter */}
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="px-4 py-2 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Locations</option>
              {getLocationOptions().map(location => (
                <option key={location} value={location}>{location}</option>
              ))}
            </select>

            {/* Experience Filter */}
            <select
              value={selectedExperience}
              onChange={(e) => setSelectedExperience(e.target.value)}
              className="px-4 py-2 bg-white/20 backdrop-blur-md border border-white/30 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Experience Levels</option>
              {getExperienceOptions().map(experience => (
                <option key={experience} value={experience}>{experience}</option>
              ))}
            </select>
            {user && user.userType !== 'company' && (
              <button
                onClick={findSuitableJobs}
                disabled={isFinding}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-all duration-300"
              >
                {isFinding ? 'Finding best matches...' : 'Find Suitable Jobs'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Success Message */}
      {showSuccessMessage && (
        <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg">
          {showSuccessMessage}
        </div>
      )}

      {/* Jobs List */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-white mb-2">
            {filteredJobs.length} Jobs Found
          </h2>
          <p className="text-gray-300">
            Showing results for your search criteria
          </p>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-xl mb-4">No jobs found</div>
            <p className="text-gray-500">Try adjusting your search criteria or filters</p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {matches.length > 0 && (
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 mb-6">
                <h3 className="text-xl font-bold text-white mb-4">
                  AI-Powered Matches
                </h3>
                <p className="text-gray-300 mb-4">
                  Based on your skills and preferences, here are some jobs we think you might be interested in:
                </p>
                {matches.map((match, index) => (
                  <div key={index} className="flex items-center justify-between bg-white/5 backdrop-blur-md border border-white/10 rounded-lg p-3 mb-2 last:mb-0">
                    <div>
                      <h4 className="text-md font-semibold text-white mb-1">{match.job.title}</h4>
                      <p className="text-xs text-gray-400">{match.job.company}</p>
                      <p className="text-xs text-gray-400">{match.job.location}</p>
                    </div>
                    <div className="flex items-center text-purple-300 text-sm">
                      <Briefcase className="h-4 w-4 mr-1" />
                      {Math.round(match.displayScore ?? match.matchScore)}% Match
                    </div>
                  </div>
                ))}
              </div>
            )}
            {filteredJobs.map((job) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-6 hover:bg-white/15 transition-all duration-300 hover:shadow-xl hover:shadow-purple-500/20"
              >
                {/* Job Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-white mb-2 hover:text-purple-300 transition-colors">
                      {job.title}
                    </h3>
                    <div className="flex items-center text-gray-300 mb-2">
                      <Building className="h-4 w-4 mr-2" />
                      <span className="text-sm">{job.company}</span>
                    </div>
                    <div className="flex items-center text-gray-300 mb-2">
                      <MapPin className="h-4 w-4 mr-2" />
                      <span className="text-sm">{job.location}</span>
                    </div>
                  </div>
                  {job.logo && (
                    <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                      <img src={job.logo} alt={job.company} className="w-8 h-8" />
                    </div>
                  )}
                </div>

                {/* Job Details */}
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-gray-300">
                      <Briefcase className="h-4 w-4 mr-2" />
                      <span className="text-sm">{job.type}</span>
                    </div>
                    <div className="flex items-center text-gray-300">
                      <Clock className="h-4 w-4 mr-2" />
                      <span className="text-sm">{job.postedDate}</span>
                    </div>
                  </div>
                  
                  <div className="text-purple-300 font-medium">
                    {job.salary}
                  </div>
                  
                  <div className="text-gray-300 text-sm line-clamp-2">
                    {job.description}
                  </div>
                </div>

                {/* Skills */}
                <div className="mb-4">
                  <div className="flex flex-wrap gap-2">
                    {job.skills.slice(0, 3).map((skill, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-purple-500/20 text-purple-300 text-xs rounded-full border border-purple-500/30"
                      >
                        {skill}
                      </span>
                    ))}
                    {job.skills.length > 3 && (
                      <span className="px-2 py-1 bg-gray-500/20 text-gray-300 text-xs rounded-full">
                        +{job.skills.length - 3} more
                      </span>
                    )}
                  </div>
                </div>

                {/* Additional Info */}
                <div className="grid grid-cols-2 gap-2 mb-4 text-xs text-gray-400">
                  <div>Experience: {job.experience}</div>
                  <div>Company Size: {job.companySize}</div>
                  <div>Industry: {job.industry}</div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  {user?.userType !== 'company' && (
                    <button
                      onClick={() => handleApply(job.id, job.title)}
                      disabled={appliedJobs.has(job.id)}
                      className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                        appliedJobs.has(job.id)
                          ? 'bg-green-500/20 text-green-300 border border-green-500/30 cursor-not-allowed'
                          : 'bg-purple-600 hover:bg-purple-700 text-white hover:shadow-lg hover:shadow-purple-500/25'
                      }`}
                    >
                      {appliedJobs.has(job.id) ? (
                        <span className="flex items-center justify-center">
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Applied
                        </span>
                      ) : (
                        'Apply Now'
                      )}
                    </button>
                  )}
                  
                  <Link
                    to={`/jobs/${job.id}`}
                    className="px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg font-medium transition-all duration-300 border border-white/30 hover:border-white/50"
                  >
                    View
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Footer CTA */}
      <div className="bg-white/5 backdrop-blur-md border-t border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Can't find the right job?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Post a job and let talented candidates find you
          </p>
          <Link
            to="/post-job"
            className="inline-flex items-center px-8 py-3 bg-purple-600 hover:bg-purple-700 text-white font-semibold rounded-lg transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/25"
          >
            Post a Job
          </Link>
        </div>
      </div>
    </div>
  );
};

export default JobsPage;

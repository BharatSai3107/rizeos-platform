import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Search, MapPin, Briefcase, Clock, Building, Star, CheckCircle } from 'lucide-react';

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
  const [selectedType, setSelectedType] = useState('all');
  const [selectedLocation, setSelectedLocation] = useState('all');
  const [selectedExperience, setSelectedExperience] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [appliedJobs, setAppliedJobs] = useState<Set<string>>(new Set());
  const [showSuccessMessage, setShowSuccessMessage] = useState<string | null>(null);

  // Enhanced job data with Indian cities and more variety
  useEffect(() => {
    const mockJobs: Job[] = [
      // International Jobs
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
        description: 'Ensure software quality through comprehensive testing. Develop test automation frameworks and strategies.',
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
        company: 'WebCraft Digital',
        location: 'Mumbai, Maharashtra',
        type: 'Full-time',
        salary: '₹9L - ₹15L per annum',
        description: 'Create responsive and interactive web applications. Work with modern frontend frameworks and design systems.',
        skills: ['React', 'Vue.js', 'CSS3', 'JavaScript', 'Webpack'],
        postedDate: '2 days ago',
        experience: '1-4 years',
        companySize: '100-500',
        industry: 'Digital Marketing'
      },
      {
        id: '12',
        title: 'Backend Developer',
        company: 'ServerLogic Systems',
        location: 'Mumbai, Maharashtra',
        type: 'Full-time',
        salary: '₹12L - ₹20L per annum',
        description: 'Build robust backend services and APIs. Work on database design and system architecture.',
        skills: ['Python', 'Django', 'PostgreSQL', 'Redis', 'AWS'],
        postedDate: '1 week ago',
        experience: '3-6 years',
        companySize: '200-500',
        industry: 'Technology'
      },
      // Indian Jobs - Delhi/NCR
      {
        id: '13',
        title: 'Mobile App Developer',
        company: 'AppWorks India',
        location: 'Gurgaon, Haryana',
        type: 'Full-time',
        salary: '₹10L - ₹18L per annum',
        description: 'Develop native and cross-platform mobile applications. Work on iOS and Android platforms.',
        skills: ['React Native', 'Flutter', 'iOS', 'Android', 'Firebase'],
        postedDate: '3 days ago',
        experience: '2-5 years',
        companySize: '100-300',
        industry: 'Mobile Development'
      },
      {
        id: '14',
        title: 'Cloud Architect',
        company: 'CloudFirst Solutions',
        location: 'Noida, Uttar Pradesh',
        type: 'Full-time',
        salary: '₹25L - ₹40L per annum',
        description: 'Design and implement cloud infrastructure solutions. Lead cloud migration and optimization projects.',
        skills: ['AWS', 'Azure', 'GCP', 'Terraform', 'Kubernetes'],
        postedDate: '4 days ago',
        experience: '6-10 years',
        companySize: '1000+',
        industry: 'Cloud Computing'
      },
      // Indian Jobs - Pune
      {
        id: '15',
        title: 'DevOps Engineer',
        company: 'DeployTech',
        location: 'Pune, Maharashtra',
        type: 'Full-time',
        salary: '₹12L - ₹20L per annum',
        description: 'Automate deployment processes and manage infrastructure. Implement monitoring and alerting systems.',
        skills: ['Jenkins', 'GitLab CI', 'Ansible', 'Prometheus', 'Grafana'],
        postedDate: '2 days ago',
        experience: '3-6 years',
        companySize: '500-1000',
        industry: 'Technology'
      },
      // Indian Jobs - Chennai
      {
        id: '16',
        title: 'Data Engineer',
        company: 'DataFlow Chennai',
        location: 'Chennai, Tamil Nadu',
        type: 'Full-time',
        salary: '₹14L - ₹22L per annum',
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
    ];

    setTimeout(() => {
      setJobs(mockJobs);
      setIsLoading(false);
    }, 1000);
  }, []);

  const filteredJobs = jobs.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         job.skills.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesType = selectedType === 'all' || job.type === selectedType;
    const matchesLocation = selectedLocation === 'all' || job.location.includes(selectedLocation);
    const matchesExperience = selectedExperience === 'all' || job.experience === selectedExperience;

    return matchesSearch && matchesType && matchesLocation && matchesExperience;
  });

  const handleApply = (jobId: string, jobTitle: string) => {
    // Add to applied jobs
    setAppliedJobs(prev => new Set(prev).add(jobId));
    
    // Show success message
    setShowSuccessMessage(`Successfully applied for ${jobTitle}!`);
    
    // Hide success message after 3 seconds
    setTimeout(() => {
      setShowSuccessMessage(null);
    }, 3000);
    
    // In a real app, you would also send this to the backend
    console.log(`Applied for job: ${jobId} - ${jobTitle}`);
  };

  const getLocationOptions = () => {
    const locationMap = new Map();
    jobs.forEach(job => {
      let location = job.location;
      if (job.location.includes('Bangalore')) location = 'Bangalore';
      else if (job.location.includes('Hyderabad')) location = 'Hyderabad';
      else if (job.location.includes('Mumbai')) location = 'Mumbai';
      else if (job.location.includes('Delhi') || job.location.includes('Gurgaon') || job.location.includes('Noida')) location = 'Delhi/NCR';
      else if (job.location.includes('Pune')) location = 'Pune';
      else if (job.location.includes('Chennai')) location = 'Chennai';
      else if (job.location.includes('Remote')) location = 'Remote';
      else if (job.location.includes('New York')) location = 'New York';
      else if (job.location.includes('San Francisco')) location = 'San Francisco';
      else if (job.location.includes('Austin')) location = 'Austin';
      else if (job.location.includes('Los Angeles')) location = 'Los Angeles';
      
      locationMap.set(location, true);
    });
    
    const locations = ['all', ...Array.from(locationMap.keys())];
    return locations;
  };

  const getExperienceOptions = () => {
    const experienceMap = new Map();
    jobs.forEach(job => {
      experienceMap.set(job.experience, true);
    });
    
    const experiences = ['all', ...Array.from(experienceMap.keys())];
    return experiences;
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
        <title>Browse Jobs - RizeOS</title>
        <meta name="description" content="Find your next career opportunity on RizeOS" />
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
          {/* Navigation */}
          <div className="flex justify-between items-center mb-8">
            <Link 
              to="/" 
              className="text-blue-400 hover:text-blue-300 transition-colors flex items-center space-x-2"
            >
              <span>←</span>
              <span>Back to Home</span>
            </Link>
            <div className="text-right">
              <p className="text-gray-400 text-sm">Total Jobs Available</p>
              <p className="text-2xl font-bold text-blue-400">{jobs.length}</p>
            </div>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Find Your Dream Job
            </h1>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-6">
              Discover thousands of opportunities that match your skills and aspirations
            </p>
            <div className="text-center">
              <span className="text-2xl font-bold text-blue-400">{jobs.length}</span>
              <span className="text-gray-300 text-lg ml-2">jobs available</span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="px-4 sm:px-6 lg:px-8 mb-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20"
          >
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              {/* Search */}
              <div className="md:col-span-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search jobs, companies, or skills..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white/10 border border-white/20 rounded-lg pl-10 pr-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Job Type Filter */}
              <div className="relative">
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
                >
                  <option value="all" className="bg-slate-800 text-white py-2 px-3">💼 All Types</option>
                  <option value="Full-time" className="bg-slate-800 text-white py-2 px-3">🕒 Full-time</option>
                  <option value="Part-time" className="bg-slate-800 text-white py-2 px-3">⏰ Part-time</option>
                  <option value="Contract" className="bg-slate-800 text-white py-2 px-3">📋 Contract</option>
                  <option value="Internship" className="bg-slate-800 text-white py-2 px-3">🎓 Internship</option>
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* Location Filter */}
              <div className="relative">
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
                >
                  {getLocationOptions().map((location, index) => (
                    <option 
                      key={index} 
                      value={location === 'all' ? 'all' : location}
                      className="bg-slate-800 text-white py-2 px-3"
                    >
                      {location === 'all' ? '🌍 All Locations' : 
                       location === 'Bangalore' ? '🏢 Bangalore' :
                       location === 'Hyderabad' ? '🏢 Hyderabad' :
                       location === 'Mumbai' ? '🏢 Mumbai' :
                       location === 'Delhi/NCR' ? '🏢 Delhi/NCR' :
                       location === 'Pune' ? '🏢 Pune' :
                       location === 'Chennai' ? '🏢 Chennai' :
                       location === 'Remote' ? '🏠 Remote' :
                       location === 'New York' ? '🗽 New York' :
                       location === 'San Francisco' ? '🌉 San Francisco' :
                       location === 'Austin' ? '🤠 Austin' :
                       location === 'Los Angeles' ? '🌴 Los Angeles' :
                       `📍 ${location}`}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* Experience Filter */}
              <div className="relative">
                <select
                  value={selectedExperience}
                  onChange={(e) => setSelectedExperience(e.target.value)}
                  className="w-full bg-white/10 border border-white/20 rounded-lg px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
                >
                  {getExperienceOptions().map((exp, index) => (
                    <option 
                      key={index} 
                      value={exp === 'all' ? 'all' : exp}
                      className="bg-slate-800 text-white py-2 px-3"
                    >
                      {exp === 'all' ? '⭐ All Experience' : 
                       exp === '1-3 years' ? '🌱 1-3 years' :
                       exp === '2-5 years' ? '🌿 2-5 years' :
                       exp === '3-6 years' ? '🌳 3-6 years' :
                       exp === '4-7 years' ? '🌲 4-7 years' :
                       exp === '5-8 years' ? '🏆 5-8 years' :
                       exp === '6-10 years' ? '👑 6-10 years' :
                       `📊 ${exp}`}
                    </option>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Job Listings */}
      <div className="px-4 sm:px-6 lg:px-8 pb-20">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <p className="text-gray-300 mb-4">
              Showing <span className="text-blue-400 font-semibold">{filteredJobs.length}</span> of <span className="text-blue-400 font-semibold">{jobs.length}</span> jobs
            </p>
            
                      {/* Quick Location Summary */}
          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <h3 className="text-white font-medium mb-3">📍 Available Locations:</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              <button 
                onClick={() => setSelectedLocation('Bangalore')}
                className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30 hover:bg-blue-500/30 transition-colors cursor-pointer"
              >
                🏢 Bangalore
              </button>
              <button 
                onClick={() => setSelectedLocation('Hyderabad')}
                className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30 hover:bg-blue-500/30 transition-colors cursor-pointer"
              >
                🏢 Hyderabad
              </button>
              <button 
                onClick={() => setSelectedLocation('Mumbai')}
                className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30 hover:bg-blue-500/30 transition-colors cursor-pointer"
              >
                🏢 Mumbai
              </button>
              <button 
                onClick={() => setSelectedLocation('Delhi/NCR')}
                className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30 hover:bg-blue-500/30 transition-colors cursor-pointer"
              >
                🏢 Delhi/NCR
              </button>
              <button 
                onClick={() => setSelectedLocation('Pune')}
                className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30 hover:bg-blue-500/30 transition-colors cursor-pointer"
              >
                🏢 Pune
              </button>
              <button 
                onClick={() => setSelectedLocation('Chennai')}
                className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30 hover:bg-blue-500/30 transition-colors cursor-pointer"
              >
                🏢 Chennai
              </button>
              <button 
                onClick={() => setSelectedLocation('Remote')}
                className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-sm border border-green-500/30 hover:bg-green-500/30 transition-colors cursor-pointer"
              >
                🏠 Remote
              </button>
              <button 
                onClick={() => setSelectedLocation('New York')}
                className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm border border-purple-500/30 hover:bg-purple-500/30 transition-colors cursor-pointer"
              >
                🗽 New York
              </button>
              <button 
                onClick={() => setSelectedLocation('San Francisco')}
                className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm border border-purple-500/30 hover:bg-purple-500/30 transition-colors cursor-pointer"
              >
                🌉 San Francisco
              </button>
              <button 
                onClick={() => setSelectedLocation('Austin')}
                className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm border border-purple-500/30 hover:bg-purple-500/30 transition-colors cursor-pointer"
              >
                🤠 Austin
              </button>
              <button 
                onClick={() => setSelectedLocation('Los Angeles')}
                className="px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm border border-purple-500/30 hover:bg-purple-500/30 transition-colors cursor-pointer"
              >
                🌴 Los Angeles
              </button>
            </div>
            <div className="flex space-x-2">
              <button 
                onClick={() => {
                  setSelectedLocation('all');
                  setSelectedType('all');
                  setSelectedExperience('all');
                  setSearchTerm('');
                }}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
              >
                🔄 Clear All Filters
              </button>
              <Link 
                to="/profile" 
                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
              >
                👤 Edit Profile
              </Link>
            </div>
          </div>
          </div>
          
          <div className="grid gap-6">
            {filteredJobs.map((job, index) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 hover:border-white/40 transition-all duration-300 cursor-pointer group min-h-fit"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <Building className="w-6 h-6 text-white" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-white group-hover:text-blue-300 transition-colors">
                          {job.title}
                        </h3>
                        <p className="text-gray-300">{job.company}</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 mb-4 text-sm text-gray-400">
                      <div className="flex items-center space-x-1">
                        <MapPin className="w-4 h-4" />
                        <span>{job.location}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Briefcase className="w-4 h-4" />
                        <span>{job.type}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Clock className="w-4 h-4" />
                        <span>{job.postedDate}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="w-4 h-4" />
                        <span>{job.experience}</span>
                      </div>
                    </div>

                    <p className="text-gray-300 mb-4">{job.description}</p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {job.skills.map((skill, skillIndex) => (
                        <span
                          key={skillIndex}
                          className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-400">
                        <span className="text-green-400 font-semibold">{job.salary}</span>
                        <span>• {job.companySize} employees</span>
                        <span>• {job.industry}</span>
                      </div>
                      
                      {appliedJobs.has(job.id) ? (
                        <div className="flex items-center space-x-2 text-green-400">
                          <CheckCircle className="w-5 h-5" />
                          <span>Applied</span>
                        </div>
                      ) : (
                        <button 
                          onClick={() => handleApply(job.id, job.title)}
                          className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
                        >
                          Apply Now
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {filteredJobs.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <div className="text-gray-400 text-xl mb-4">No jobs found</div>
              <p className="text-gray-500">Try adjusting your search criteria</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobsPage;

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <nav className="bg-black/20 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <Link to="/" className="text-white text-xl font-bold hover:text-purple-300 transition-colors">
                RizeOS
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Link to="/" className="text-white hover:text-purple-300 transition-colors">
                Home
              </Link>
              {user && user.userType !== 'company' && (
                <>
                  <Link to="/app/seeker/dashboard" className="text-white hover:text-purple-300 transition-colors">
                    Dashboard
                  </Link>
                  <Link to="/app/seeker/jobs" className="text-white hover:text-purple-300 transition-colors">
                    Jobs
                  </Link>
                  <Link to="/app/seeker/profile" className="text-white hover:text-purple-300 transition-colors">
                    Profile
                  </Link>
                </>
              )}
              {user && user.userType === 'company' && (
                <>
                  <Link to="/app/recruiter/dashboard" className="text-white hover:text-purple-300 transition-colors">
                    Dashboard
                  </Link>
                  <Link to="/app/recruiter/post-job" className="text-white hover:text-purple-300 transition-colors">
                    Post Job
                  </Link>
                  <Link to="/app/recruiter/my-jobs" className="text-white hover:text-purple-300 transition-colors">
                    My Jobs
                  </Link>
                </>
              )}
              {user && <span className="text-white">Welcome, {user.firstName}</span>}
              <button
                onClick={() => {
                  if (window.confirm('Are you sure you want to logout?')) {
                    logout();
                    navigate('/');
                  }
                }}
                className="text-white hover:text-purple-300"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

export default Layout;

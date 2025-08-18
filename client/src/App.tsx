import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from 'react-query';
import { Toaster } from 'react-hot-toast';
import { HelmetProvider } from 'react-helmet-async';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { Web3Provider } from './contexts/Web3Context';
import { SocketProvider } from './contexts/SocketContext';
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/auth/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import JobsPage from './pages/JobsPage';
import ProfilePage from './pages/ProfilePage';
import PostJobPage from './pages/PostJobPage';
import MyJobsPage from './pages/MyJobsPage';
import NotFoundPage from './pages/NotFoundPage';
import SeekerDashboard from './pages/seeker/SeekerDashboard';
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import { useAuth } from './contexts/AuthContext';
import './styles/globals.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function App() {
  const RoleRedirect: React.FC = () => {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    if (user.userType === 'company') return <Navigate to="/app/recruiter/dashboard" replace />;
    return <Navigate to="/app/seeker/dashboard" replace />;
  };
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <Web3Provider>
              <SocketProvider>
                <Router>
                  <div className="App">
                    <Routes>
                      <Route path="/" element={<HomePage />} />
                      <Route path="/login" element={<LoginPage />} />
                      <Route path="/register" element={<RegisterPage />} />
                      <Route path="/jobs" element={<JobsPage />} />
                      <Route path="/dashboard" element={<RoleRedirect />} />

                      {/* Seeker area */}
                      <Route
                        path="/app/seeker/dashboard"
                        element={
                          <ProtectedRoute allowed={["jobseeker", "admin"]}>
                            <Layout>
                              <SeekerDashboard />
                            </Layout>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/app/seeker/profile"
                        element={
                          <ProtectedRoute allowed={["jobseeker", "admin"]}>
                            <Layout>
                              <ProfilePage />
                            </Layout>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/app/seeker/jobs"
                        element={
                          <ProtectedRoute allowed={["jobseeker", "admin"]}>
                            <Layout>
                              <JobsPage />
                            </Layout>
                          </ProtectedRoute>
                        }
                      />

                      {/* Recruiter area */}
                      <Route
                        path="/app/recruiter/dashboard"
                        element={
                          <ProtectedRoute allowed={["company", "admin"]}>
                            <Layout>
                              <RecruiterDashboard />
                            </Layout>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/app/recruiter/post-job"
                        element={
                          <ProtectedRoute allowed={["company", "admin"]}>
                            <Layout>
                              <PostJobPage />
                            </Layout>
                          </ProtectedRoute>
                        }
                      />
                      <Route
                        path="/app/recruiter/my-jobs"
                        element={
                          <ProtectedRoute allowed={["company", "admin"]}>
                            <Layout>
                              <MyJobsPage />
                            </Layout>
                          </ProtectedRoute>
                        }
                      />

                      <Route path="*" element={<NotFoundPage />} />
                    </Routes>
                    <Toaster
                      position="top-right"
                      toastOptions={{
                        duration: 4000,
                        style: {
                          background: '#363636',
                          color: '#fff',
                        },
                      }}
                    />
                  </div>
                </Router>
              </SocketProvider>
            </Web3Provider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;


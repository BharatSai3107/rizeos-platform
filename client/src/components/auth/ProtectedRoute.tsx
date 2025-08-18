import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowed?: Array<'jobseeker' | 'company' | 'admin'>;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowed }) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowed && !allowed.includes(user.userType)) {
    // Redirect to the correct dashboard based on role
    return user.userType === 'company'
      ? <Navigate to="/app/recruiter/dashboard" replace />
      : <Navigate to="/app/seeker/dashboard" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;

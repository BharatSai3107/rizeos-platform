import React from 'react';
import { Link } from 'react-router-dom';

const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-white mb-4">404</h1>
        <p className="text-xl text-white mb-8">Page not found</p>
        <Link 
          to="/" 
          className="text-purple-400 hover:text-purple-300 underline"
        >
          Go back home
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;

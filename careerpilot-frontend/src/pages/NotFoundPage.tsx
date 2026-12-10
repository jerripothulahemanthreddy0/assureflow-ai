import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Compass } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const NotFoundPage: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full text-center space-y-5 bg-white p-8 rounded-2xl border border-zinc-200 shadow-xs">
        <div className="w-12 h-12 rounded-xl bg-zinc-100 text-zinc-700 flex items-center justify-center mx-auto">
          <Compass className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-mono font-semibold text-zinc-500 uppercase tracking-wider">Error 404</p>
          <h1 className="text-2xl font-bold text-zinc-950">Page Not Found</h1>
          <p className="text-sm text-zinc-600">
            The route you requested does not exist in HEMREDJ. Check the URL or navigate back to your workspace.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-zinc-300 bg-white hover:bg-zinc-50 text-xs font-semibold text-zinc-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Home
          </Link>
          <Link
            to={isAuthenticated ? '/dashboard' : '/login'}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#3B82F6] hover:bg-[#1D4ED8] text-xs font-semibold text-white"
          >
            {isAuthenticated ? 'Go to Dashboard' : 'Sign In'}
          </Link>
        </div>
      </div>
    </div>
  );
};

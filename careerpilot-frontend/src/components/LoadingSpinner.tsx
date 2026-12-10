import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = 'Loading...', size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-6 h-6 border-2',
    lg: 'w-8 h-8 border-[2.5px]',
  }[size];

  return (
    <div className="flex flex-col items-center justify-center p-8 gap-2.5">
      <div
        className={`${sizeClasses} border-zinc-200 border-t-zinc-900 rounded-full animate-spin`}
        role="status"
        aria-label="loading"
      />
      {message && <p className="text-xs font-medium text-zinc-500">{message}</p>}
    </div>
  );
};

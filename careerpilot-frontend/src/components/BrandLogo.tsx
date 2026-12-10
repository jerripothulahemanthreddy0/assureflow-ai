import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  className = '',
  showTagline = false,
}) => {
  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-7 h-7',
    lg: 'w-9 h-9',
  }[size];

  const textSizes = {
    sm: 'text-base',
    md: 'text-lg',
    lg: 'text-xl',
  }[size];

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Precision Geometric Monogram H */}
      <div
        className={`${iconSizes} rounded-lg bg-[#3B82F6] flex items-center justify-center text-white shrink-0 shadow-xs border border-[#2563EB]`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4 text-white" strokeWidth="2.5" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 4v16M18 4v16M6 12h12" />
        </svg>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1.5">
          <span className={`font-semibold tracking-tight text-[#3B82F6] ${textSizes}`}>
            HEMREDJ
          </span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-sm bg-zinc-100 text-zinc-600 font-medium border border-zinc-200">
            PRO
          </span>
        </div>
        {showTagline && (
          <span className="text-[11px] text-zinc-500 font-normal tracking-normal -mt-0.5">
            AI Career Intelligence Platform
          </span>
        )}
      </div>
    </div>
  );
};

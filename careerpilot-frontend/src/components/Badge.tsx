import React from 'react';
import type { ApplicationStatus } from '../types';

interface BadgeProps {
  status: ApplicationStatus | string;
  size?: 'sm' | 'md';
}

const statusConfig: Record<string, { label: string; bg: string; text: string; dot: string; border: string }> = {
  APPLIED: {
    label: 'Applied',
    bg: 'bg-blue-50/70',
    border: 'border-blue-200/80',
    text: 'text-blue-700',
    dot: 'bg-blue-500',
  },
  SHORTLISTED: {
    label: 'Shortlisted',
    bg: 'bg-purple-50/70',
    border: 'border-purple-200/80',
    text: 'text-purple-700',
    dot: 'bg-purple-500',
  },
  INTERVIEW: {
    label: 'Interviewing',
    bg: 'bg-amber-50/80',
    border: 'border-amber-200/80',
    text: 'text-amber-800',
    dot: 'bg-amber-500',
  },
  OFFER: {
    label: 'Offer Received',
    bg: 'bg-emerald-50/70',
    border: 'border-emerald-200/80',
    text: 'text-emerald-800',
    dot: 'bg-emerald-600',
  },
  REJECTED: {
    label: 'Rejected',
    bg: 'bg-rose-50/70',
    border: 'border-rose-200/80',
    text: 'text-rose-700',
    dot: 'bg-rose-500',
  },
  WITHDRAWN: {
    label: 'Withdrawn',
    bg: 'bg-zinc-100',
    border: 'border-zinc-200',
    text: 'text-zinc-600',
    dot: 'bg-zinc-400',
  },
};

export const Badge: React.FC<BadgeProps> = ({ status, size = 'md' }) => {
  const config = statusConfig[status] || {
    label: status,
    bg: 'bg-zinc-100',
    border: 'border-zinc-200',
    text: 'text-zinc-700',
    dot: 'bg-zinc-400',
  };

  const sizeClasses = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-0.5 text-xs font-medium';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border ${config.bg} ${config.border} ${config.text} ${sizeClasses}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {config.label}
    </span>
  );
};

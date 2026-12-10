import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Compass,
  Sparkles,
  FileText,
  Calendar,
  TrendingUp,
  BookOpen,
  UserCheck,
  BotMessageSquare,
  CalendarClock,
  Mic,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const studentSections = [
  {
    title: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/applications', label: 'Job Applications', icon: Layers },
      { to: '/jobs', label: 'Job Opportunities', icon: Compass },
    ],
  },
  {
    title: 'Career Intelligence',
    items: [
      { to: '/skill-gap', label: 'Skill Gap & Roadmap', icon: Sparkles },
      { to: '/resumes', label: 'Resume Intelligence', icon: FileText },
      { to: '/recommendations', label: 'Career Pathways', icon: TrendingUp },
    ],
  },
  {
    title: 'Interview Studio',
    items: [
      { to: '/mock-interview', label: 'AI Mock Interview', icon: BotMessageSquare, badge: 'AI' },
      { to: '/voice-interview', label: 'Voice Interview', icon: Mic, badge: 'NEW' },
      { to: '/interviews', label: 'Interview Tracker', icon: Calendar },
      { to: '/interview-prep', label: 'Prep Library', icon: BookOpen },
    ],
  },
  {
    title: 'Settings',
    items: [
      { to: '/profile', label: 'Profile & Skills', icon: UserCheck },
    ],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const isRecruiter = user?.role === 'ROLE_RECRUITER';

  const recruiterSections = [
    {
      title: 'Recruiter',
      items: [
        { to: '/recruiter', label: 'Overview', icon: LayoutDashboard },
        { to: '/recruiter/interviews', label: 'Interviews', icon: CalendarClock },
      ],
    },
  ];

  type NavItem = { to: string; label: string; icon: any; badge?: string };
  type NavSection = { title: string; items: NavItem[] };
  const navSections: NavSection[] = isRecruiter ? recruiterSections : studentSections;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#3B82F6]/30 backdrop-blur-2xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-60 bg-white border-r border-zinc-200 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between`}
      >
        <div className="flex flex-col">
          {/* Header Brand */}
          <div className="h-14 px-5 border-b border-zinc-100 flex items-center justify-between">
            <Link to="/" className="flex items-center cursor-pointer" aria-label="Go to home page">
              <BrandLogo size="md" showTagline={false} />
            </Link>
          </div>

          {/* Navigation Items */}
          <div className="px-3 py-3 space-y-4 overflow-y-auto">
            {navSections.map((section) => (
              <div key={section.title} className="space-y-0.5">
                <div className="px-2 pb-1 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase font-mono">
                  {section.title}
                </div>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => onClose()}
                      className={({ isActive }) =>
                        `flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                          isActive
                            ? 'bg-[#DBEAFE] text-[#1D4ED8] font-semibold'
                            : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50'
                        }`
                      }
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className="w-4 h-4 shrink-0 text-zinc-500" />
                        <span>{item.label}</span>
                      </div>
                      {'badge' in item && item.badge && (
                        <span className="text-[9px] font-mono px-1 py-0.2 rounded-sm bg-[#3B82F6] text-white font-bold">
                          {item.badge}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Footer info badge */}
        <div className="p-3 border-t border-zinc-100 m-2 rounded-lg bg-zinc-50 text-[11px] text-zinc-600">
          <p className="font-semibold text-zinc-800">HEMREDJ Platform</p>
          <p className="text-[10px] text-zinc-500 mt-0.5">AI Career Intelligence Engine v2.0</p>
        </div>
      </aside>
    </>
  );
};

import React from 'react';
import {
  ShieldCheck,
  LayoutDashboard,
  Cpu,
  AlertTriangle,
  FileCheck2,
  ClipboardList,
  Activity,
  FileSearch,
  X,
} from 'lucide-react';

export const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'inventory', label: 'AI System Inventory', icon: Cpu },
  { id: 'assessments', label: 'Risk Assessment', icon: AlertTriangle },
  { id: 'evidence', label: 'Audit Evidence', icon: FileCheck2 },
  { id: 'register', label: 'Risk Register', icon: ClipboardList },
  { id: 'policies', label: 'Policy Analyzer', icon: FileSearch },
  { id: 'activity', label: 'Recent Activity', icon: Activity },
];

export function Sidebar({ activeSection, onSelectSection, isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/50 backdrop-blur-2xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#0b1b36] text-slate-100 flex flex-col justify-between border-r border-slate-800 transition-transform duration-200 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div>
          {/* Branding */}
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-sm">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold tracking-tight text-white">AssureFlow AI</div>
                <div className="text-[11px] text-blue-300 font-medium">Enterprise AI GRC</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="p-3 space-y-1">
            <div className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              GRC Workspace
            </div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectSection(item.id);
                    onClose();
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Phase Indicator */}
        <div className="p-4 border-t border-slate-800/80">
          <div className="rounded-lg bg-slate-900/80 border border-slate-800 p-3">
            <p className="text-[11px] font-semibold text-blue-300">Phase 1 Foundation</p>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
              Spring Boot 3 + MySQL + React GRC Architecture
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}

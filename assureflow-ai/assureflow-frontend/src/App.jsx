import React, { useEffect, useState } from 'react';
import { Server, Database, Clock } from 'lucide-react';
import { Sidebar, NAV_ITEMS } from './components/Sidebar';
import { Header } from './components/Header';
import { ExecutiveDashboard } from './components/ExecutiveDashboard';
import { AiSystemInventory } from './components/AiSystemInventory';
import { RiskAssessmentEngine } from './components/RiskAssessmentEngine';
import { AuditEvidenceAutomation } from './components/AuditEvidenceAutomation';
import { RiskRegisterManager } from './components/RiskRegisterManager';
import { PolicyAnalyzer } from './components/PolicyAnalyzer';
import { fetchHealthStatus } from './services/api';

export function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activityLog, setActivityLog] = useState([]);
  const [dashboardRefreshToken, setDashboardRefreshToken] = useState(0);

  const loadHealth = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchHealthStatus();
      setHealth(data);
      setActivityLog((prev) => [
        {
          id: `${Date.now()}`,
          event: `Health check ${data.status} (Database: ${data.database})`,
          timestamp: data.timestamp || new Date().toISOString(),
          status: data.status,
        },
        ...prev.slice(0, 9),
      ]);
    } catch (err) {
      const msg = err?.message || 'Unable to reach Spring Boot backend at /api/health';
      setError(msg);
      setHealth(null);
      setActivityLog((prev) => [
        {
          id: `${Date.now()}`,
          event: `Health check failed: ${msg}`,
          timestamp: new Date().toISOString(),
          status: 'DOWN',
        },
        ...prev.slice(0, 9),
      ]);
    } finally {
      setLoading(false);
    }
  };

  const refreshOverview = () => {
    loadHealth();
    setDashboardRefreshToken((prev) => prev + 1);
  };

  useEffect(() => {
    loadHealth();
  }, []);

  const currentNav = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={(section) => {
          setActiveSection(section);
          if (section === 'overview') {
            refreshOverview();
          }
        }}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <Header
          title={currentNav.label}
          health={health}
          loading={loading}
          error={error}
          onRefresh={refreshOverview}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto space-y-6">
          {/* Live Backend Connectivity Banner */}
          <div
            className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 ${
              error
                ? 'bg-rose-50 border-rose-200 text-rose-900'
                : health?.status === 'UP'
                ? 'bg-white border-blue-200 text-slate-900 shadow-2xs'
                : 'bg-amber-50 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#0b1b36] text-white flex items-center justify-center shrink-0">
                <Server className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  Live Backend Connection Status
                </p>
                {loading ? (
                  <p className="text-xs text-slate-600 mt-0.5">Querying Spring Boot GET /api/health...</p>
                ) : error ? (
                  <p className="text-xs text-rose-700 mt-0.5">{error}</p>
                ) : (
                  <p className="text-xs text-slate-700 mt-0.5">
                    <strong>{health.service}</strong> ({health.phase}) — Status:{' '}
                    <strong>{health.status}</strong> | Database:{' '}
                    <strong>{health.database}</strong> ({health.databaseProduct})
                  </p>
                )}
              </div>
            </div>

            {health?.timestamp && (
              <div className="inline-flex items-center gap-1.5 text-[11px] font-mono text-slate-500 shrink-0">
                <Clock className="w-3.5 h-3.5" />
                {new Date(health.timestamp).toLocaleTimeString()}
              </div>
            )}
          </div>

          {/* GRC Executive Dashboard */}
          {activeSection === 'overview' && (
            <ExecutiveDashboard
              refreshToken={dashboardRefreshToken}
              onNavigate={setActiveSection}
            />
          )}

          {activeSection === 'inventory' && (
            <AiSystemInventory onDataChange={refreshOverview} />
          )}

          {activeSection === 'assessments' && (
            <RiskAssessmentEngine onDataChange={refreshOverview} />
          )}

          {activeSection === 'evidence' && (
            <AuditEvidenceAutomation onDataChange={refreshOverview} />
          )}

          {activeSection === 'register' && (
            <RiskRegisterManager onDataChange={refreshOverview} />
          )}

          {activeSection === 'policies' && (
            <PolicyAnalyzer onDataChange={refreshOverview} />
          )}

          {activeSection === 'activity' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-blue-700" />
                  <h2 className="text-sm font-bold text-slate-900">Backend Connection & Activity Log</h2>
                </div>
                <span className="text-xs text-slate-500">{activityLog.length} events</span>
              </div>
              <ul className="divide-y divide-slate-100 text-xs">
                {activityLog.map((item) => (
                  <li key={item.id} className="py-3 flex items-center justify-between gap-4">
                    <span className="font-medium text-slate-800">{item.event}</span>
                    <span className="font-mono text-[11px] text-slate-500 shrink-0">
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;

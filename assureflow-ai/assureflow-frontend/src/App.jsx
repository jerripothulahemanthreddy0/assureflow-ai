import React, { useEffect, useState } from 'react';
import {
  Cpu,
  AlertTriangle,
  FileCheck2,
  ClipboardList,
  Activity,
  Server,
  Database,
  Clock,
} from 'lucide-react';
import { Sidebar, NAV_ITEMS } from './components/Sidebar';
import { Header } from './components/Header';
import { KpiCard } from './components/KpiCard';
import { SectionPanel } from './components/SectionPanel';
import { AiSystemInventory } from './components/AiSystemInventory';
import { RiskAssessmentEngine } from './components/RiskAssessmentEngine';
import { AuditEvidenceAutomation } from './components/AuditEvidenceAutomation';
import { fetchHealthStatus } from './services/api';

export function App() {
  const [activeSection, setActiveSection] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activityLog, setActivityLog] = useState([]);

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

  useEffect(() => {
    loadHealth();
  }, []);

  const currentNav = NAV_ITEMS.find((item) => item.id === activeSection) || NAV_ITEMS[0];
  const metrics = health?.metrics || {
    aiSystems: 0,
    riskAssessments: 0,
    auditEvidence: 0,
    riskRegisterItems: 0,
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <Header
          title={currentNav.label}
          health={health}
          loading={loading}
          error={error}
          onRefresh={loadHealth}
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

          {/* Overview KPI Cards (Backed by real repository counts) */}
          {activeSection === 'overview' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <KpiCard
                  label="AI System Inventory"
                  value={metrics.aiSystems}
                  subtitle="Registered AI systems in MySQL"
                  icon={Cpu}
                  accent="blue"
                />
                <KpiCard
                  label="Risk Assessments"
                  value={metrics.riskAssessments}
                  subtitle={
                    health?.latestRiskSeverity
                      ? `Latest severity: ${health.latestRiskSeverity}`
                      : 'Recorded GRC evaluations'
                  }
                  icon={AlertTriangle}
                  accent="amber"
                />
                <KpiCard
                  label="Audit Evidence"
                  value={metrics.auditEvidence}
                  subtitle="Collected compliance artifacts"
                  icon={FileCheck2}
                  accent="emerald"
                />
                <KpiCard
                  label="Risk Register"
                  value={metrics.riskRegisterItems}
                  subtitle="Tracked mitigation items"
                  icon={ClipboardList}
                  accent="navy"
                />
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                <SectionPanel
                  title="AI System Inventory"
                  description="Catalog of enterprise AI models and risk tiers"
                  count={metrics.aiSystems}
                  icon={Cpu}
                  columns={['System Name', 'Department', 'Risk Tier', 'Compliance']}
                  emptyMessage="Phase 1 schema is ready in MySQL. System registration CRUD will be added in Phase 2."
                />
                <SectionPanel
                  title="Risk Register"
                  description="Identified AI risks and mitigation owners"
                  count={metrics.riskRegisterItems}
                  icon={ClipboardList}
                  columns={['Risk Title', 'Severity', 'Owner', 'Status']}
                  emptyMessage="Phase 1 schema is ready in MySQL. Risk Register CRUD will be added in Phase 2."
                />
              </div>

              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Activity className="w-4 h-4 text-blue-700" />
                  <h2 className="text-sm font-bold text-slate-900">Recent Activity (Live Health Checks)</h2>
                </div>
                {activityLog.length === 0 ? (
                  <p className="text-xs text-slate-500">No health checks recorded yet.</p>
                ) : (
                  <ul className="divide-y divide-slate-100 text-xs">
                    {activityLog.map((item) => (
                      <li key={item.id} className="py-2.5 flex items-center justify-between gap-4">
                        <span className="font-medium text-slate-800">{item.event}</span>
                        <span className="font-mono text-[11px] text-slate-500 shrink-0">
                          {new Date(item.timestamp).toLocaleTimeString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}

          {activeSection === 'inventory' && (
            <AiSystemInventory onDataChange={loadHealth} />
          )}

          {activeSection === 'assessments' && (
            <RiskAssessmentEngine onDataChange={loadHealth} />
          )}

          {activeSection === 'evidence' && (
            <AuditEvidenceAutomation onDataChange={loadHealth} />
          )}

          {activeSection === 'register' && (
            <SectionPanel
              title="Risk Register"
              description="Active AI risk findings, mitigation plans, and assigned owners"
              count={metrics.riskRegisterItems}
              icon={ClipboardList}
              columns={['Risk Title', 'Severity', 'Mitigation Plan', 'Status']}
              emptyMessage="Database table risk_register is initialized. Risk tracking endpoints will be implemented in Phase 2."
            />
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

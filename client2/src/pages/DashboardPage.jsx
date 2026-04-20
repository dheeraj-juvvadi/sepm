import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchCloudServices, fetchBillingData, fetchAuditLogs, fetchDeployments } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import { useNavigate } from 'react-router-dom';
import {
  HiOutlineServerStack,
  HiOutlineRocketLaunch,
  HiOutlineCurrencyDollar,
  HiOutlineShieldCheck,
  HiOutlineUserGroup,
  HiOutlineClipboardDocumentList,
  HiOutlineArrowPath,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineExclamationTriangle,
  HiOutlineArrowTrendingUp,
} from 'react-icons/hi2';
import './DashboardPage.css';

export default function DashboardPage() {
  const { tenant, hasPermission } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentDeploys, setRecentDeploys] = useState([]);

  const loadStats = useCallback(async () => {
    setLoading(true);
    try {
      const [services, billing, logs, deployments] = await Promise.allSettled([
        fetchCloudServices(), fetchBillingData(), fetchAuditLogs({ page: 1, limit: 5 }), fetchDeployments(),
      ]);
      const svcs = services.status === 'fulfilled' ? services.value : [];
      const deps = deployments.status === 'fulfilled' ? deployments.value : [];
      const bill = billing.status === 'fulfilled' ? billing.value : {};
      setRecentDeploys(deps.slice(0, 5));
      const budgetPct = bill.totalBudget ? Math.round((bill.currentSpend / bill.totalBudget) * 100) : 0;
      setStats({
        serviceCount: svcs.length, runningServices: svcs.filter(s => s.status === 'running').length, errorServices: svcs.filter(s => s.status === 'error').length,
        currentSpend: bill.currentSpend || 0, totalBudget: bill.totalBudget || 0, budgetPct, projected: bill.projected || 0,
        auditCount: logs.status === 'fulfilled' ? logs.value.stats?.total || 0 : 0, criticalAudits: logs.status === 'fulfilled' ? logs.value.stats?.critical || 0 : 0,
        deployCount: deps.length, activeDeployments: deps.filter(d => d.status === 'running').length, failedDeployments: deps.filter(d => d.status === 'failed').length,
      });
    } catch { /* silent */ } finally { setLoading(false); }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const quickLinks = [
    { label: 'Services', desc: 'Manage infrastructure', icon: HiOutlineServerStack, path: '/services', perm: 'services' },
    { label: 'Deployments', desc: 'Deploy pipelines', icon: HiOutlineRocketLaunch, path: '/deployments', perm: 'deployments' },
    { label: 'Audit Logs', desc: 'Security trail', icon: HiOutlineClipboardDocumentList, path: '/audit-logs', perm: 'auditLogs' },
    { label: 'IAM', desc: 'Access control', icon: HiOutlineUserGroup, path: '/iam', perm: 'iam' },
    { label: 'Billing', desc: 'Cost management', icon: HiOutlineCurrencyDollar, path: '/billing', perm: 'billing' },
  ].filter(l => hasPermission(l.perm));

  const deployStatusIcon = (status) => {
    if (status === 'running') return <HiOutlineCheckCircle style={{ color: 'var(--swiss-green)' }} />;
    if (status === 'failed') return <HiOutlineXCircle style={{ color: 'var(--swiss-red)' }} />;
    return <HiOutlineExclamationTriangle style={{ color: 'var(--swiss-amber)' }} />;
  };

  const timeAgo = (dateStr) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p>Overview for <strong>{tenant?.name}</strong></p>
          </div>
          <div className="header-actions">
            <button className="btn-icon" onClick={loadStats} title="Refresh">
              <HiOutlineArrowPath />
            </button>
          </div>
        </header>

        {loading ? (
          <div className="dash-loading">Loading…</div>
        ) : stats && (
          <>
            {/* KPI Cards */}
            <div className="dash-stats-grid">
              <div className="dash-stat-card" onClick={() => navigate('/services')} style={{ cursor: 'pointer' }}>
                <div className="dash-stat-icon"><HiOutlineServerStack /></div>
                <div className="dash-stat-body">
                  <span className="dash-stat-num">{stats.serviceCount}</span>
                  <span className="dash-stat-label">Services</span>
                  <span className="dash-stat-sub">
                    <span style={{ color: 'var(--swiss-green)' }}>{stats.runningServices} running</span>
                  </span>
                </div>
              </div>
              <div className="dash-stat-card" onClick={() => navigate('/deployments')} style={{ cursor: 'pointer' }}>
                <div className="dash-stat-icon"><HiOutlineRocketLaunch /></div>
                <div className="dash-stat-body">
                  <span className="dash-stat-num">{stats.deployCount}</span>
                  <span className="dash-stat-label">Deployments</span>
                  <span className="dash-stat-sub">
                    <span style={{ color: 'var(--swiss-green)' }}>{stats.activeDeployments} active</span>
                    {stats.failedDeployments > 0 && <span style={{ color: 'var(--swiss-red)', marginLeft: 8 }}>{stats.failedDeployments} failed</span>}
                  </span>
                </div>
              </div>
              <div className="dash-stat-card" onClick={() => navigate('/billing')} style={{ cursor: 'pointer' }}>
                <div className="dash-stat-icon"><HiOutlineCurrencyDollar /></div>
                <div className="dash-stat-body">
                  <span className="dash-stat-num">${stats.currentSpend.toFixed(0)}</span>
                  <span className="dash-stat-label">Monthly Spend</span>
                  <span className="dash-stat-sub">{stats.budgetPct}% of ${stats.totalBudget.toLocaleString()} budget</span>
                </div>
              </div>
              {hasPermission('auditLogs') && (
                <div className="dash-stat-card" onClick={() => navigate('/audit-logs')} style={{ cursor: 'pointer' }}>
                  <div className="dash-stat-icon"><HiOutlineShieldCheck /></div>
                  <div className="dash-stat-body">
                    <span className="dash-stat-num">{stats.auditCount}</span>
                    <span className="dash-stat-label">Audit Events</span>
                    <span className="dash-stat-sub">
                      {stats.criticalAudits > 0
                        ? <span style={{ color: 'var(--swiss-red)' }}>{stats.criticalAudits} critical</span>
                        : <span style={{ color: 'var(--swiss-green)' }}>All clear</span>}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Two-column: Budget + Recent Deploys */}
            <div className="dash-detail-grid">
              <div className="dash-panel" onClick={() => navigate('/billing')} style={{ cursor: 'pointer' }}>
                <div className="dash-panel-header">
                  <h2>Budget Usage</h2>
                  <span className="dash-panel-badge" style={{
                    color: stats.budgetPct > 90 ? 'var(--swiss-red)' : stats.budgetPct > 70 ? 'var(--swiss-amber)' : 'var(--swiss-green)',
                    borderColor: stats.budgetPct > 90 ? 'var(--swiss-red)' : stats.budgetPct > 70 ? 'var(--swiss-amber)' : 'var(--swiss-green)',
                    background: stats.budgetPct > 90 ? 'var(--swiss-red-muted)' : stats.budgetPct > 70 ? 'var(--swiss-amber-bg)' : 'var(--swiss-green-bg)',
                  }}>{stats.budgetPct}%</span>
                </div>
                <div className="budget-track">
                  <div className="budget-fill" style={{
                    width: `${Math.min(stats.budgetPct, 100)}%`,
                    background: stats.budgetPct > 90 ? 'var(--swiss-red)' : stats.budgetPct > 70 ? 'var(--swiss-amber)' : 'var(--swiss-green)',
                  }} />
                </div>
                <div className="budget-meta">
                  <span>${stats.currentSpend.toFixed(0)} spent</span>
                  <span>${stats.totalBudget.toLocaleString()} budget</span>
                </div>
                {stats.projected > stats.totalBudget && (
                  <div className="budget-warning">
                    <HiOutlineArrowTrendingUp />
                    <span>Projected ${stats.projected.toFixed(0)} — over budget by ${(stats.projected - stats.totalBudget).toFixed(0)}</span>
                  </div>
                )}
              </div>

              <div className="dash-panel">
                <div className="dash-panel-header">
                  <h2>Recent Deployments</h2>
                  <button className="dash-panel-link" onClick={() => navigate('/deployments')}>View all →</button>
                </div>
                {recentDeploys.length === 0 ? (
                  <div className="deploy-list-empty">No recent deployments</div>
                ) : (
                  <div className="deploy-list">
                    {recentDeploys.map(dep => (
                      <div key={dep.id} className="deploy-list-item">
                        <div className="deploy-list-icon">{deployStatusIcon(dep.status)}</div>
                        <div className="deploy-list-info">
                          <span className="deploy-list-name">{dep.name}</span>
                          <span className="deploy-list-meta">{dep.version} · {dep.environment}</span>
                        </div>
                        <span className="deploy-list-time">{timeAgo(dep.createdAt)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Links */}
            <div className="dash-sections-header">
              <h2>03. Quick Navigation</h2>
            </div>
            <div className="dash-links-grid">
              {quickLinks.map(link => {
                const Icon = link.icon;
                return (
                  <button key={link.path} className="dash-link-card" onClick={() => navigate(link.path)}>
                    <Icon />
                    <div>
                      <span className="link-title">{link.label}</span>
                      <span className="link-desc">{link.desc}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

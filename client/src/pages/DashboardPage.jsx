import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { fetchCloudServices, fetchBillingData, fetchAuditLogs, fetchDeployments } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import { useNavigate } from 'react-router-dom';
import {
  HiOutlineServerStack,
  HiOutlineRocketLaunch,
  HiOutlineCurrencyDollar,
  HiOutlineShieldCheck,
  HiOutlineChartBarSquare,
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
        fetchCloudServices(),
        fetchBillingData(),
        fetchAuditLogs({ page: 1, limit: 5 }),
        fetchDeployments(),
      ]);

      const svcs = services.status === 'fulfilled' ? services.value : [];
      const deps = deployments.status === 'fulfilled' ? deployments.value : [];
      const bill = billing.status === 'fulfilled' ? billing.value : {};

      setRecentDeploys(deps.slice(0, 5));

      const failedDeps = deps.filter(d => d.status === 'failed').length;
      const runningDeps = deps.filter(d => d.status === 'running').length;
      const errorSvcs = svcs.filter(s => s.status === 'error').length;
      const budgetPct = bill.totalBudget ? Math.round((bill.currentSpend / bill.totalBudget) * 100) : 0;

      setStats({
        serviceCount: svcs.length,
        runningServices: svcs.filter(s => s.status === 'running').length,
        errorServices: errorSvcs,
        currentSpend: bill.currentSpend || 0,
        totalBudget: bill.totalBudget || 0,
        budgetPct,
        projected: bill.projected || 0,
        auditCount: logs.status === 'fulfilled' ? logs.value.stats?.total || 0 : 0,
        criticalAudits: logs.status === 'fulfilled' ? logs.value.stats?.critical || 0 : 0,
        deployCount: deps.length,
        activeDeployments: runningDeps,
        failedDeployments: failedDeps,
      });
    } catch {
      /* silently handle */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadStats(); }, [loadStats]);

  const quickLinks = [
    { label: 'Cloud Services', desc: 'Manage infrastructure', icon: HiOutlineServerStack, path: '/services', perm: 'services' },
    { label: 'Deployments', desc: 'Deploy pipelines', icon: HiOutlineRocketLaunch, path: '/deployments', perm: 'deployments' },
    { label: 'Performance', desc: 'Health & metrics', icon: HiOutlineChartBarSquare, path: '/monitoring', perm: 'monitoring' },
    { label: 'Audit Logs', desc: 'Security trail', icon: HiOutlineClipboardDocumentList, path: '/audit-logs', perm: 'auditLogs' },
    { label: 'IAM', desc: 'Access control', icon: HiOutlineUserGroup, path: '/iam', perm: 'iam' },
    { label: 'Billing', desc: 'Cost management', icon: HiOutlineCurrencyDollar, path: '/billing', perm: 'billing' },
  ].filter(l => hasPermission(l.perm));

  const deployStatusIcon = (status) => {
    if (status === 'running') return <HiOutlineCheckCircle style={{ color: 'var(--np-green)' }} />;
    if (status === 'failed') return <HiOutlineXCircle style={{ color: 'var(--np-red)' }} />;
    return <HiOutlineExclamationTriangle style={{ color: 'var(--np-amber)' }} />;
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
              <button type="button" className="dash-stat-card dash-stat-action" onClick={() => navigate('/services')}>
                <div className="dash-stat-icon"><HiOutlineServerStack /></div>
                <div className="dash-stat-body">
                  <span className="dash-stat-num">{stats.serviceCount}</span>
                  <span className="dash-stat-label">Services</span>
                  <span className="dash-stat-sub">
                    <span style={{ color: 'var(--np-green)' }}>{stats.runningServices} running</span>
                    {stats.errorServices > 0 && <span style={{ color: 'var(--np-red)', marginLeft: 8 }}>{stats.errorServices} error</span>}
                  </span>
                </div>
              </button>
              <button type="button" className="dash-stat-card dash-stat-action" onClick={() => navigate('/deployments')}>
                <div className="dash-stat-icon"><HiOutlineRocketLaunch /></div>
                <div className="dash-stat-body">
                  <span className="dash-stat-num">{stats.deployCount}</span>
                  <span className="dash-stat-label">Deployments</span>
                  <span className="dash-stat-sub">
                    <span style={{ color: 'var(--np-green)' }}>{stats.activeDeployments} active</span>
                    {stats.failedDeployments > 0 && <span style={{ color: 'var(--np-red)', marginLeft: 8 }}>{stats.failedDeployments} failed</span>}
                  </span>
                </div>
              </button>
              <button type="button" className="dash-stat-card dash-stat-action" onClick={() => navigate('/billing')}>
                <div className="dash-stat-icon"><HiOutlineCurrencyDollar /></div>
                <div className="dash-stat-body">
                  <span className="dash-stat-num">${stats.currentSpend.toFixed(0)}</span>
                  <span className="dash-stat-label">Monthly Spend</span>
                  <span className="dash-stat-sub">{stats.budgetPct}% of ${stats.totalBudget.toLocaleString()} budget</span>
                </div>
              </button>
              {hasPermission('auditLogs') && (
                <button type="button" className="dash-stat-card dash-stat-action" onClick={() => navigate('/audit-logs')}>
                  <div className="dash-stat-icon"><HiOutlineShieldCheck /></div>
                  <div className="dash-stat-body">
                    <span className="dash-stat-num">{stats.auditCount}</span>
                    <span className="dash-stat-label">Audit Events</span>
                    <span className="dash-stat-sub">
                      {stats.criticalAudits > 0
                        ? <span style={{ color: 'var(--np-red)' }}>{stats.criticalAudits} critical</span>
                        : <span style={{ color: 'var(--np-green)' }}>All clear</span>}
                    </span>
                  </div>
                </button>
              )}
            </div>

            {/* Two-column: Budget + Recent Deploys */}
            <div className="dash-detail-grid">
              {/* Budget Overview */}
              <div className="dash-panel">
                <button type="button" className="dash-panel-link" onClick={() => navigate('/billing')}>Open billing</button>
                <div className="dash-panel-header">
                  <h2>Budget Usage</h2>
                  <span className="dash-panel-badge" style={{
                    color: stats.budgetPct > 90 ? 'var(--np-red)' : stats.budgetPct > 70 ? 'var(--np-amber)' : 'var(--np-green)',
                    borderColor: stats.budgetPct > 90 ? 'rgba(204,0,0,0.3)' : stats.budgetPct > 70 ? 'rgba(200,155,60,0.3)' : 'rgba(74,158,111,0.3)',
                    background: stats.budgetPct > 90 ? 'var(--np-red-muted)' : stats.budgetPct > 70 ? 'var(--np-amber-bg)' : 'var(--np-green-bg)',
                  }}>{stats.budgetPct}%</span>
                </div>
                <div className="budget-track">
                  <div className="budget-fill" style={{
                    width: `${Math.min(stats.budgetPct, 100)}%`,
                    background: stats.budgetPct > 90 ? 'var(--np-red)' : stats.budgetPct > 70 ? 'var(--np-amber)' : 'var(--np-green)',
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

              {/* Recent Deployments */}
              <div className="dash-panel">
                <div className="dash-panel-header">
                  <h2>Recent Deployments</h2>
                  <button className="dash-panel-link" onClick={() => navigate('/deployments')}>View all →</button>
                </div>
                <div className="deploy-list">
                  {recentDeploys.length === 0 ? (
                    <p className="deploy-list-empty">No recent deployments</p>
                  ) : recentDeploys.map(d => (
                    <div className="deploy-list-item" key={d.id}>
                      <span className="deploy-list-icon">{deployStatusIcon(d.status)}</span>
                      <div className="deploy-list-info">
                        <span className="deploy-list-name">{d.serviceName}</span>
                        <span className="deploy-list-meta">{d.environment} · {d.version}</span>
                      </div>
                      <span className="deploy-list-time">{timeAgo(d.createdAt)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Quick Navigation */}
            <div className="dash-sections-header">
              <h2>Quick Navigation</h2>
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

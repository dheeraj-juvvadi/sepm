import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { fetchDeployments, fetchDeploymentHistory, triggerDeploy, rollbackDeployment, restartDeployment, stopDeployment } from '../data/mockData';
import { v4 } from '../utils/uuid';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import toast from 'react-hot-toast';
import {
  HiOutlineRocketLaunch,
  HiOutlineArrowPath,
  HiOutlineStopCircle,
  HiOutlineClock,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineExclamationTriangle,
  HiOutlineCodeBracket,
  HiOutlineArrowUturnLeft,
  HiOutlinePlayCircle,
  HiOutlineEllipsisVertical,
  HiOutlineGlobeAlt,
  HiOutlineCpuChip,
  HiOutlineServerStack,
  HiOutlineCommandLine,
  HiOutlineFunnel,
} from 'react-icons/hi2';
import './DeploymentsPage.css';

const ENV_COLORS = {
  production: { bg: 'rgba(204,0,0,0.10)', color: '#CC0000', border: 'rgba(204,0,0,0.25)', dot: '#CC0000' },
  staging: { bg: 'rgba(200,155,60,0.10)', color: '#C89B3C', border: 'rgba(200,155,60,0.25)', dot: '#C89B3C' },
  development: { bg: 'rgba(91,141,184,0.10)', color: '#5B8DB8', border: 'rgba(91,141,184,0.25)', dot: '#5B8DB8' },
};

const STATUS_CONFIG = {
  running: { icon: HiOutlineCheckCircle, color: '#4A9E6F', label: 'Running' },
  deploying: { icon: HiOutlineArrowPath, color: '#5B8DB8', label: 'Deploying' },
  failed: { icon: HiOutlineXCircle, color: '#CC0000', label: 'Failed' },
  stopped: { icon: HiOutlineStopCircle, color: '#8A8783', label: 'Stopped' },
  'rolled-back': { icon: HiOutlineArrowUturnLeft, color: '#C89B3C', label: 'Rolled Back' },
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function DeploymentsPage() {
  const { tenant } = useAuth();
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [envFilter, setEnvFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedDep, setSelectedDep] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [showNewDeploy, setShowNewDeploy] = useState(false);
  const [actionMenu, setActionMenu] = useState(null);
  const [busyAction, setBusyAction] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadDeployments = useCallback(async () => {
    setLoading(true);
    try {
      const deps = await fetchDeployments(envFilter);
      setDeployments(deps);
    } catch {
      toast.error('Failed to load deployments');
    } finally {
      setLoading(false);
    }
  }, [envFilter]);

  useEffect(() => { loadDeployments(); }, [loadDeployments]);

  const filteredDeps = deployments.filter(d => {
    if (statusFilter !== 'all' && d.status !== statusFilter) return false;
    return true;
  });

  const stats = {
    total: deployments.length,
    running: deployments.filter(d => d.status === 'running').length,
    failed: deployments.filter(d => d.status === 'failed').length,
    deploying: deployments.filter(d => d.status === 'deploying').length,
  };

  const openDetail = async (dep) => {
    if (!dep?.id || dep.id.startsWith('temp-')) return;
    setSelectedDep(dep);
    setHistoryLoading(true);
    try {
      const h = await fetchDeploymentHistory(dep.id);
      setHistory(h);
    } catch {
      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleRollback = async (depId, version) => {
    try {
      await rollbackDeployment(depId, version);
      toast.success(`Rolled back to ${version}`);
      setSelectedDep(null);
      loadDeployments();
    } catch {
      toast.error('Rollback failed');
    }
  };

  const handleRestart = async (depId) => {
    try {
      setBusyAction(depId);
      await restartDeployment(depId);
      toast.success('Restart initiated');
      setActionMenu(null);
      loadDeployments();
    } catch {
      toast.error('Restart failed');
    } finally {
      setBusyAction(null);
    }
  };

  const handleStop = async (depId) => {
    try {
      setBusyAction(depId);
      await stopDeployment(depId);
      toast.success('Deployment stopped');
      setActionMenu(null);
      loadDeployments();
    } catch {
      toast.error('Stop failed');
    } finally {
      setBusyAction(null);
    }
  };

  const handleNewDeploy = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const form = new FormData(e.target);
    const serviceName = String(form.get('service') || '').trim();
    const version = String(form.get('version') || '').trim();
    if (!serviceName || !version) return;
    const temporaryId = `temp-${v4()}`;
    const optimisticDeployment = {
      id: temporaryId,
      name: serviceName,
      environment: form.get('env'),
      status: 'deploying',
      version,
      branch: 'local',
      commit: 'pending',
      author: 'You',
      region: 'us-east-1',
      instances: 0,
      cpu: 0,
      memory: 0,
      createdAt: new Date().toISOString(),
      duration: '—',
      method: 'Manual',
      pipeline: null,
    };
    setDeployments(prev => [optimisticDeployment, ...prev]);
    setSubmitting(true);
    try {
      await triggerDeploy(serviceName, optimisticDeployment.environment, version);
      toast.success('Deployment triggered!');
      setShowNewDeploy(false);
      await loadDeployments();
    } catch {
      setDeployments(prev => prev.filter(dep => dep.id !== temporaryId));
      toast.error('Deploy failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Deployments</h1>
            <p>Manage deployments across environments for <strong>{tenant?.name}</strong></p>
          </div>
          <div className="header-actions">
            <button className="btn-icon" onClick={loadDeployments} title="Refresh">
              <HiOutlineArrowPath />
            </button>
            <button className="btn-primary" onClick={() => setShowNewDeploy(true)}>
              <HiOutlineRocketLaunch /> New Deploy
            </button>
          </div>
        </header>

        {/* Stats */}
        <div className="deploy-stats">
          <div className="deploy-stat-card">
            <span className="stat-number">{stats.total}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="deploy-stat-card stat-running">
            <span className="stat-number">{stats.running}</span>
            <span className="stat-label">Running</span>
          </div>
          <div className="deploy-stat-card stat-deploying">
            <span className="stat-number">{stats.deploying}</span>
            <span className="stat-label">Deploying</span>
          </div>
          <div className="deploy-stat-card stat-failed">
            <span className="stat-number">{stats.failed}</span>
            <span className="stat-label">Failed</span>
          </div>
        </div>

        {/* Filters */}
        <div className="deploy-filters">
          <div className="filter-group">
            <HiOutlineFunnel className="filter-icon" />
            <div className="env-tabs">
              {['all', 'production', 'staging', 'development'].map(env => (
                <button key={env} className={`env-tab ${envFilter === env ? 'active' : ''}`} onClick={() => setEnvFilter(env)}>
                  {env === 'all' ? 'All Environments' : env.charAt(0).toUpperCase() + env.slice(1)}
                </button>
              ))}
            </div>
          </div>
          <select className="status-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All Statuses</option>
            <option value="running">Running</option>
            <option value="deploying">Deploying</option>
            <option value="failed">Failed</option>
            <option value="stopped">Stopped</option>
          </select>
        </div>

        {/* Deployments Grid */}
        {loading ? (
          <div className="deploy-loading">
            <HiOutlineArrowPath className="spin" />
            <span>Loading deployments...</span>
          </div>
        ) : filteredDeps.length === 0 ? (
          <div className="deploy-empty">
            <HiOutlineRocketLaunch />
            <p>No deployments found</p>
          </div>
        ) : (
          <div className="deploy-grid">
            {filteredDeps.map(dep => {
              const statusCfg = STATUS_CONFIG[dep.status] || STATUS_CONFIG.stopped;
              const StatusIcon = statusCfg.icon;
              const envColor = ENV_COLORS[dep.environment] || ENV_COLORS.development;
              return (
                <article key={dep.id} className={`deploy-card status-border-${dep.status}`}>
                  <button type="button" className="deploy-card-open" onClick={() => openDetail(dep)} aria-label={`View ${dep.name} details`}>
                    <div className="deploy-card-header">
                      <div className="deploy-card-title">
                        <HiOutlineServerStack className="svc-icon" />
                        <div>
                          <h3>{dep.name}</h3>
                          <span className="deploy-version">
                            <HiOutlineCodeBracket /> {dep.version}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                  <div className="deploy-card-actions">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      aria-expanded={actionMenu === dep.id}
                      className="action-menu-btn"
                      aria-label={`Actions for ${dep.name}`}
                      disabled={busyAction === dep.id}
                      onClick={() => setActionMenu(actionMenu === dep.id ? null : dep.id)}
                    >
                      <HiOutlineEllipsisVertical />
                    </button>
                      {actionMenu === dep.id && (
                        <div className="action-dropdown" role="menu" aria-label={`${dep.name} actions`}>
                          {dep.status === 'running' && (
                            <button type="button" role="menuitem" disabled={busyAction === dep.id} onClick={() => handleRestart(dep.id)}>
                              <HiOutlineArrowPath /> Restart
                            </button>
                          )}
                          {dep.status === 'running' && (
                            <button type="button" role="menuitem" className="danger" disabled={busyAction === dep.id} onClick={() => handleStop(dep.id)}>
                              <HiOutlineStopCircle /> Stop
                            </button>
                          )}
                          {dep.status === 'stopped' && (
                            <button type="button" role="menuitem" disabled={busyAction === dep.id} onClick={() => handleRestart(dep.id)}>
                              <HiOutlinePlayCircle /> Start
                            </button>
                          )}
                          {dep.status === 'failed' && (
                            <button type="button" role="menuitem" disabled={busyAction === dep.id} onClick={() => handleRestart(dep.id)}>
                              <HiOutlineArrowPath /> Retry
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                  <div className="deploy-card-badges">
                    <span className="env-badge" style={{ background: envColor.bg, color: envColor.color, borderColor: envColor.border }}>
                      {dep.environment}
                    </span>
                    <span className="status-badge" style={{ color: statusCfg.color }}>
                      <StatusIcon /> {statusCfg.label}
                    </span>
                  </div>

                  <div className="deploy-card-meta">
                    <div className="meta-row">
                      <HiOutlineGlobeAlt /> <span>{dep.region}</span>
                    </div>
                    <div className="meta-row">
                      <HiOutlineCpuChip /> <span>{dep.instances} instance{dep.instances !== 1 ? 's' : ''}</span>
                    </div>
                    <div className="meta-row">
                      <HiOutlineCommandLine /> <span>{dep.branch} @ {dep.commit}</span>
                    </div>
                    <div className="meta-row">
                      <HiOutlineClock /> <span>{timeAgo(dep.createdAt)}</span>
                    </div>
                  </div>

                  {dep.status === 'running' && (
                    <div className="deploy-card-resources">
                      <div className="resource-bar">
                        <span>CPU</span>
                        <div className="bar-track"><div className="bar-fill cpu-fill" style={{ width: `${dep.cpu}%` }}></div></div>
                        <span className="bar-val">{dep.cpu}%</span>
                      </div>
                      <div className="resource-bar">
                        <span>MEM</span>
                        <div className="bar-track"><div className="bar-fill mem-fill" style={{ width: `${dep.memory}%` }}></div></div>
                        <span className="bar-val">{dep.memory}%</span>
                      </div>
                    </div>
                  )}

                  {dep.error && (
                    <div className="deploy-error">
                      <HiOutlineExclamationTriangle /> {dep.error}
                    </div>
                  )}

                  <div className="deploy-card-footer">
                    <span className="deploy-author">{dep.author}</span>
                    <span className="deploy-method">{dep.method}{dep.pipeline ? ` · ${dep.pipeline}` : ''}</span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Detail Modal */}
        {selectedDep && (
          <Modal title={`${selectedDep.name} · ${selectedDep.environment}`} onClose={() => setSelectedDep(null)} className="deploy-detail-modal">
              <div className="modal-body">
                <div className="detail-grid">
                  <div className="detail-item"><span className="detail-label">Status</span><span className="detail-value" style={{ color: (STATUS_CONFIG[selectedDep.status] || STATUS_CONFIG.stopped).color }}>{(STATUS_CONFIG[selectedDep.status] || STATUS_CONFIG.stopped).label}</span></div>
                  <div className="detail-item"><span className="detail-label">Region</span><span className="detail-value">{selectedDep.region}</span></div>
                  <div className="detail-item"><span className="detail-label">Instances</span><span className="detail-value">{selectedDep.instances}</span></div>
                  <div className="detail-item"><span className="detail-label">Branch</span><span className="detail-value">{selectedDep.branch}</span></div>
                  <div className="detail-item"><span className="detail-label">Commit</span><span className="detail-value mono">{selectedDep.commit}</span></div>
                  <div className="detail-item"><span className="detail-label">Duration</span><span className="detail-value">{selectedDep.duration}</span></div>
                  <div className="detail-item"><span className="detail-label">Author</span><span className="detail-value">{selectedDep.author}</span></div>
                  <div className="detail-item"><span className="detail-label">Method</span><span className="detail-value">{selectedDep.method}{selectedDep.pipeline ? ` (${selectedDep.pipeline})` : ''}</span></div>
                </div>

                {selectedDep.error && (
                  <div className="detail-error">
                    <HiOutlineExclamationTriangle />
                    <div>
                      <strong>Deployment Error</strong>
                      <p>{selectedDep.error}</p>
                    </div>
                  </div>
                )}

                <div className="detail-section">
                  <h3>Deployment History</h3>
                  {historyLoading ? (
                    <p className="history-loading">Loading history...</p>
                  ) : history.length === 0 ? (
                    <p className="history-empty">No previous deployments</p>
                  ) : (
                    <div className="history-list">
                      {history.map(h => (
                        <div key={h.id} className="history-item">
                          <div className="history-info">
                            <span className="history-version">{h.version}</span>
                            <span className={`history-status hs-${h.status}`}>{h.status}</span>
                          </div>
                          <div className="history-meta">
                            <span>{h.author}</span> · <span>{h.duration}</span> · <span>{timeAgo(h.createdAt)}</span>
                          </div>
                          {h.status === 'success' && (
                            <button className="rollback-btn" onClick={() => handleRollback(selectedDep.id, h.version)}>
                              <HiOutlineArrowUturnLeft /> Rollback to this
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
          </Modal>
        )}

        {/* New Deploy Modal */}
        {showNewDeploy && (
          <Modal title="New Deployment" onClose={() => setShowNewDeploy(false)} className="new-deploy-modal">
              <form onSubmit={handleNewDeploy}>
                <div className="form-group">
                  <label>Service Name</label>
                  <input name="service" required placeholder="e.g. api-service" className="form-input" disabled={submitting} />
                </div>
                <div className="form-group">
                  <label>Environment</label>
                  <select name="env" required className="form-input">
                    <option value="development">Development</option>
                    <option value="staging">Staging</option>
                    <option value="production">Production</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Version / Tag</label>
                  <input name="version" required placeholder="e.g. v2.5.0" className="form-input" disabled={submitting} />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowNewDeploy(false)} disabled={submitting}>Cancel</button>
                  <button type="submit" className="btn-primary" disabled={submitting}><HiOutlineRocketLaunch /> {submitting ? 'Deploying...' : 'Deploy'}</button>
                </div>
              </form>
          </Modal>
        )}
      </main>
    </div>
  );
}

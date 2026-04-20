import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchDeployments, fetchDeploymentHistory, triggerDeploy, rollbackDeployment, restartDeployment, stopDeployment } from '../data/mockData';
import Sidebar from '../components/Sidebar';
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
  HiOutlineXMark,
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
      await restartDeployment(depId);
      toast.success('Restart initiated');
      setActionMenu(null);
      loadDeployments();
    } catch {
      toast.error('Restart failed');
    }
  };

  const handleStop = async (depId) => {
    try {
      await stopDeployment(depId);
      toast.success('Deployment stopped');
      setActionMenu(null);
      loadDeployments();
    } catch {
      toast.error('Stop failed');
    }
  };

  const handleNewDeploy = async (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    try {
      await triggerDeploy(form.get('service'), form.get('env'), form.get('version'));
      toast.success('Deployment triggered!');
      setShowNewDeploy(false);
      loadDeployments();
    } catch {
      toast.error('Deploy failed');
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
                <div key={dep.id} className={`deploy-card status-border-${dep.status}`} onClick={() => openDetail(dep)}>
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
                    <div className="deploy-card-actions" onClick={e => e.stopPropagation()}>
                      <button className="action-menu-btn" onClick={() => setActionMenu(actionMenu === dep.id ? null : dep.id)}>
                        <HiOutlineEllipsisVertical />
                      </button>
                      {actionMenu === dep.id && (
                        <div className="action-dropdown">
                          {dep.status === 'running' && (
                            <button onClick={() => handleRestart(dep.id)}>
                              <HiOutlineArrowPath /> Restart
                            </button>
                          )}
                          {dep.status === 'running' && (
                            <button className="danger" onClick={() => handleStop(dep.id)}>
                              <HiOutlineStopCircle /> Stop
                            </button>
                          )}
                          {dep.status === 'stopped' && (
                            <button onClick={() => handleRestart(dep.id)}>
                              <HiOutlinePlayCircle /> Start
                            </button>
                          )}
                          {dep.status === 'failed' && (
                            <button onClick={() => handleRestart(dep.id)}>
                              <HiOutlineArrowPath /> Retry
                            </button>
                          )}
                        </div>
                      )}
                    </div>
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
                </div>
              );
            })}
          </div>
        )}

        {/* Detail Modal */}
        {selectedDep && (
          <div className="modal-overlay" onClick={() => setSelectedDep(null)}>
            <div className="deploy-detail-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h2>{selectedDep.name}</h2>
                  <span className="deploy-version"><HiOutlineCodeBracket /> {selectedDep.version} · {selectedDep.environment}</span>
                </div>
                <button className="modal-close" onClick={() => setSelectedDep(null)}><HiOutlineXMark /></button>
              </div>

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
            </div>
          </div>
        )}

        {/* New Deploy Modal */}
        {showNewDeploy && (
          <div className="modal-overlay" onClick={() => setShowNewDeploy(false)}>
            <div className="new-deploy-modal" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>New Deployment</h2>
                <button className="modal-close" onClick={() => setShowNewDeploy(false)}><HiOutlineXMark /></button>
              </div>
              <form onSubmit={handleNewDeploy}>
                <div className="form-group">
                  <label>Service Name</label>
                  <input name="service" required placeholder="e.g. api-service" className="form-input" />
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
                  <input name="version" required placeholder="e.g. v2.5.0" className="form-input" />
                </div>
                <div className="form-actions">
                  <button type="button" className="btn-secondary" onClick={() => setShowNewDeploy(false)}>Cancel</button>
                  <button type="submit" className="btn-primary"><HiOutlineRocketLaunch /> Deploy</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

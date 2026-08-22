import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { fetchCloudServices, updateServiceAutoScale, updateServiceStorage, updateServiceConfig } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
import ServicesConfigEditor from './ServicesConfigEditor';
import toast from 'react-hot-toast';
import {
  HiOutlineServerStack,
  HiOutlineArrowPath,
  HiOutlineMagnifyingGlass,
  HiOutlineCpuChip,
  HiOutlineCircleStack,
  HiOutlineGlobeAlt,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineStopCircle,
  HiOutlineXMark,
  HiOutlinePencilSquare,
  HiOutlineArrowsPointingOut,
  HiOutlineCog6Tooth,
  HiOutlineCodeBracket,
  HiOutlineLockClosed,
  HiOutlineSignal,
  HiOutlineBolt,
  HiOutlineCloud,
  HiOutlineClock,
  HiOutlineCurrencyDollar,
} from 'react-icons/hi2';
import './ServicesPage.css';

const TYPE_META = {
  container: { label: 'Container', color: '#5B8DB8', bg: 'rgba(91,141,184,0.10)' },
  'static-site': { label: 'Static Site', color: '#9B7DB8', bg: 'rgba(155,125,184,0.10)' },
  'managed-db': { label: 'Database', color: '#C89B3C', bg: 'rgba(200,155,60,0.10)' },
  'managed-cache': { label: 'Cache', color: '#CC0000', bg: 'rgba(204,0,0,0.10)' },
  storage: { label: 'Storage', color: '#4A9E6F', bg: 'rgba(74,158,111,0.10)' },
};

const STATUS_MAP = {
  running: { icon: HiOutlineCheckCircle, color: '#4A9E6F', label: 'Running' },
  stopped: { icon: HiOutlineStopCircle, color: '#8A8783', label: 'Stopped' },
  error: { icon: HiOutlineXCircle, color: '#CC0000', label: 'Error' },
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

// ─── Auto-Scale Editor ──────────────────────────────
function AutoScaleEditor({ service, onSave, onCancel }) {
  const [enabled, setEnabled] = useState(service.autoScale);
  const [min, setMin] = useState(service.instances.min);
  const [max, setMax] = useState(service.instances.max);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!Number.isInteger(min) || min < 0 || !Number.isInteger(max) || max > 50 || min > max) return;
    setSaving(true);
    try {
      await onSave(service.id, enabled, min, max);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="edit-panel">
      <h4><HiOutlineBolt /> Auto-Scale Configuration</h4>
      <div className="edit-row">
        <label className="toggle-label">
          <span>Auto-Scale</span>
          <button type="button" className={`toggle-switch ${enabled ? 'on' : ''}`} role="switch" aria-checked={enabled} aria-label="Enable auto scaling" onClick={() => setEnabled(!enabled)}>
            <span className="toggle-knob"></span>
          </button>
        </label>
      </div>
      {enabled && (
        <>
          <div className="edit-row">
            <label htmlFor="min-instances">Min Instances</label>
            <input id="min-instances" type="number" min="0" max={max} value={min} onChange={e => setMin(Number(e.target.value))} className="edit-input" />
          </div>
          <div className="edit-row">
            <label htmlFor="max-instances">Max Instances</label>
            <input id="max-instances" type="number" min={min} max="50" value={max} onChange={e => setMax(Number(e.target.value))} className="edit-input" />
          </div>
        </>
      )}
      <div className="edit-actions">
        <button className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="btn-primary-sm" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}

// ─── Storage Editor ─────────────────────────────────
function StorageEditor({ service, onSave, onCancel }) {
  const currentNum = parseFloat(service.storage.allocated);
  const unit = service.storage.allocated.replace(/[\d.]+\s*/, '');
  const minimum = Math.ceil(service.storage.used);
  const [allocation, setAllocation] = useState(currentNum);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!Number.isFinite(allocation) || allocation < minimum) return;
    setSaving(true);
    try {
      await onSave(service.id, `${allocation} ${unit}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="edit-panel">
      <h4><HiOutlineCircleStack /> Storage Configuration</h4>
      <div className="edit-row">
        <label>Current Usage</label>
        <span className="edit-value">{service.storage.used} {service.storage.used >= 1000 ? 'GB' : 'GB'} / {service.storage.allocated}</span>
      </div>
      <div className="edit-row">
        <label htmlFor="storage-allocation">Allocation ({unit})</label>
        <input id="storage-allocation" type="number" min={minimum} step={unit === 'TB' ? 0.5 : 10} value={allocation} onChange={e => setAllocation(Number(e.target.value))} className="edit-input" />
      </div>
      <div className="storage-bar-lg">
        <div className="bar-track-lg">
          <div className="bar-fill-lg" style={{ width: `${Math.min((service.storage.used / (allocation || 1)) * 100, 100)}%` }}></div>
        </div>
        <span className="bar-pct">{((service.storage.used / (allocation || 1)) * 100).toFixed(1)}% used</span>
      </div>
      <div className="edit-actions">
        <button className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button className="btn-primary-sm" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Resize Storage'}
        </button>
      </div>
    </div>
  );
}

// ─── Service Detail Modal ───────────────────────────
function ServiceDetailModal({ service, onClose, onRefresh }) {
  const [activeTab, setActiveTab] = useState('overview');
  const [editMode, setEditMode] = useState(null); // 'autoscale' | 'storage' | null

  const typeMeta = TYPE_META[service.type] || TYPE_META.container;
  const statusCfg = STATUS_MAP[service.status] || STATUS_MAP.running;
  const StatusIcon = statusCfg.icon;

  const handleAutoScaleSave = async (id, enabled, min, max) => {
    try {
      await updateServiceAutoScale(id, enabled, min, max);
      toast.success('Auto-scale settings updated');
      setEditMode(null);
      onRefresh();
    } catch {
      toast.error('Failed to update auto-scale');
    }
  };

  const handleStorageSave = async (id, newAlloc) => {
    try {
      await updateServiceStorage(id, newAlloc);
      toast.success('Storage resized successfully');
      setEditMode(null);
      onRefresh();
    } catch {
      toast.error('Failed to resize storage');
    }
  };

  const handleConfigurationSave = async (id, changes) => {
    try {
      await updateServiceConfig(id, changes);
      toast.success('Service configuration updated');
      setEditMode(null);
      onRefresh();
    } catch {
      toast.error('Failed to configure service');
    }
  };

  return (
    <Modal title={`${service.name} · ${typeMeta.label}`} onClose={onClose} className="service-detail-modal">
        <div className="svc-modal-header">
          <div className="svc-modal-title">
            <div className="svc-type-icon" style={{ background: typeMeta.bg, color: typeMeta.color }}>
              <HiOutlineServerStack />
            </div>
            <div>
              <h2>{service.name}</h2>
              <div className="svc-modal-sub">
                <span className="type-badge" style={{ color: typeMeta.color, background: typeMeta.bg }}>{typeMeta.label}</span>
                <span className="status-inline" style={{ color: statusCfg.color }}><StatusIcon /> {statusCfg.label}</span>
                <span className="region-inline"><HiOutlineGlobeAlt /> {service.region}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="svc-modal-tabs">
          {['overview', 'scaling', 'storage', 'config'].map(tab => (
            <button key={tab} className={`svc-tab ${activeTab === tab ? 'active' : ''}`} onClick={() => { setActiveTab(tab); setEditMode(null); }}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        <div className="svc-modal-body">
          {activeTab === 'overview' && (
            <>
              <div className="svc-info-grid">
                <div className="svc-info-card">
                  <HiOutlineCpuChip />
                  <div>
                    <span className="info-label">CPU</span>
                    <span className="info-value">{service.cpu.allocated}</span>
                    <div className="mini-bar"><div className="mini-bar-fill" style={{ width: `${service.cpu.used}%`, background: '#5EADA4' }}></div></div>
                    <span className="info-sub">{service.cpu.used}% utilized</span>
                  </div>
                </div>
                <div className="svc-info-card">
                  <HiOutlineCircleStack />
                  <div>
                    <span className="info-label">Memory</span>
                    <span className="info-value">{service.memory.allocated}</span>
                    <div className="mini-bar"><div className="mini-bar-fill" style={{ width: `${service.memory.used}%`, background: '#9B7DB8' }}></div></div>
                    <span className="info-sub">{service.memory.used}% utilized</span>
                  </div>
                </div>
                <div className="svc-info-card">
                  <HiOutlineCloud />
                  <div>
                    <span className="info-label">Storage</span>
                    <span className="info-value">{service.storage.allocated}</span>
                    <div className="mini-bar"><div className="mini-bar-fill" style={{ width: `${(service.storage.used / parseFloat(service.storage.allocated)) * 100}%`, background: '#C89B3C' }}></div></div>
                    <span className="info-sub">{service.storage.used} GB used</span>
                  </div>
                </div>
                <div className="svc-info-card">
                  <HiOutlineSignal />
                  <div>
                    <span className="info-label">Network</span>
                    <span className="info-value">↓{service.network.inbound}</span>
                    <span className="info-sub">↑{service.network.outbound}</span>
                  </div>
                </div>
              </div>

              <div className="svc-details-list">
                <div className="svc-detail-row"><span>Instances</span><span>{service.instances.current} active ({service.instances.min}–{service.instances.max})</span></div>
                <div className="svc-detail-row"><span>Runtime</span><span className="mono">{service.runtime}</span></div>
                <div className="svc-detail-row"><span>Auto-Scale</span><span className={service.autoScale ? 'text-green' : 'text-muted'}>{service.autoScale ? 'Enabled' : 'Disabled'}</span></div>
                <div className="svc-detail-row"><span>Last Deployed</span><span>{timeAgo(service.lastDeployed)}</span></div>
                <div className="svc-detail-row"><span>Monthly Estimate</span><span className="text-bold">${service.monthlyEstimate.toFixed(2)}</span></div>
                <div className="svc-detail-row"><span>Created</span><span>{service.createdAt}</span></div>
              </div>

              {service.endpoints.length > 0 && (
                <div className="svc-endpoints">
                  <h4>Endpoints</h4>
                  {service.endpoints.map((ep, i) => (
                    <div key={i} className="endpoint-row">
                      <HiOutlineGlobeAlt />
                      <span className="mono">{ep}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="svc-env-secrets">
                <div className="env-secret-card">
                  <HiOutlineCodeBracket />
                  <span>{service.envVars} Environment Variables</span>
                </div>
                <div className="env-secret-card">
                  <HiOutlineLockClosed />
                  <span>{service.secrets} Secrets</span>
                </div>
              </div>
            </>
          )}

          {activeTab === 'scaling' && (
            <>
              <div className="scaling-overview">
                <div className="scaling-stat">
                  <span className="scaling-stat-num">{service.instances.current}</span>
                  <span className="scaling-stat-label">Current Instances</span>
                </div>
                <div className="scaling-stat">
                  <span className="scaling-stat-num">{service.instances.min}</span>
                  <span className="scaling-stat-label">Min Instances</span>
                </div>
                <div className="scaling-stat">
                  <span className="scaling-stat-num">{service.instances.max}</span>
                  <span className="scaling-stat-label">Max Instances</span>
                </div>
                <div className="scaling-stat">
                  <span className={`scaling-stat-num ${service.autoScale ? 'text-green' : 'text-muted'}`}>{service.autoScale ? 'ON' : 'OFF'}</span>
                  <span className="scaling-stat-label">Auto-Scale</span>
                </div>
              </div>
              {editMode === 'autoscale' ? (
                <AutoScaleEditor service={service} onSave={handleAutoScaleSave} onCancel={() => setEditMode(null)} />
              ) : (
                <button className="edit-trigger" onClick={() => setEditMode('autoscale')}>
                  <HiOutlinePencilSquare /> Edit Auto-Scale Settings
                </button>
              )}
            </>
          )}

          {activeTab === 'storage' && (
            <>
              <div className="storage-overview">
                <div className="storage-vis">
                  <svg viewBox="0 0 120 120" className="storage-ring">
                    <circle cx="60" cy="60" r="52" fill="none" stroke="#2E2D28" strokeWidth="12" />
                    <circle cx="60" cy="60" r="52" fill="none" stroke="#5EADA4" strokeWidth="12"
                      strokeDasharray={`${(service.storage.used / parseFloat(service.storage.allocated)) * 326.7} 326.7`}
                      strokeLinecap="round" transform="rotate(-90 60 60)" />
                  </svg>
                  <div className="storage-ring-text">
                    <span className="ring-pct">{((service.storage.used / parseFloat(service.storage.allocated)) * 100).toFixed(0)}%</span>
                    <span className="ring-label">Used</span>
                  </div>
                </div>
                <div className="storage-stats">
                  <div className="storage-stat-item"><span>Used</span><strong>{service.storage.used} GB</strong></div>
                  <div className="storage-stat-item"><span>Allocated</span><strong>{service.storage.allocated}</strong></div>
                  <div className="storage-stat-item"><span>Available</span><strong>{(parseFloat(service.storage.allocated) - service.storage.used).toFixed(1)} GB</strong></div>
                </div>
              </div>
              {editMode === 'storage' ? (
                <StorageEditor service={service} onSave={handleStorageSave} onCancel={() => setEditMode(null)} />
              ) : (
                <button className="edit-trigger" onClick={() => setEditMode('storage')}>
                  <HiOutlineArrowsPointingOut /> Resize Storage
                </button>
              )}
            </>
          )}

          {activeTab === 'config' && (
            <div className="config-section">
              <div className="config-group">
                <h4>Service Configuration</h4>
                <div className="config-list">
                  <div className="config-row"><span>Service Name</span><span className="mono">{service.name}</span></div>
                  <div className="config-row"><span>Type</span><span>{typeMeta.label}</span></div>
                  <div className="config-row"><span>Runtime</span><span className="mono">{service.runtime}</span></div>
                  <div className="config-row"><span>Region</span><span>{service.region}</span></div>
                  <div className="config-row"><span>CPU Allocated</span><span>{service.cpu.allocated}</span></div>
                  <div className="config-row"><span>Memory Allocated</span><span>{service.memory.allocated}</span></div>
                </div>
              </div>
              <div className="config-group">
                <h4>Environment & Secrets</h4>
                <div className="config-list">
                  <div className="config-row"><span>Environment Variables</span><span>{service.envVars} configured</span></div>
                  <div className="config-row"><span>Secrets</span><span>{service.secrets} encrypted</span></div>
                </div>
              </div>
              <ServicesConfigEditor service={service} onSave={handleConfigurationSave} onCancel={() => setEditMode(null)} />
            </div>
          )}
        </div>
    </Modal>
  );
}

// ─── Main Page ──────────────────────────────────────
export default function ServicesPage() {
  const { tenant } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedService, setSelectedService] = useState(null);

  const loadServices = useCallback(async () => {
    setLoading(true);
    try {
      const svcs = await fetchCloudServices();
      setServices(svcs);
    } catch {
      toast.error('Failed to load services');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadServices(); }, [loadServices]);

  const uniqueTypes = [...new Set(services.map(s => s.type))];

  const filtered = services.filter(s => {
    const matchSearch = !search || s.name.toLowerCase().includes(search.toLowerCase()) || s.runtime.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || s.type === typeFilter;
    return matchSearch && matchType;
  });

  const totalCost = services.reduce((sum, s) => sum + s.monthlyEstimate, 0);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Cloud Services</h1>
            <p>Services deployed in <strong>{tenant?.name}</strong> — {services.length} active services</p>
          </div>
          <div className="header-actions">
            <button className="btn-icon" onClick={loadServices} title="Refresh">
              <HiOutlineArrowPath />
            </button>
          </div>
        </header>

        {/* Summary Cards */}
        <div className="svc-summary">
          <div className="svc-summary-card">
            <HiOutlineServerStack />
            <div>
              <span className="summary-num">{services.length}</span>
              <span className="summary-label">Total Services</span>
            </div>
          </div>
          <div className="svc-summary-card">
            <HiOutlineCheckCircle className="text-green-icon" />
            <div>
              <span className="summary-num">{services.filter(s => s.status === 'running').length}</span>
              <span className="summary-label">Running</span>
            </div>
          </div>
          <div className="svc-summary-card">
            <HiOutlineCpuChip className="text-teal-icon" />
            <div>
              <span className="summary-num">{services.reduce((s, svc) => s + svc.instances.current, 0)}</span>
              <span className="summary-label">Instances</span>
            </div>
          </div>
          <div className="svc-summary-card">
            <HiOutlineCurrencyDollar className="text-amber-icon" />
            <div>
              <span className="summary-num">${totalCost.toFixed(0)}<span className="summary-sub">/mo</span></span>
              <span className="summary-label">Estimated Cost</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="svc-filters">
          <div className="search-bar">
            <HiOutlineMagnifyingGlass />
            <input placeholder="Search services..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="type-tabs">
            <button className={`type-tab ${typeFilter === 'all' ? 'active' : ''}`} onClick={() => setTypeFilter('all')}>All</button>
            {uniqueTypes.map(t => (
              <button key={t} className={`type-tab ${typeFilter === t ? 'active' : ''}`} onClick={() => setTypeFilter(t)}>
                {(TYPE_META[t] || { label: t }).label}
              </button>
            ))}
          </div>
        </div>

        {/* Services List */}
        {loading ? (
          <div className="svc-loading"><HiOutlineArrowPath className="spin" /> Loading services...</div>
        ) : filtered.length === 0 ? (
          <div className="svc-empty"><HiOutlineServerStack /><p>No services found</p></div>
        ) : (
          <div className="svc-table-wrap">
            <table className="svc-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Instances</th>
                  <th>CPU</th>
                  <th>Memory</th>
                  <th>Storage</th>
                  <th>Cost/mo</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(svc => {
                  const typeMeta = TYPE_META[svc.type] || TYPE_META.container;
                  const statusCfg = STATUS_MAP[svc.status] || STATUS_MAP.running;
                  const StatusIcon = statusCfg.icon;
                  return (
                    <tr
                      key={svc.id}
                      tabIndex={0}
                      role="button"
                      aria-label={`Configure ${svc.name}`}
                      onClick={() => setSelectedService(svc)}
                      onKeyDown={event => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          setSelectedService(svc);
                        }
                      }}
                      className="svc-row"
                    >
                      <td>
                        <div className="svc-name-cell">
                          <strong>{svc.name}</strong>
                          <span className="svc-runtime">{svc.runtime} · {svc.region}</span>
                        </div>
                      </td>
                      <td><span className="type-badge-sm" style={{ color: typeMeta.color, background: typeMeta.bg }}>{typeMeta.label}</span></td>
                      <td><span className="status-cell" style={{ color: statusCfg.color }}><StatusIcon /> {statusCfg.label}</span></td>
                      <td className="center">{svc.instances.current}</td>
                      <td>
                        <div className="cell-bar">
                          <div className="cell-bar-track"><div className="cell-bar-fill cpu-fill" style={{ width: `${svc.cpu.used}%` }}></div></div>
                          <span>{svc.cpu.used}%</span>
                        </div>
                      </td>
                      <td>
                        <div className="cell-bar">
                          <div className="cell-bar-track"><div className="cell-bar-fill mem-fill" style={{ width: `${svc.memory.used}%` }}></div></div>
                          <span>{svc.memory.used}%</span>
                        </div>
                      </td>
                      <td>
                        <span className="storage-cell">{svc.storage.used}/{svc.storage.allocated.replace(' ', '')}</span>
                      </td>
                      <td className="cost-cell">${svc.monthlyEstimate.toFixed(2)}</td>
                      <td>
                        <button className="row-action" onClick={e => { e.stopPropagation(); setSelectedService(svc); }}>
                          <HiOutlineCog6Tooth />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {selectedService && (
          <ServiceDetailModal
            service={selectedService}
            onClose={() => setSelectedService(null)}
            onRefresh={loadServices}
          />
        )}
      </main>
    </div>
  );
}

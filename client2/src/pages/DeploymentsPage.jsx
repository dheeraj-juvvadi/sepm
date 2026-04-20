import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchDeployments } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import { HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineExclamationTriangle, HiOutlineClock, HiOutlineMagnifyingGlass } from 'react-icons/hi2';
import './DeploymentsPage.css';

export default function DeploymentsPage() {
  const { tenant } = useAuth();
  const [deployments, setDeployments] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchDeployments().then(d => { setDeployments(d); setLoading(false); }).catch(() => setLoading(false)); }, []);

  const filtered = deployments.filter(d => {
    if (filterStatus !== 'all' && d.status !== filterStatus) return false;
    if (search && !d.name.toLowerCase().includes(search.toLowerCase()) && !d.environment.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = { total: deployments.length, running: deployments.filter(d => d.status === 'running').length, failed: deployments.filter(d => d.status === 'failed').length, pending: deployments.filter(d => d.status === 'pending').length };

  const statusIcon = (s) => {
    if (s === 'running') return <HiOutlineCheckCircle />;
    if (s === 'failed') return <HiOutlineXCircle />;
    if (s === 'pending') return <HiOutlineClock />;
    return <HiOutlineExclamationTriangle />;
  };

  const timeAgo = (d) => { const m = Math.floor((Date.now() - new Date(d).getTime()) / 60000); if (m < 60) return `${m}m ago`; const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`; return `${Math.floor(h / 24)}d ago`; };

  return (
    <div className="deployments-layout">
      <Sidebar />
      <main className="deployments-main">
        <header className="deployments-header">
          <div>
            <h1>Deployments</h1>
            <p>{tenant?.name} — Pipeline Overview</p>
          </div>
        </header>

        <div className="dep-stats-row">
          <div className="dep-stat"><span className="dep-stat-num">{counts.total}</span><span className="dep-stat-label">Total</span></div>
          <div className="dep-stat"><span className="dep-stat-num" style={{ color: 'var(--swiss-green)' }}>{counts.running}</span><span className="dep-stat-label">Running</span></div>
          <div className="dep-stat"><span className="dep-stat-num" style={{ color: 'var(--swiss-red)' }}>{counts.failed}</span><span className="dep-stat-label">Failed</span></div>
          <div className="dep-stat"><span className="dep-stat-num" style={{ color: 'var(--swiss-amber)' }}>{counts.pending}</span><span className="dep-stat-label">Pending</span></div>
        </div>

        <div className="dep-toolbar">
          <input className="dep-search" placeholder="Search deployments…" value={search} onChange={e => setSearch(e.target.value)} />
          {['all', 'running', 'failed', 'pending', 'stopped'].map(s => (
            <button key={s} className={`dep-filter-btn ${filterStatus === s ? 'active' : ''}`} onClick={() => setFilterStatus(s)}>{s}</button>
          ))}
        </div>

        {loading ? (
          <div className="dep-empty">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="dep-empty">No deployments match your filters</div>
        ) : (
          <div className="dep-grid">
            {filtered.map(dep => (
              <div key={dep.id} className="dep-card">
                <div className="dep-card-top">
                  <div>
                    <div className="dep-card-name">{dep.name}</div>
                    <div className="dep-card-env">{dep.environment}</div>
                  </div>
                  <span className={`dep-status-badge ${dep.status}`}>{statusIcon(dep.status)} {dep.status}</span>
                </div>
                <div className="dep-card-meta">
                  <div className="dep-card-row"><span>Version</span><strong>{dep.version}</strong></div>
                  <div className="dep-card-row"><span>Region</span><strong>{dep.region}</strong></div>
                  <div className="dep-card-row"><span>Instances</span><strong>{dep.instances}</strong></div>
                </div>
                <div className="dep-card-footer">
                  <span className="dep-card-time">{timeAgo(dep.createdAt)}</span>
                  <span className="dep-card-user">{dep.author}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

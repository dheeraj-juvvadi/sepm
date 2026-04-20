import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchCloudServices } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import './ServicesPage.css';

export default function ServicesPage() {
  const { tenant } = useAuth();
  const [services, setServices] = useState([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchCloudServices().then(s => { setServices(s); setLoading(false); }).catch(() => setLoading(false)); }, []);

  const filtered = services.filter(s => {
    if (filterStatus !== 'all' && s.status !== filterStatus) return false;
    if (search && !s.name.toLowerCase().includes(search.toLowerCase()) && !s.type.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const counts = { total: services.length, running: services.filter(s => s.status === 'running').length, error: services.filter(s => s.status === 'error').length, stopped: services.filter(s => s.status === 'stopped').length };

  return (
    <div className="services-layout">
      <Sidebar />
      <main className="services-main">
        <header className="services-header">
          <div>
            <h1>Services</h1>
            <p>{tenant?.name} — Cloud Infrastructure</p>
          </div>
        </header>

        <div className="svc-stats-row">
          <div className="svc-stat"><span className="svc-stat-num">{counts.total}</span><span className="svc-stat-label">Total</span></div>
          <div className="svc-stat"><span className="svc-stat-num" style={{ color: 'var(--swiss-green)' }}>{counts.running}</span><span className="svc-stat-label">Running</span></div>
          <div className="svc-stat"><span className="svc-stat-num" style={{ color: 'var(--swiss-red)' }}>{counts.error}</span><span className="svc-stat-label">Error</span></div>
          <div className="svc-stat"><span className="svc-stat-num" style={{ color: 'var(--swiss-dim)' }}>{counts.stopped}</span><span className="svc-stat-label">Stopped</span></div>
        </div>

        <div className="svc-toolbar">
          <input className="svc-search" placeholder="Search services…" value={search} onChange={e => setSearch(e.target.value)} />
          {['all', 'running', 'error', 'stopped', 'provisioning'].map(s => (
            <button key={s} className={`svc-filter-btn ${filterStatus === s ? 'active' : ''}`} onClick={() => setFilterStatus(s)}>{s}</button>
          ))}
        </div>

        {loading ? (
          <div className="svc-empty">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="svc-empty">No services match your filters</div>
        ) : (
          <div className="svc-table-wrap">
            <table className="svc-table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Status</th>
                  <th>Region</th>
                  <th>CPU</th>
                  <th>Memory</th>
                  <th>Cost/Mo</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(svc => (
                  <tr key={svc.id}>
                    <td>
                      <div className="svc-name">{svc.name}</div>
                      <div className="svc-type">{svc.type}</div>
                    </td>
                    <td><span className={`svc-status ${svc.status}`}>{svc.status}</span></td>
                    <td>{svc.region}</td>
                    <td>{svc.cpu?.allocated || svc.cpu || '—'}</td>
                    <td>{svc.memory?.allocated || svc.memory || '—'}</td>
                    <td>${svc.monthlyEstimate?.toFixed(2) || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}

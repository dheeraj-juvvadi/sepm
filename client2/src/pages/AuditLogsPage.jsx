import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchAuditLogs } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import AuditStats from '../components/AuditStats';
import AuditFilters from '../components/AuditFilters';
import AuditTable from '../components/AuditTable';
import LogDetailModal from '../components/LogDetailModal';
import './DashboardPage.css';

export default function AuditLogsPage() {
  const { tenant } = useAuth();
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedLog, setSelectedLog] = useState(null);
  const [filters, setFilters] = useState({ search: '', severity: 'all', action: 'all', dateRange: 'all' });
  const limit = 15;

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const result = await fetchAuditLogs({ page, limit, ...filters });
      setLogs(result.logs || []);
      setStats(result.stats || {});
      setTotalPages(result.totalPages || 1);
    } catch { /* silent */ } finally { setLoading(false); }
  }, [page, filters]);

  useEffect(() => { loadLogs(); }, [loadLogs]);

  const handleFilterChange = (key, value) => { setFilters(prev => ({ ...prev, [key]: value })); setPage(1); };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Audit Logs</h1>
            <p>{tenant?.name} — Security Trail</p>
          </div>
        </header>

        <AuditStats stats={stats} />
        <AuditFilters filters={filters} onChange={handleFilterChange} />
        <AuditTable logs={logs} loading={loading} onSelect={setSelectedLog} page={page} totalPages={totalPages} onPageChange={setPage} />
        {selectedLog && <LogDetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />}
      </main>
    </div>
  );
}

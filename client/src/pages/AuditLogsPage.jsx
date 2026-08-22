import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { fetchAuditLogs, fetchCategories } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import AuditTable from '../components/AuditTable';
import AuditStats from '../components/AuditStats';
import AuditFilters from '../components/AuditFilters';
import LogDetailModal from '../components/LogDetailModal';
import toast from 'react-hot-toast';
import { HiOutlineArrowPath } from 'react-icons/hi2';
import './DashboardPage.css';

export default function AuditLogsPage() {
  const { tenant } = useAuth();
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLog, setSelectedLog] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filters, setFilters] = useState({
    category: 'all',
    severity: 'all',
    status: 'all',
    search: '',
  });

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAuditLogs({ page, limit: 15, ...filters });
      setLogs(res.logs);
      setStats(res.stats);
      setTotalPages(res.totalPages);
    } catch {
      toast.error('Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    fetchCategories().then(setCategories);
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleRefresh = () => {
    loadLogs();
    toast.success('Audit logs refreshed');
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Audit Logs</h1>
            <p>
              Monitor all activity across your <strong>{tenant?.name}</strong> workspace
            </p>
          </div>
          <div className="header-actions">
            <button className="btn-icon" onClick={handleRefresh} title="Refresh">
              <HiOutlineArrowPath />
            </button>
            <button className="btn-secondary" onClick={() => toast.success('Export started (simulated)')}>
              Export CSV
            </button>
          </div>
        </header>

        {stats && <AuditStats stats={stats} />}
        <AuditFilters filters={filters} onChange={handleFilterChange} categories={categories} />
        <AuditTable logs={logs} loading={loading} onSelect={setSelectedLog} page={page} totalPages={totalPages} onPageChange={setPage} />
        {selectedLog && <LogDetailModal log={selectedLog} onClose={() => setSelectedLog(null)} />}
      </main>
    </div>
  );
}

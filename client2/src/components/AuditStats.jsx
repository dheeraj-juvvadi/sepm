import './AuditStats.css';

export default function AuditStats({ stats }) {
  return (
    <div className="audit-stats-grid">
      <div className="audit-stat"><span className="audit-stat-num">{stats.total || 0}</span><span className="audit-stat-label">Total Events</span></div>
      <div className="audit-stat"><span className="audit-stat-num" style={{ color: 'var(--swiss-red)' }}>{stats.critical || 0}</span><span className="audit-stat-label">Critical</span></div>
      <div className="audit-stat"><span className="audit-stat-num" style={{ color: 'var(--swiss-amber)' }}>{stats.warning || 0}</span><span className="audit-stat-label">Warning</span></div>
      <div className="audit-stat"><span className="audit-stat-num" style={{ color: 'var(--swiss-green)' }}>{stats.info || 0}</span><span className="audit-stat-label">Info</span></div>
    </div>
  );
}

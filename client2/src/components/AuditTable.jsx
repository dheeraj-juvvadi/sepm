import './AuditTable.css';

export default function AuditTable({ logs, loading, onSelect, page, totalPages, onPageChange }) {
  if (loading) return <div className="audit-table-wrap"><div className="audit-empty">Loading…</div></div>;
  if (!logs || logs.length === 0) return <div className="audit-table-wrap"><div className="audit-empty">No audit logs found</div></div>;

  return (
    <>
      <div className="audit-table-wrap">
        <table className="audit-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Action</th>
              <th>User</th>
              <th>Resource</th>
              <th>Severity</th>
              <th>IP</th>
            </tr>
          </thead>
          <tbody>
            {logs.map(log => (
              <tr key={log.id} onClick={() => onSelect(log)}>
                <td style={{ whiteSpace: 'nowrap', fontSize: '0.75rem' }}>{new Date(log.timestamp).toLocaleString()}</td>
                <td style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.02em' }}>{log.action}</td>
                <td>{log.userName || log.userId}</td>
                <td style={{ fontWeight: 600 }}>{log.resource}</td>
                <td><span className={`audit-severity ${log.severity}`}>{log.severity}</span></td>
                <td style={{ fontSize: '0.75rem', color: 'var(--swiss-muted)' }}>{log.ipAddress || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="audit-pagination">
        <button className="audit-page-btn" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>← Prev</button>
        <span className="audit-page-info">Page {page} of {totalPages}</span>
        <button className="audit-page-btn" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Next →</button>
      </div>
    </>
  );
}

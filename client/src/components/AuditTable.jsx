import { HiOutlineChevronLeft, HiOutlineChevronRight } from 'react-icons/hi2';
import './AuditTable.css';

const severityConfig = {
  info:     { class: 'sev-info',     label: 'Info' },
  warning:  { class: 'sev-warning',  label: 'Warning' },
  critical: { class: 'sev-critical', label: 'Critical' },
};

const categoryIcons = {
  authentication: '🔐',
  compute:        '🖥️',
  storage:        '📦',
  iam:            '👥',
  security:       '🛡️',
  network:        '🌐',
  database:       '🗄️',
  deployment:     '🚀',
  monitoring:     '📊',
  billing:        '💳',
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function AuditTable({ logs, loading, onSelect, page, totalPages, onPageChange }) {
  if (loading) {
    return (
      <div className="audit-table-card">
        <div className="table-loading">
          <div className="loading-spinner"></div>
          <span>Loading audit logs...</span>
        </div>
      </div>
    );
  }

  if (logs.length === 0) {
    return (
      <div className="audit-table-card">
        <div className="table-empty">
          <span className="empty-icon">📋</span>
          <p>No audit logs match your filters</p>
        </div>
      </div>
    );
  }

  return (
    <div className="audit-table-card">
      <div className="table-scroll">
        <table className="audit-table">
          <thead>
            <tr>
              <th>Event</th>
              <th>Category</th>
              <th>User</th>
              <th>Resource</th>
              <th>Severity</th>
              <th>Status</th>
              <th>IP Address</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => {
              const sev = severityConfig[log.severity] || severityConfig.info;
              return (
                <tr
                  key={log.id}
                  tabIndex={0}
                  role="button"
                  aria-label={`View audit event ${log.label}`}
                  onClick={() => onSelect(log)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelect(log);
                    }
                  }}
                  className="clickable-row"
                >
                  <td>
                    <div className="event-cell">
                      <span className="event-action">{log.label}</span>
                      <code className="event-code">{log.action}</code>
                    </div>
                  </td>
                  <td>
                    <span className="category-badge">
                      <span className="cat-icon">{categoryIcons[log.category] || '📄'}</span>
                      {log.category}
                    </span>
                  </td>
                  <td>
                    <div className="user-cell">
                      <span className="user-cell-name">{log.userName}</span>
                      <span className="user-cell-email">{log.userEmail}</span>
                    </div>
                  </td>
                  <td><code className="resource-code">{log.resource}</code></td>
                  <td><span className={`severity-badge ${sev.class}`}>{sev.label}</span></td>
                  <td>
                    <span className={`status-dot ${log.status}`}></span>
                    {log.status}
                  </td>
                  <td><code className="ip-code">{log.ipAddress}</code></td>
                  <td><span className="time-cell" title={new Date(log.createdAt).toLocaleString()}>{timeAgo(log.createdAt)}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="table-footer">
        <span className="page-info">
          Page {page} of {totalPages}
        </span>
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            <HiOutlineChevronLeft /> Prev
          </button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            const p = page <= 3 ? i + 1 : page - 2 + i;
            if (p > totalPages) return null;
            return (
              <button key={p} className={p === page ? 'active' : ''} onClick={() => onPageChange(p)}>
                {p}
              </button>
            );
          })}
          <button disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
            Next <HiOutlineChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}

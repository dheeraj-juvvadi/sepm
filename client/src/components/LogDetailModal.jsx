import { HiOutlineXMark } from 'react-icons/hi2';
import './LogDetailModal.css';

export default function LogDetailModal({ log, onClose }) {
  if (!log) return null;

  const fields = [
    { label: 'Event ID', value: log.id, mono: true },
    { label: 'Action', value: log.action, mono: true },
    { label: 'Description', value: log.label },
    { label: 'Category', value: log.category },
    { label: 'Resource', value: log.resource, mono: true },
    { label: 'Severity', value: log.severity, badge: true },
    { label: 'Status', value: log.status, badge: true },
    { label: 'User', value: `${log.userName} (${log.userEmail})` },
    { label: 'Tenant', value: log.tenantName },
    { label: 'IP Address', value: log.ipAddress, mono: true },
    { label: 'User Agent', value: log.userAgent },
    { label: 'Timestamp', value: new Date(log.createdAt).toLocaleString() },
    { label: 'Request ID', value: log.details?.requestId, mono: true },
    { label: 'Method', value: log.details?.method },
  ];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Event Details</h3>
          <button className="modal-close" onClick={onClose}>
            <HiOutlineXMark />
          </button>
        </div>
        <div className="modal-body">
          {fields.map((f) => (
            <div className="detail-row" key={f.label}>
              <span className="detail-label">{f.label}</span>
              {f.badge ? (
                <span className={`detail-badge badge-${f.value}`}>{f.value}</span>
              ) : f.mono ? (
                <code className="detail-mono">{f.value || '—'}</code>
              ) : (
                <span className="detail-value">{f.value || '—'}</span>
              )}
            </div>
          ))}
        </div>
        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

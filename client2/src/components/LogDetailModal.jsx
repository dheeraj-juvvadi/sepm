import { HiOutlineXMark } from 'react-icons/hi2';
import './LogDetailModal.css';

export default function LogDetailModal({ log, onClose }) {
  if (!log) return null;

  return (
    <div className="log-modal-overlay" onClick={onClose}>
      <div className="log-modal" onClick={e => e.stopPropagation()}>
        <div className="log-modal-header">
          <h2>Event Detail</h2>
          <button className="log-modal-close" onClick={onClose}><HiOutlineXMark /></button>
        </div>
        <div className="log-modal-body">
          <div className="log-detail-row"><span className="log-detail-label">Timestamp</span><span className="log-detail-value">{new Date(log.timestamp).toLocaleString()}</span></div>
          <div className="log-detail-row"><span className="log-detail-label">Action</span><span className="log-detail-value" style={{ textTransform: 'uppercase', fontWeight: 900 }}>{log.action}</span></div>
          <div className="log-detail-row"><span className="log-detail-label">User</span><span className="log-detail-value">{log.userName || log.userId}</span></div>
          <div className="log-detail-row"><span className="log-detail-label">Resource</span><span className="log-detail-value">{log.resource}</span></div>
          <div className="log-detail-row"><span className="log-detail-label">Severity</span><span className="log-detail-value"><span className={`audit-severity ${log.severity}`} style={{ display: 'inline-block', padding: '2px 8px', border: '2px solid', fontSize: '0.6rem', fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{log.severity}</span></span></div>
          <div className="log-detail-row"><span className="log-detail-label">IP Address</span><span className="log-detail-value">{log.ipAddress || '—'}</span></div>
          {log.description && <div className="log-detail-row"><span className="log-detail-label">Description</span><span className="log-detail-value">{log.description}</span></div>}
          {log.metadata && (
            <div className="log-detail-json">{JSON.stringify(log.metadata, null, 2)}</div>
          )}
        </div>
      </div>
    </div>
  );
}

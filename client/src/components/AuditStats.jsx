import { HiOutlineDocumentText, HiOutlineCheckCircle, HiOutlineXCircle, HiOutlineExclamationTriangle } from 'react-icons/hi2';
import './AuditStats.css';

export default function AuditStats({ stats }) {
  const cards = [
    { label: 'Total Events', value: stats.total, icon: <HiOutlineDocumentText />, color: 'blue' },
    { label: 'Successful', value: stats.success, icon: <HiOutlineCheckCircle />, color: 'green' },
    { label: 'Failed', value: stats.failure, icon: <HiOutlineXCircle />, color: 'red' },
    { label: 'Critical', value: stats.critical, icon: <HiOutlineExclamationTriangle />, color: 'amber' },
  ];

  return (
    <div className="stats-grid">
      {cards.map((c) => (
        <div key={c.label} className={`stat-card stat-${c.color}`}>
          <div className="stat-icon">{c.icon}</div>
          <div className="stat-body">
            <span className="stat-number">{c.value}</span>
            <span className="stat-label">{c.label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

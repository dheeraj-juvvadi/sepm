import './AuditFilters.css';

export default function AuditFilters({ filters, onChange }) {
  return (
    <div className="audit-filters">
      <input
        className="audit-filter-input"
        placeholder="Search audit logs…"
        value={filters.search}
        onChange={e => onChange('search', e.target.value)}
      />
      <select className="audit-filter-select" value={filters.severity} onChange={e => onChange('severity', e.target.value)}>
        <option value="all">All Severity</option>
        <option value="critical">Critical</option>
        <option value="warning">Warning</option>
        <option value="info">Info</option>
      </select>
      <select className="audit-filter-select" value={filters.action} onChange={e => onChange('action', e.target.value)}>
        <option value="all">All Actions</option>
        <option value="create">Create</option>
        <option value="update">Update</option>
        <option value="delete">Delete</option>
        <option value="login">Login</option>
        <option value="logout">Logout</option>
      </select>
      <select className="audit-filter-select" value={filters.dateRange} onChange={e => onChange('dateRange', e.target.value)}>
        <option value="all">All Time</option>
        <option value="today">Today</option>
        <option value="week">This Week</option>
        <option value="month">This Month</option>
      </select>
    </div>
  );
}

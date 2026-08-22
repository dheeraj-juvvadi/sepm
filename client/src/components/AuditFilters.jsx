import { HiOutlineMagnifyingGlass } from 'react-icons/hi2';
import './AuditFilters.css';

export default function AuditFilters({ filters, onChange, categories }) {
  return (
    <div className="filters-bar">
      <div className="search-box">
        <HiOutlineMagnifyingGlass />
        <input
          type="text"
          aria-label="Search audit actions, users, and resources"
          placeholder="Search actions, users, resources..."
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
        />
      </div>

      <div className="filter-group">
        <select value={filters.category} onChange={(e) => onChange('category', e.target.value)}>
          <option value="all">All Categories</option>
          {categories.map(c => (
            <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
          ))}
        </select>

        <select value={filters.severity} onChange={(e) => onChange('severity', e.target.value)}>
          <option value="all">All Severities</option>
          <option value="info">Info</option>
          <option value="warning">Warning</option>
          <option value="critical">Critical</option>
        </select>

        <select value={filters.status} onChange={(e) => onChange('status', e.target.value)}>
          <option value="all">All Statuses</option>
          <option value="success">Success</option>
          <option value="failure">Failure</option>
        </select>
      </div>
    </div>
  );
}

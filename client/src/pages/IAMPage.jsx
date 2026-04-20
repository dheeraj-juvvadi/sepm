import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchIAMUsers, updateUserRole, toggleUserStatus, fetchRoles, inviteUser } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import toast from 'react-hot-toast';
import {
  HiOutlineUserPlus,
  HiOutlinePencilSquare,
  HiOutlineShieldCheck,
  HiOutlineShieldExclamation,
  HiOutlineMagnifyingGlass,
  HiOutlineCheckCircle,
  HiOutlineXCircle,
  HiOutlineXMark,
} from 'react-icons/hi2';
import './IAMPage.css';

const ROLE_COLORS = {
  admin: { bg: 'rgba(204,0,0,0.10)', color: '#CC0000', border: 'rgba(204,0,0,0.25)' },
  developer: { bg: 'rgba(91,141,184,0.10)', color: '#5B8DB8', border: 'rgba(91,141,184,0.25)' },
  viewer: { bg: 'rgba(74,158,111,0.10)', color: '#4A9E6F', border: 'rgba(74,158,111,0.25)' },
  operator: { bg: 'rgba(200,155,60,0.10)', color: '#C89B3C', border: 'rgba(200,155,60,0.25)' },
  member: { bg: 'rgba(155,125,184,0.10)', color: '#9B7DB8', border: 'rgba(155,125,184,0.25)' },
  auditor: { bg: 'rgba(94,173,164,0.10)', color: '#5EADA4', border: 'rgba(94,173,164,0.25)' },
};

const PERMISSION_MAP = {
  admin: ['Full Access', 'User Management', 'Billing', 'Audit Logs', 'Security Settings', 'API Keys', 'Deployments'],
  developer: ['Read/Write Resources', 'Deployments', 'CI/CD Pipelines', 'Logs', 'API Keys'],
  operator: ['Read/Write Resources', 'Monitoring', 'Incident Management', 'Logs'],
  viewer: ['Read-Only Access', 'View Dashboards', 'View Logs'],
  member: ['Read/Write Resources', 'View Dashboards', 'View Logs'],
  auditor: ['Read-Only Access', 'Audit Logs', 'Compliance Reports', 'Security Events'],
};

export default function IAMPage() {
  const { tenant, user, refreshSession } = useAuth();
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const [u, r] = await Promise.all([fetchIAMUsers(), fetchRoles()]);
      setUsers(u);
      setRoles(r);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const filteredUsers = users.filter(u => {
    const matchSearch = !search || u.fullName.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === 'all' || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const handleRoleChange = async (userId, newRole) => {
    try {
      await updateUserRole(userId, newRole);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
      // If we changed our own role, refresh the session to update permissions
      if (userId === user?.id) refreshSession();
      toast.success('Role updated successfully');
      setEditingUser(null);
    } catch {
      toast.error('Failed to update role');
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await toggleUserStatus(userId, newStatus);
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, status: newStatus } : u));
      toast.success(`User ${newStatus === 'active' ? 'activated' : 'suspended'}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const handleInvite = async (email, role) => {
    try {
      const newUser = await inviteUser(email, role);
      setUsers(prev => [...prev, newUser]);
      toast.success(`Invitation sent to ${email}`);
      setShowInviteModal(false);
    } catch {
      toast.error('Failed to send invitation');
    }
  };

  const stats = {
    total: users.length,
    active: users.filter(u => u.status === 'active').length,
    admins: users.filter(u => u.role === 'admin').length,
    mfaEnabled: users.filter(u => u.mfaEnabled).length,
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>IAM Management</h1>
            <p>Manage users, roles & permissions for <strong>{tenant?.name}</strong></p>
          </div>
          <div className="header-actions">
            <button className="btn-primary-sm" onClick={() => setShowInviteModal(true)}>
              <HiOutlineUserPlus /> Invite User
            </button>
          </div>
        </header>

        {/* Stats */}
        <div className="iam-stats">
          <div className="iam-stat-card">
            <span className="iam-stat-val">{stats.total}</span>
            <span className="iam-stat-lbl">Total Users</span>
          </div>
          <div className="iam-stat-card">
            <span className="iam-stat-val">{stats.active}</span>
            <span className="iam-stat-lbl">Active</span>
          </div>
          <div className="iam-stat-card">
            <span className="iam-stat-val">{stats.admins}</span>
            <span className="iam-stat-lbl">Admins</span>
          </div>
          <div className="iam-stat-card">
            <span className="iam-stat-val">{stats.mfaEnabled}</span>
            <span className="iam-stat-lbl">MFA Enabled</span>
          </div>
        </div>

        {/* Filters */}
        <div className="iam-filters">
          <div className="search-box">
            <HiOutlineMagnifyingGlass />
            <input placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
            <option value="all">All Roles</option>
            {roles.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
          </select>
        </div>

        {/* Users Table */}
        <div className="iam-table-card">
          {loading ? (
            <div className="table-loading"><div className="loading-spinner"></div><span>Loading users...</span></div>
          ) : (
            <table className="iam-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>MFA</th>
                  <th>Last Active</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map(u => (
                  <tr key={u.id} className={u.status === 'suspended' ? 'row-suspended' : ''}>
                    <td>
                      <div className="user-cell-iam" onClick={() => setSelectedUser(u)}>
                        <div className="user-avatar-iam" style={{ background: `linear-gradient(135deg, ${ROLE_COLORS[u.role]?.color || '#64748b'}33, ${ROLE_COLORS[u.role]?.color || '#64748b'}66)`, color: ROLE_COLORS[u.role]?.color }}>
                          {u.avatar}
                        </div>
                        <div>
                          <div className="user-name-iam">{u.fullName}</div>
                          <div className="user-email-iam">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      {editingUser === u.id ? (
                        <select className="role-select" value={u.role} onChange={e => handleRoleChange(u.id, e.target.value)} onBlur={() => setEditingUser(null)} autoFocus>
                          {roles.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      ) : (
                        <span className="role-badge" style={{ background: ROLE_COLORS[u.role]?.bg, color: ROLE_COLORS[u.role]?.color, borderColor: ROLE_COLORS[u.role]?.border }} onClick={() => setEditingUser(u.id)}>
                          {u.role} <HiOutlinePencilSquare size={12} />
                        </span>
                      )}
                    </td>
                    <td>
                      <span className={`status-badge-iam status-${u.status}`}>
                        {u.status === 'active' ? <HiOutlineCheckCircle /> : <HiOutlineXCircle />}
                        {u.status}
                      </span>
                    </td>
                    <td>
                      {u.mfaEnabled ? (
                        <span className="mfa-on"><HiOutlineShieldCheck /> Enabled</span>
                      ) : (
                        <span className="mfa-off"><HiOutlineShieldExclamation /> Disabled</span>
                      )}
                    </td>
                    <td><span className="time-cell">{u.lastActive}</span></td>
                    <td>
                      <div className="action-btns">
                        <button className="action-btn" onClick={() => setEditingUser(u.id)} title="Change role">
                          <HiOutlinePencilSquare />
                        </button>
                        <button
                          className={`action-btn ${u.status === 'active' ? 'btn-danger' : 'btn-success'}`}
                          onClick={() => handleToggleStatus(u.id, u.status)}
                          title={u.status === 'active' ? 'Suspend user' : 'Activate user'}
                        >
                          {u.status === 'active' ? <HiOutlineXCircle /> : <HiOutlineCheckCircle />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* User Detail Panel */}
        {selectedUser && (
          <UserDetailPanel user={selectedUser} onClose={() => setSelectedUser(null)} />
        )}

        {/* Invite Modal */}
        {showInviteModal && (
          <InviteModal roles={roles} onInvite={handleInvite} onClose={() => setShowInviteModal(false)} />
        )}
      </main>
    </div>
  );
}

function UserDetailPanel({ user, onClose }) {
  const permissions = PERMISSION_MAP[user.role] || [];
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content user-detail-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>User Details</h3>
          <button className="modal-close" onClick={onClose}><HiOutlineXMark /></button>
        </div>
        <div className="modal-body">
          <div className="user-detail-top">
            <div className="user-avatar-lg" style={{ background: `linear-gradient(135deg, ${ROLE_COLORS[user.role]?.color}33, ${ROLE_COLORS[user.role]?.color}66)`, color: ROLE_COLORS[user.role]?.color }}>
              {user.avatar}
            </div>
            <div>
              <h4>{user.fullName}</h4>
              <p>{user.email}</p>
              <span className="role-badge" style={{ background: ROLE_COLORS[user.role]?.bg, color: ROLE_COLORS[user.role]?.color }}>{user.role}</span>
            </div>
          </div>
          <div className="detail-section">
            <h5>Permissions ({permissions.length})</h5>
            <div className="permissions-grid">
              {permissions.map(p => (
                <span key={p} className="permission-tag"><HiOutlineCheckCircle /> {p}</span>
              ))}
            </div>
          </div>
          <div className="detail-section">
            <h5>Account Info</h5>
            <div className="info-grid">
              <div className="info-row"><span>Status</span><span className={`status-badge-iam status-${user.status}`}>{user.status}</span></div>
              <div className="info-row"><span>MFA</span><span>{user.mfaEnabled ? '✅ Enabled' : '❌ Disabled'}</span></div>
              <div className="info-row"><span>Last Active</span><span>{user.lastActive}</span></div>
              <div className="info-row"><span>Created</span><span>{user.createdAt}</span></div>
              <div className="info-row"><span>User ID</span><code>{user.id}</code></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function InviteModal({ roles, onInvite, onClose }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('viewer');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email) { toast.error('Email is required'); return; }
    onInvite(email, role);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>Invite User</h3>
          <button className="modal-close" onClick={onClose}><HiOutlineXMark /></button>
        </div>
        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-group">
            <label>Email Address</label>
            <input type="email" placeholder="colleague@company.com" value={email} onChange={e => setEmail(e.target.value)} autoFocus />
          </div>
          <div className="form-group">
            <label>Role</label>
            <select value={role} onChange={e => setRole(e.target.value)}>
              {roles.map(r => <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>Permissions Preview</label>
            <div className="permissions-grid">
              {(PERMISSION_MAP[role] || []).map(p => (
                <span key={p} className="permission-tag"><HiOutlineCheckCircle /> {p}</span>
              ))}
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary-sm"><HiOutlineUserPlus /> Send Invite</button>
          </div>
        </form>
      </div>
    </div>
  );
}

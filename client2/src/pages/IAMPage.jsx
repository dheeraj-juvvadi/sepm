import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchIAMUsers, updateUserRole, inviteUser } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import { HiOutlinePlus } from 'react-icons/hi2';
import toast from 'react-hot-toast';
import './IAMPage.css';

export default function IAMPage() {
  const { tenant, hasPermission } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showInvite, setShowInvite] = useState(false);
  const [inviteForm, setInviteForm] = useState({ fullName: '', email: '', role: 'viewer' });

  const loadUsers = () => { fetchIAMUsers().then(u => { setUsers(u); setLoading(false); }).catch(() => setLoading(false)); };
  useEffect(() => { loadUsers(); }, []);

  const filtered = users.filter(u => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) || u.role.toLowerCase().includes(q);
  });

  const counts = { total: users.length, admins: users.filter(u => u.role === 'admin').length, active: users.filter(u => u.status === 'active').length, roles: [...new Set(users.map(u => u.role))].length };

  const handleRoleChange = async (userId, newRole) => {
    if (!hasPermission('iam', 'write')) { toast.error('No permission'); return; }
    try { await updateUserRole(userId, newRole); loadUsers(); toast.success('Role updated'); } catch (e) { toast.error(e.message); }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!inviteForm.fullName || !inviteForm.email) { toast.error('Fill all fields'); return; }
    try { await inviteUser(inviteForm.email, inviteForm.role); loadUsers(); setShowInvite(false); setInviteForm({ fullName: '', email: '', role: 'viewer' }); toast.success('User invited'); } catch (e) { toast.error(e.message); }
  };

  return (
    <div className="iam-layout">
      <Sidebar />
      <main className="iam-main">
        <header className="iam-header">
          <div>
            <h1>IAM</h1>
            <p>{tenant?.name} — Access Control</p>
          </div>
          {hasPermission('iam', 'write') && (
            <button className="iam-btn" onClick={() => setShowInvite(true)}><HiOutlinePlus /> Invite User</button>
          )}
        </header>

        <div className="iam-stats-row">
          <div className="iam-stat"><span className="iam-stat-num">{counts.total}</span><span className="iam-stat-label">Users</span></div>
          <div className="iam-stat"><span className="iam-stat-num">{counts.active}</span><span className="iam-stat-label">Active</span></div>
          <div className="iam-stat"><span className="iam-stat-num">{counts.admins}</span><span className="iam-stat-label">Admins</span></div>
          <div className="iam-stat"><span className="iam-stat-num">{counts.roles}</span><span className="iam-stat-label">Roles</span></div>
        </div>

        <div className="iam-toolbar">
          <input className="iam-search" placeholder="Search users…" value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {loading ? (
          <div className="iam-empty">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="iam-empty">No users found</div>
        ) : (
          <div className="iam-table-wrap">
            <table className="iam-table">
              <thead>
                <tr><th>User</th><th>Role</th><th>Status</th><th>Last Active</th>{hasPermission('iam', 'write') && <th>Actions</th>}</tr>
              </thead>
              <tbody>
                {filtered.map(u => (
                  <tr key={u.id}>
                    <td>
                      <div className="iam-user-cell">
                        <div className="iam-user-avatar">{u.fullName.split(' ').map(n => n[0]).join('')}</div>
                        <div>
                          <div className="iam-user-name">{u.fullName}</div>
                          <div className="iam-user-email">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`iam-role-badge ${u.role}`}>{u.role}</span></td>
                    <td><span className={`iam-status-dot ${u.status === 'active' ? '' : 'inactive'}`}>{u.status}</span></td>
                    <td style={{ fontSize: '0.75rem', color: 'var(--swiss-muted)' }}>{u.lastActive ? new Date(u.lastActive).toLocaleDateString() : '—'}</td>
                    {hasPermission('iam', 'write') && (
                      <td>
                        <select className="iam-action-btn" value={u.role} onChange={e => handleRoleChange(u.id, e.target.value)} style={{ cursor: 'pointer' }}>
                          {['admin', 'developer', 'operator', 'viewer'].map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {showInvite && (
          <div className="iam-modal-overlay" onClick={() => setShowInvite(false)}>
            <div className="iam-modal" onClick={e => e.stopPropagation()}>
              <h2>Invite User</h2>
              <form onSubmit={handleInvite}>
                <div className="form-group">
                  <label>Full Name</label>
                  <input value={inviteForm.fullName} onChange={e => setInviteForm({ ...inviteForm, fullName: e.target.value })} placeholder="John Doe" />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input type="email" value={inviteForm.email} onChange={e => setInviteForm({ ...inviteForm, email: e.target.value })} placeholder="john@company.com" />
                </div>
                <div className="form-group">
                  <label>Role</label>
                  <select value={inviteForm.role} onChange={e => setInviteForm({ ...inviteForm, role: e.target.value })}>
                    {['admin', 'developer', 'operator', 'viewer'].map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </div>
                <div className="iam-modal-actions">
                  <button type="button" className="iam-btn cancel" onClick={() => setShowInvite(false)}>Cancel</button>
                  <button type="submit" className="iam-btn">Invite</button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

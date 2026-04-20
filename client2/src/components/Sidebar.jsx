import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HiOutlineCloud,
  HiOutlineSquares2X2,
  HiOutlineDocumentText,
  HiOutlineCog6Tooth,
  HiOutlineArrowRightOnRectangle,
  HiOutlineServerStack,
  HiOutlineGlobeAlt,
  HiOutlineUsers,
  HiOutlineCurrencyDollar,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import './Sidebar.css';

export default function Sidebar() {
  const { user, tenant, logout, hasPermission } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Signed out');
    navigate('/');
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div className="sidebar-logo">
          <HiOutlineCloud />
          <span>CloudNexus</span>
        </div>

        {tenant && (
          <div className="tenant-badge">
            <span className="tenant-name">{tenant.name}</span>
            <span className={`plan-badge plan-${tenant.plan}`}>{tenant.plan}</span>
          </div>
        )}

        <nav className="sidebar-nav">
          <div className="nav-section">
            <span className="nav-section-title">Main</span>
            <NavLink to="/dashboard" className="nav-item" end>
              <HiOutlineSquares2X2 /> <span>Dashboard</span>
            </NavLink>
            {hasPermission('services') && (
              <NavLink to="/services" className="nav-item">
                <HiOutlineServerStack /> <span>Services</span>
              </NavLink>
            )}
            {hasPermission('deployments') && (
              <NavLink to="/deployments" className="nav-item">
                <HiOutlineGlobeAlt /> <span>Deployments</span>
              </NavLink>
            )}
          </div>

          {(hasPermission('auditLogs') || hasPermission('iam')) && (
            <div className="nav-section">
              <span className="nav-section-title">Security</span>
              {hasPermission('auditLogs') && (
                <NavLink to="/audit-logs" className="nav-item">
                  <HiOutlineDocumentText /> <span>Audit Logs</span>
                </NavLink>
              )}
              {hasPermission('iam') && (
                <NavLink to="/iam" className="nav-item">
                  <HiOutlineUsers /> <span>IAM</span>
                </NavLink>
              )}
            </div>
          )}

          <div className="nav-section">
            <span className="nav-section-title">Account</span>
            {hasPermission('billing') && (
              <NavLink to="/billing" className="nav-item">
                <HiOutlineCurrencyDollar /> <span>Billing</span>
              </NavLink>
            )}
            <a href="#" className="nav-item" onClick={(e) => { e.preventDefault(); toast('Settings coming soon'); }}>
              <HiOutlineCog6Tooth /> <span>Settings</span>
            </a>
          </div>
        </nav>
      </div>

      <div className="sidebar-bottom">
        <div className="sidebar-user">
          <div className="user-avatar">{user?.avatar}</div>
          <div className="user-info">
            <span className="user-name">{user?.fullName}</span>
            <span className="user-role">{user?.role}</span>
          </div>
          <button className="logout-btn" onClick={handleLogout} title="Sign out">
            <HiOutlineArrowRightOnRectangle />
          </button>
        </div>
      </div>
    </aside>
  );
}

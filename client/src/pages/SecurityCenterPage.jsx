import { useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import Sidebar from '../components/Sidebar';
import { HiOutlineShieldCheck, HiOutlineKey, HiOutlineLockClosed, HiOutlineBellAlert } from 'react-icons/hi2';
import './SecurityCenterPage.css';

const SECURITY_CONTROLS = [
  { id: 'sso', title: 'Single Sign-On', status: 'Enforced', detail: 'SAML identity provider with automatic session expiry.', icon: HiOutlineKey },
  { id: 'secrets', title: 'Secret Rotation', status: 'Healthy', detail: 'Production credentials rotate every 30 days.', icon: HiOutlineLockClosed },
  { id: 'mfa', title: 'Multi-Factor Authentication', status: 'Partial', detail: 'Two accounts still need hardware-key enrollment.', icon: HiOutlineShieldCheck },
  { id: 'alerts', title: 'Threat Notifications', status: 'Live', detail: 'Critical events page the on-call operator within 60 seconds.', icon: HiOutlineBellAlert },
];

export default function SecurityCenterPage() {
  const { tenant } = useAuth();
  const posture = useMemo(() => Math.round((SECURITY_CONTROLS.length - 1) / SECURITY_CONTROLS.length * 100), []);

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Security Center</h1>
            <p>Continuous protection posture for <strong>{tenant?.name}</strong></p>
          </div>
        </header>
        <section className="security-hero" aria-label="Security posture">
          <div>
            <span className="security-kicker">Posture score</span>
            <strong>{posture}%</strong>
            <p>One enrollment gap is blocking a perfect rating.</p>
          </div>
          <div className="security-pulse" aria-hidden="true" />
        </section>
        <div className="security-grid">
          {SECURITY_CONTROLS.map((control) => {
            const ControlIcon = control.icon;
            return (
            <article key={control.id} className="security-card">
              <ControlIcon />
              <h2>{control.title}</h2>
              <span>{control.status}</span>
              <p>{control.detail}</p>
            </article>
            );
          })}
        </div>
      </main>
    </div>
  );
}

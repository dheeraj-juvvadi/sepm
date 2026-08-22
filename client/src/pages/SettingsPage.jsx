import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import Sidebar from '../components/Sidebar';
import toast from 'react-hot-toast';
import { HiOutlineCog6Tooth } from 'react-icons/hi2';
import './SettingsPage.css';

const REGIONS = ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-south-1'];

export default function SettingsPage() {
  const { tenant, user } = useAuth();
  const [settings, setSettings] = useState({
    region: tenant?.region || REGIONS[0],
    maintenanceWindow: '02:00',
    notifications: true,
    compactMode: false,
  });

  const update = (field, value) => setSettings(prev => ({ ...prev, [field]: value }));
  const save = event => {
    event.preventDefault();
    toast.success('Workspace settings saved locally');
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div><h1>Settings</h1><p>Operate the control room for <strong>{tenant?.name}</strong></p></div>
          <HiOutlineCog6Tooth className="settings-gear" />
        </header>
        <form className="settings-panel" onSubmit={save}>
          <label>
            Primary region
            <select value={settings.region} onChange={event => update('region', event.target.value)}>
              {REGIONS.map(region => <option key={region}>{region}</option>)}
            </select>
          </label>
          <label>
            Maintenance window
            <input type="time" value={settings.maintenanceWindow} onChange={event => update('maintenanceWindow', event.target.value)} />
          </label>
          <label className="settings-switch">
            <input type="checkbox" role="switch" checked={settings.notifications} onChange={event => update('notifications', event.target.checked)} />
            Critical notifications
          </label>
          <label className="settings-switch">
            <input type="checkbox" role="switch" checked={settings.compactMode} onChange={event => update('compactMode', event.target.checked)} />
            Compact operator density
          </label>
          <footer>
            <span>Signed in as {user?.email}</span>
            <button className="btn-primary" type="submit">Save configuration</button>
          </footer>
        </form>
      </main>
    </div>
  );
}

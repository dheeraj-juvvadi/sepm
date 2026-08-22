import { useState } from 'react';
import { HiOutlineCog6Tooth } from 'react-icons/hi2';

const REGIONS = ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-south-1'];
const RUNTIMES = ['container-apps', 'lambda', 'ecs-fargate', 'ec2', 'managed-postgres'];

export default function ServicesConfigEditor({ service, onSave, onCancel }) {
  const [runtime, setRuntime] = useState(service.runtime);
  const [region, setRegion] = useState(service.region);
  const [envVars, setEnvVars] = useState(String(service.envVars));
  const [secrets, setSecrets] = useState(String(service.secrets));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async event => {
    event.preventDefault();
    const nextEnvVars = Number.parseInt(envVars, 10);
    const nextSecrets = Number.parseInt(secrets, 10);
    if (!Number.isInteger(nextEnvVars) || nextEnvVars < 0 || !Number.isInteger(nextSecrets) || nextSecrets < 0) {
      setError('Environment variables and secrets must be zero or greater.');
      return;
    }
    if (nextSecrets > nextEnvVars) {
      setError('A service cannot have more secrets than configured variables.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await onSave(service.id, { runtime, region, envVars: nextEnvVars, secrets: nextSecrets });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="edit-panel" onSubmit={submit}>
      <h4><HiOutlineCog6Tooth /> Runtime Configuration</h4>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="edit-row"><label htmlFor="service-runtime">Runtime</label>
        <select id="service-runtime" value={runtime} onChange={event => setRuntime(event.target.value)}>
          {[...new Set([runtime, ...RUNTIMES])].map(option => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>
      <div className="edit-row"><label htmlFor="service-region">Region</label>
        <select id="service-region" value={region} onChange={event => setRegion(event.target.value)}>
          {[...new Set([region, ...REGIONS])].map(option => <option key={option} value={option}>{option}</option>)}
        </select>
      </div>
      <div className="edit-row"><label htmlFor="service-env-vars">Environment variables</label>
        <input id="service-env-vars" type="number" inputMode="numeric" value={envVars} onChange={event => setEnvVars(event.target.value)} />
      </div>
      <div className="edit-row"><label htmlFor="service-secrets">Encrypted secrets</label>
        <input id="service-secrets" type="number" inputMode="numeric" value={secrets} onChange={event => setSecrets(event.target.value)} />
      </div>
      <div className="edit-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary-sm" disabled={saving}>{saving ? 'Saving...' : 'Save Configuration'}</button>
      </div>
    </form>
  );
}

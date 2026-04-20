import { useMemo, useState } from 'react';
import {
  HiOutlineCheckCircle,
  HiOutlineCloudArrowUp,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineRocketLaunch,
} from 'react-icons/hi2';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import './DeploymentCustomizationPage.css';

const STEPS = [
  { id: 'platform', title: 'Platform Setup' },
  { id: 'us8', title: 'US #8 Website Speed & Availability' },
  { id: 'us6', title: 'US #6 LMS Video Streaming' },
  { id: 'us7', title: 'US #7 Data Protection & Recovery' },
  { id: 'storage', title: 'Storage & Protection' },
  { id: 'compute', title: 'Compute & Performance' },
  { id: 'scaling', title: 'Automatic Scaling' },
  { id: 'security', title: 'Security & Network' },
  { id: 'operations', title: 'Operations & Monitoring' },
  { id: 'governance', title: 'Cost & Governance' },
  { id: 'review', title: 'Review & Launch' },
];

const STORAGE_OPTIONS = [
  {
    id: 'archival-storage',
    label: 'Archival Storage',
    description: 'Low-cost cold storage for long-term retention, compliance, and infrequently accessed research data.',
  },
  {
    id: 'standard-storage',
    label: 'Standard Storage',
    description: 'Balanced cost and performance for day-to-day workloads and moderate access frequency.',
  },
  {
    id: 'premium-storage',
    label: 'Premium Storage',
    description: 'High-throughput storage for latency-sensitive services and heavy read/write operations.',
  },
];

const PROTECTION_OPTIONS = [
  {
    id: 'daily-versioned-backups',
    label: 'Versioned Backups',
    description: 'Stores version history to recover from accidental overwrite, corruption, and bad releases.',
  },
  {
    id: 'immutable-backups',
    label: 'Immutable Backup Vault',
    description: 'Prevents tampering and ransomware-style deletion by locking backup snapshots for retention windows.',
  },
  {
    id: 'cross-region-replication',
    label: 'Cross-Region Replication',
    description: 'Maintains standby data copies in a second region for disaster recovery and business continuity.',
  },
];

const CPU_OPTIONS = [
  {
    id: 'balanced-cpu',
    label: 'Balanced CPU',
    description: 'Cost-efficient baseline for steady workloads with consistent response times.',
  },
  {
    id: 'ha-cpu',
    label: 'High Availability CPU',
    description: 'Reserves compute headroom to maintain service continuity and stable performance during failovers or traffic spikes.',
  },
  {
    id: 'training-cpu',
    label: 'Training Optimized CPU',
    description: 'Higher compute capacity designed to reduce model training time and improve throughput for faster experimentation.',
  },
];

const WEBSITE_OPT_OPTIONS = [
  {
    id: 'edge-cdn-caching',
    label: 'Edge CDN + Smart Caching',
    description: 'Serves static assets from edge nodes to lower latency and improve first load for global visitors.',
  },
  {
    id: 'image-js-optimization',
    label: 'Image + JS Optimization',
    description: 'Applies compression, minification, and deferred loading to improve page rendering speed.',
  },
  {
    id: 'route-prefetching',
    label: 'Route Prefetching',
    description: 'Preloads likely next pages to reduce navigation delay and improve browsing smoothness.',
  },
];

const STREAMING_OPTIONS = [
  {
    id: 'adaptive-bitrate-streaming',
    label: 'Adaptive Bitrate Streaming',
    description: 'Adjusts quality by network conditions to avoid stalls and keep lecture playback smooth.',
  },
  {
    id: 'multi-cdn-streaming',
    label: 'Multi-CDN Delivery',
    description: 'Routes video traffic across multiple delivery networks to improve uptime and peak-hour resilience.',
  },
  {
    id: 'transcoding-ladder',
    label: 'Transcoding Ladder',
    description: 'Prepares multiple quality profiles so learners receive stable playback across devices and bandwidths.',
  },
];

const SCALING_OPTIONS = [
  {
    id: 'manual-scaling',
    label: 'Manual Scaling',
    description: 'Fixed instances controlled by operators; best for predictable workloads and strict budget control.',
  },
  {
    id: 'ha-auto-scaling',
    label: 'Auto Scaling for High Availability',
    description: 'Automatically adds instances on load increase to keep services available and reduce outage risk.',
  },
  {
    id: 'training-auto-scaling',
    label: 'Auto Scaling for Faster Training',
    description: 'Dynamically allocates more compute to training pipelines so jobs complete faster during peak processing windows.',
  },
];

const AVAILABILITY_OPTIONS = [
  {
    id: 'single-zone',
    label: 'Single Zone',
    description: 'Lower cost baseline suited for non-critical workloads.',
  },
  {
    id: 'multi-zone',
    label: 'Multi-Zone High Availability',
    description: 'Distributes workloads across zones to tolerate single-zone failures with minimal disruption.',
  },
  {
    id: 'multi-region-failover',
    label: 'Multi-Region Failover',
    description: 'Adds regional redundancy for critical public services and uninterrupted user access.',
  },
];

const NETWORK_OPTIONS = [
  {
    id: 'public',
    label: 'Public Endpoint',
    description: 'Direct internet access with TLS and WAF protections for external consumers.',
  },
  {
    id: 'private',
    label: 'Private Network',
    description: 'Internal-only service exposure through private network boundaries and controlled ingress.',
  },
];

const MONITORING_OPTIONS = [
  {
    id: 'standard-monitoring',
    label: 'Standard Monitoring',
    description: 'Core application metrics, logs, and baseline alert rules for operational visibility.',
  },
  {
    id: 'advanced-monitoring',
    label: 'Advanced Monitoring',
    description: 'Deep tracing, SLO dashboards, anomaly alerts, and incident workflows for production readiness.',
  },
];

function OptionGroup({ title, subtitle, name, selected, options, onChange }) {
  return (
    <div className="deploy-options-subgroup">
      <div className="deploy-options-section-header">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      <div className="deploy-options-list">
        {options.map((option) => (
          <label key={option.id} className={`deploy-option-card ${selected === option.id ? 'selected' : ''}`}>
            <div className="deploy-option-row">
              <input
                type="radio"
                name={name}
                value={option.id}
                checked={selected === option.id}
                onChange={() => onChange(option.id)}
              />
              <span className="deploy-option-title">{option.label}</span>
            </div>
            <p className="deploy-option-description">{option.description}</p>
          </label>
        ))}
      </div>
    </div>
  );
}

function findLabel(options, id) {
  return options.find((opt) => opt.id === id)?.label || 'Not set';
}

export default function DeploymentCustomizationPage() {
  const { tenant } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [formState, setFormState] = useState({
    deploymentName: '',
    environment: 'production',
    region: 'eastus',
    websiteOptimization: 'edge-cdn-caching',
    lcpTargetMs: '2000',
    portfolioAvailabilityGoal: '99.95',
    streamingPipeline: 'adaptive-bitrate-streaming',
    startupDelaySec: '2.0',
    streamConcurrency: '3000',
    dataProtection: 'immutable-backups',
    rpoMinutes: '15',
    rtoMinutes: '60',
    recoveryDrill: 'monthly',
    storage: 'standard-storage',
    backupPlan: 'daily',
    retention: '365',
    cpu: 'ha-cpu',
    runtime: 'container-apps',
    scaling: 'ha-auto-scaling',
    availabilityStrategy: 'multi-zone',
    minInstances: '2',
    maxInstances: '12',
    authMode: 'managed-identity',
    network: 'public',
    monitoring: 'advanced-monitoring',
    sloTarget: '99.9',
    budgetLimit: '10000',
    ownerTag: '',
    projectTag: '',
  });

  const updateField = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const isCurrentStepValid = useMemo(() => {
    if (activeStep === 0) {
      return Boolean(formState.deploymentName.trim() && formState.region);
    }
    if (activeStep === 1) {
      return Boolean(formState.websiteOptimization && formState.lcpTargetMs && formState.portfolioAvailabilityGoal);
    }
    if (activeStep === 2) {
      return Boolean(formState.streamingPipeline && formState.startupDelaySec && formState.streamConcurrency);
    }
    if (activeStep === 3) {
      return Boolean(formState.dataProtection && formState.rpoMinutes && formState.rtoMinutes && formState.recoveryDrill);
    }
    if (activeStep === 4) {
      return Boolean(formState.storage && formState.backupPlan && formState.retention);
    }
    if (activeStep === 5) {
      return Boolean(formState.cpu && formState.runtime);
    }
    if (activeStep === 6) {
      return Boolean(formState.scaling && formState.availabilityStrategy && formState.minInstances && formState.maxInstances);
    }
    if (activeStep === 7) {
      return Boolean(formState.authMode && formState.network);
    }
    if (activeStep === 8) {
      return Boolean(formState.monitoring && formState.sloTarget);
    }
    if (activeStep === 9) {
      return Boolean(formState.budgetLimit && formState.ownerTag.trim() && formState.projectTag.trim());
    }
    return true;
  }, [activeStep, formState]);

  const selectedLabels = useMemo(() => {
    return {
      storageLabel: findLabel(STORAGE_OPTIONS, formState.storage),
      protectionLabel: findLabel(PROTECTION_OPTIONS, formState.dataProtection),
      cpuLabel: findLabel(CPU_OPTIONS, formState.cpu),
      websiteLabel: findLabel(WEBSITE_OPT_OPTIONS, formState.websiteOptimization),
      streamingLabel: findLabel(STREAMING_OPTIONS, formState.streamingPipeline),
      scalingLabel: findLabel(SCALING_OPTIONS, formState.scaling),
      availabilityLabel: findLabel(AVAILABILITY_OPTIONS, formState.availabilityStrategy),
      monitoringLabel: findLabel(MONITORING_OPTIONS, formState.monitoring),
    };
  }, [formState]);

  const handleSave = () => {
    toast.success('Onboarding draft saved');
  };

  const handleLaunch = () => {
    toast.success('Deployment onboarding completed. Provisioning started.');
  };

  const handleNext = () => {
    if (!isCurrentStepValid) {
      toast.error('Please complete required fields in this step');
      return;
    }
    if (activeStep < STEPS.length - 1) {
      setActiveStep((prev) => prev + 1);
    }
  };

  const handleBack = () => {
    if (activeStep > 0) {
      setActiveStep((prev) => prev - 1);
    }
  };

  const renderStepContent = () => {
    if (activeStep === 0) {
      return (
        <section className="deploy-options-section">
          <div className="deploy-options-section-header">
            <h2>Platform Setup</h2>
            <p>Set the base deployment identity and target region for this onboarding run.</p>
          </div>

          <div className="deployment-form-grid">
            <label className="deploy-field deploy-field-wide">
              <span>Deployment Name</span>
              <input
                type="text"
                value={formState.deploymentName}
                onChange={(e) => updateField('deploymentName', e.target.value)}
                placeholder="portfolio-edge-prod"
              />
            </label>

            <label className="deploy-field">
              <span>Environment</span>
              <select value={formState.environment} onChange={(e) => updateField('environment', e.target.value)}>
                <option value="production">Production</option>
                <option value="staging">Staging</option>
                <option value="development">Development</option>
              </select>
            </label>

            <label className="deploy-field">
              <span>Region</span>
              <select value={formState.region} onChange={(e) => updateField('region', e.target.value)}>
                <option value="eastus">East US</option>
                <option value="westus2">West US 2</option>
                <option value="northeurope">North Europe</option>
                <option value="southeastasia">Southeast Asia</option>
              </select>
            </label>
          </div>
        </section>
      );
    }

    if (activeStep === 1) {
      return (
        <section className="deploy-options-section">
          <OptionGroup
            title="US #8 Website Delivery Optimization"
            subtitle="Optimize loading speed and availability for portfolio visitors."
            name="websiteOptimization"
            selected={formState.websiteOptimization}
            options={WEBSITE_OPT_OPTIONS}
            onChange={(value) => updateField('websiteOptimization', value)}
          />

          <div className="deployment-form-grid">
            <label className="deploy-field">
              <span>LCP Target (ms)</span>
              <input
                type="number"
                min="500"
                value={formState.lcpTargetMs}
                onChange={(e) => updateField('lcpTargetMs', e.target.value)}
              />
            </label>
            <label className="deploy-field">
              <span>Availability Target (%)</span>
              <select value={formState.portfolioAvailabilityGoal} onChange={(e) => updateField('portfolioAvailabilityGoal', e.target.value)}>
                <option value="99.5">99.5</option>
                <option value="99.9">99.9</option>
                <option value="99.95">99.95</option>
                <option value="99.99">99.99</option>
              </select>
            </label>
          </div>
        </section>
      );
    }

    if (activeStep === 2) {
      return (
        <section className="deploy-options-section">
          <OptionGroup
            title="US #6 Lecture Video Streaming"
            subtitle="Provide seamless lecture playback in LMS with resilient streaming pipeline choices."
            name="streamingPipeline"
            selected={formState.streamingPipeline}
            options={STREAMING_OPTIONS}
            onChange={(value) => updateField('streamingPipeline', value)}
          />

          <div className="deployment-form-grid">
            <label className="deploy-field">
              <span>Startup Delay Target (sec)</span>
              <input
                type="number"
                min="0.5"
                step="0.1"
                value={formState.startupDelaySec}
                onChange={(e) => updateField('startupDelaySec', e.target.value)}
              />
            </label>
            <label className="deploy-field">
              <span>Concurrent Viewers</span>
              <input
                type="number"
                min="100"
                value={formState.streamConcurrency}
                onChange={(e) => updateField('streamConcurrency', e.target.value)}
              />
            </label>
          </div>
        </section>
      );
    }

    if (activeStep === 3) {
      return (
        <section className="deploy-options-section">
          <OptionGroup
            title="US #7 Data Protection & Recovery"
            subtitle="Configure robust backup, replication, and restore parameters for reliable recovery."
            name="dataProtection"
            selected={formState.dataProtection}
            options={PROTECTION_OPTIONS}
            onChange={(value) => updateField('dataProtection', value)}
          />

          <div className="deployment-form-grid">
            <label className="deploy-field">
              <span>RPO Target (Minutes)</span>
              <input
                type="number"
                min="1"
                value={formState.rpoMinutes}
                onChange={(e) => updateField('rpoMinutes', e.target.value)}
              />
            </label>
            <label className="deploy-field">
              <span>RTO Target (Minutes)</span>
              <input
                type="number"
                min="1"
                value={formState.rtoMinutes}
                onChange={(e) => updateField('rtoMinutes', e.target.value)}
              />
            </label>
            <label className="deploy-field deploy-field-wide">
              <span>Recovery Drill Cadence</span>
              <select value={formState.recoveryDrill} onChange={(e) => updateField('recoveryDrill', e.target.value)}>
                <option value="monthly">Monthly</option>
                <option value="quarterly">Quarterly</option>
                <option value="biannual">Biannual</option>
              </select>
            </label>
          </div>
        </section>
      );
    }

    if (activeStep === 4) {
      return (
        <section className="deploy-options-section">
          <OptionGroup
            title="Storage"
            subtitle="Choose storage class for workload performance, cost, and retention behavior."
            name="storage"
            selected={formState.storage}
            options={STORAGE_OPTIONS}
            onChange={(value) => updateField('storage', value)}
          />

          <div className="deployment-form-grid">
            <label className="deploy-field">
              <span>Backup Frequency</span>
              <select value={formState.backupPlan} onChange={(e) => updateField('backupPlan', e.target.value)}>
                <option value="hourly">Hourly</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
              </select>
            </label>

            <label className="deploy-field">
              <span>Retention (Days)</span>
              <input
                type="number"
                min="30"
                max="3650"
                value={formState.retention}
                onChange={(e) => updateField('retention', e.target.value)}
              />
            </label>
          </div>
        </section>
      );
    }

    if (activeStep === 5) {
      return (
        <section className="deploy-options-section">
          <OptionGroup
            title="CPU Profile"
            subtitle="Pick CPU capacity based on availability and user-facing performance targets."
            name="cpu"
            selected={formState.cpu}
            options={CPU_OPTIONS}
            onChange={(value) => updateField('cpu', value)}
          />

          <div className="deployment-form-grid">
            <label className="deploy-field">
              <span>Runtime Target</span>
              <select value={formState.runtime} onChange={(e) => updateField('runtime', e.target.value)}>
                <option value="container-apps">Container Apps</option>
                <option value="kubernetes">Kubernetes</option>
                <option value="virtual-machines">Virtual Machines</option>
              </select>
            </label>
          </div>
        </section>
      );
    }

    if (activeStep === 6) {
      return (
        <section className="deploy-options-section">
          <OptionGroup
            title="Automatic Scaling"
            subtitle="Configure scaling behavior for responsiveness, throughput, and platform availability."
            name="scaling"
            selected={formState.scaling}
            options={SCALING_OPTIONS}
            onChange={(value) => updateField('scaling', value)}
          />

          <OptionGroup
            title="Availability Strategy"
            subtitle="Define fault tolerance model to keep services reachable during zone or region disruptions."
            name="availabilityStrategy"
            selected={formState.availabilityStrategy}
            options={AVAILABILITY_OPTIONS}
            onChange={(value) => updateField('availabilityStrategy', value)}
          />

          <div className="deployment-form-grid">
            <label className="deploy-field">
              <span>Minimum Instances</span>
              <input
                type="number"
                min="1"
                value={formState.minInstances}
                onChange={(e) => updateField('minInstances', e.target.value)}
              />
            </label>

            <label className="deploy-field">
              <span>Maximum Instances</span>
              <input
                type="number"
                min="1"
                value={formState.maxInstances}
                onChange={(e) => updateField('maxInstances', e.target.value)}
              />
            </label>
          </div>
        </section>
      );
    }

    if (activeStep === 7) {
      return (
        <section className="deploy-options-section">
          <OptionGroup
            title="Security Identity"
            subtitle="Define workload authentication and credential strategy."
            name="auth"
            selected={formState.authMode}
            options={[
              { id: 'managed-identity', label: 'Managed Identity', description: 'Passwordless workload identity with centralized policy and secret minimization.' },
              { id: 'service-principal', label: 'Service Principal', description: 'App-specific identity with explicit credentials and role assignments.' },
            ]}
            onChange={(value) => updateField('authMode', value)}
          />

          <OptionGroup
            title="Network Exposure"
            subtitle="Control public/private access and ingress boundaries for this deployment."
            name="network"
            selected={formState.network}
            options={NETWORK_OPTIONS}
            onChange={(value) => updateField('network', value)}
          />
        </section>
      );
    }

    if (activeStep === 8) {
      return (
        <section className="deploy-options-section">
          <OptionGroup
            title="Monitoring Depth"
            subtitle="Set observability depth for diagnostics, reliability, and incident response."
            name="monitoring"
            selected={formState.monitoring}
            options={MONITORING_OPTIONS}
            onChange={(value) => updateField('monitoring', value)}
          />

          <div className="deployment-form-grid">
            <label className="deploy-field">
              <span>SLO Target (%)</span>
              <select value={formState.sloTarget} onChange={(e) => updateField('sloTarget', e.target.value)}>
                <option value="99.0">99.0</option>
                <option value="99.5">99.5</option>
                <option value="99.9">99.9</option>
                <option value="99.95">99.95</option>
              </select>
            </label>
          </div>
        </section>
      );
    }

    if (activeStep === 9) {
      return (
        <section className="deploy-options-section">
          <div className="deploy-options-section-header">
            <h2>Cost & Governance</h2>
            <p>Set financial guardrails and ownership metadata before provisioning.</p>
          </div>

          <div className="deployment-form-grid">
            <label className="deploy-field">
              <span>Monthly Budget Limit (USD)</span>
              <input
                type="number"
                min="100"
                value={formState.budgetLimit}
                onChange={(e) => updateField('budgetLimit', e.target.value)}
              />
            </label>

            <label className="deploy-field">
              <span>Owner Tag</span>
              <input
                type="text"
                value={formState.ownerTag}
                onChange={(e) => updateField('ownerTag', e.target.value)}
                placeholder="platform-team"
              />
            </label>

            <label className="deploy-field">
              <span>Project Tag</span>
              <input
                type="text"
                value={formState.projectTag}
                onChange={(e) => updateField('projectTag', e.target.value)}
                placeholder="research-cloud"
              />
            </label>
          </div>
        </section>
      );
    }

    return (
      <section className="deploy-options-section">
        <div className="deploy-options-section-header">
          <h2>Review & Launch</h2>
          <p>Validate your onboarding choices before starting cloud provisioning.</p>
        </div>

        <div className="review-grid">
          <div className="summary-item">
            <span>Deployment</span>
            <strong>{formState.deploymentName || 'Not set'}</strong>
          </div>
          <div className="summary-item">
            <span>Platform Region</span>
            <strong>{formState.region}</strong>
          </div>
          <div className="summary-item">
            <span>US #8 Optimization</span>
            <strong>{selectedLabels.websiteLabel} · LCP {formState.lcpTargetMs}ms</strong>
          </div>
          <div className="summary-item">
            <span>US #6 Streaming</span>
            <strong>{selectedLabels.streamingLabel} · Start {formState.startupDelaySec}s</strong>
          </div>
          <div className="summary-item">
            <span>US #7 Recovery</span>
            <strong>{selectedLabels.protectionLabel} · RPO/RTO {formState.rpoMinutes}/{formState.rtoMinutes} min</strong>
          </div>
          <div className="summary-item">
            <span>Storage</span>
            <strong>{selectedLabels.storageLabel}</strong>
          </div>
          <div className="summary-item">
            <span>CPU</span>
            <strong>{selectedLabels.cpuLabel}</strong>
          </div>
          <div className="summary-item">
            <span>Auto Scaling</span>
            <strong>{selectedLabels.scalingLabel} ({formState.minInstances}-{formState.maxInstances})</strong>
          </div>
          <div className="summary-item">
            <span>Availability</span>
            <strong>{selectedLabels.availabilityLabel}</strong>
          </div>
          <div className="summary-item">
            <span>Monitoring</span>
            <strong>{selectedLabels.monitoringLabel} · SLO {formState.sloTarget}%</strong>
          </div>
          <div className="summary-item">
            <span>Budget</span>
            <strong>${formState.budgetLimit}/month</strong>
          </div>
          <div className="summary-item">
            <span>Ownership</span>
            <strong>{formState.ownerTag || 'Not set'} · {formState.projectTag || 'Not set'}</strong>
          </div>
        </div>

        <div className="deployment-step-actions">
          <button type="button" className="btn-secondary" onClick={handleSave}>
            Save Draft
          </button>
          <button type="button" className="btn-primary" onClick={handleLaunch}>
            <HiOutlineRocketLaunch /> Launch Deployment
          </button>
        </div>
      </section>
    );
  };

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>New Deployment Onboarding</h1>
            <p>Implement deployment plans for <strong>{tenant?.name}</strong> with dedicated user-story steps.</p>
          </div>
        </header>

        <div className="deployment-options-grid">
          <div className="deployment-options-main">
            <div className="deployment-steps">
              {STEPS.map((step, index) => (
                <button
                  key={step.id}
                  type="button"
                  className={`deployment-step ${activeStep === index ? 'active' : ''} ${index < activeStep ? 'completed' : ''}`}
                  onClick={() => setActiveStep(index)}
                >
                  <span className="step-index">{index + 1}</span>
                  <span className="step-title">{step.title}</span>
                </button>
              ))}
            </div>

            {renderStepContent()}

            {activeStep < STEPS.length - 1 && (
              <div className="deployment-step-actions deployment-step-actions-main">
                <button type="button" className="btn-secondary" onClick={handleBack} disabled={activeStep === 0}>
                  <HiOutlineChevronLeft /> Back
                </button>
                <button type="button" className="btn-primary" onClick={handleNext}>
                  Next <HiOutlineChevronRight />
                </button>
              </div>
            )}
          </div>

          <aside className="deployment-options-summary">
            <div className="summary-header">
              <HiOutlineCloudArrowUp />
              <h2>Onboarding Summary</h2>
            </div>

            <div className="summary-item">
              <span>Current Step</span>
              <strong>{STEPS[activeStep].title}</strong>
            </div>

            <div className="summary-item">
              <span>Deployment Name</span>
              <strong>{formState.deploymentName || 'Not set'}</strong>
            </div>

            <div className="summary-item">
              <span>US #8</span>
              <strong>{selectedLabels.websiteLabel}</strong>
            </div>

            <div className="summary-item">
              <span>US #6</span>
              <strong>{selectedLabels.streamingLabel}</strong>
            </div>

            <div className="summary-item">
              <span>US #7</span>
              <strong>{selectedLabels.protectionLabel}</strong>
            </div>

            <button className="btn-primary deployment-save-btn" onClick={handleSave} type="button">
              <HiOutlineCheckCircle /> Save Anytime
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
}

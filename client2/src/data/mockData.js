import { v4 } from '../utils/uuid.js';

// ─── Demo Tenants (reduced to 2) ───────────────────────────
const TENANTS = [
  { id: 't1', name: 'Acme Corporation', slug: 'acme-corp', plan: 'enterprise', region: 'us-east-1' },
  { id: 't2', name: 'TechStart Inc', slug: 'techstart', plan: 'professional', region: 'eu-west-1' },
];

// ─── Demo Users (password: Password123!) ────────────────────
const USERS = [
  { id: 'u1', tenantId: 't1', email: 'shuba@acme.com', password: 'Password123!', fullName: 'Shuba', role: 'admin', avatar: 'SH' },
  { id: 'u2', tenantId: 't1', email: 'dheeraj@acme.com', password: 'Password123!', fullName: 'Dheeraj', role: 'developer', avatar: 'DH' },
  { id: 'u3', tenantId: 't1', email: 'ameya@acme.com', password: 'Password123!', fullName: 'Ameya', role: 'viewer', avatar: 'AM' },
];

// ─── Audit‑log templates (reduced) ─────────────────────────
const AUDIT_ACTIONS = [
  { action: 'user.login', category: 'authentication', resource: 'auth/session', severity: 'info', label: 'User signed in' },
  { action: 'user.login.failed', category: 'authentication', resource: 'auth/session', severity: 'warning', label: 'Failed login attempt' },
  { action: 'user.logout', category: 'authentication', resource: 'auth/session', severity: 'info', label: 'User signed out' },
  { action: 'instance.create', category: 'compute', resource: 'ec2/i-0abc123def', severity: 'info', label: 'Instance launched' },
  { action: 'instance.terminate', category: 'compute', resource: 'ec2/i-0def456abc', severity: 'warning', label: 'Instance terminated' },
  { action: 'bucket.create', category: 'storage', resource: 's3/prod-assets-bucket', severity: 'info', label: 'Storage bucket created' },
  { action: 'policy.update', category: 'iam', resource: 'iam/admin-policy-v3', severity: 'warning', label: 'IAM policy updated' },
  { action: 'role.assign', category: 'iam', resource: 'iam/dev-role', severity: 'info', label: 'Role assigned to user' },
  { action: 'secret.access', category: 'security', resource: 'vault/db-credentials', severity: 'critical', label: 'Secret accessed' },
  { action: 'firewall.update', category: 'network', resource: 'vpc/sg-prod-web', severity: 'warning', label: 'Security group modified' },
  { action: 'deploy.production', category: 'deployment', resource: 'ecs/api-service-v2.4.1', severity: 'critical', label: 'Production deployment initiated' },
  { action: 'deploy.rollback', category: 'deployment', resource: 'ecs/api-service-v2.3.9', severity: 'critical', label: 'Deployment rolled back' },
  { action: 'database.backup', category: 'database', resource: 'rds/prod-db-primary', severity: 'info', label: 'Database backup started' },
  { action: 'billing.threshold', category: 'billing', resource: 'budget/monthly-limit', severity: 'warning', label: 'Billing threshold exceeded' },
];

const IPS = ['192.168.1.100', '10.0.0.42', '172.16.0.88', '203.0.113.50'];
const USER_AGENTS = [
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/120.0',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Firefox/121.0',
  'CloudNexus CLI v2.4.1',
];
const STATUSES = ['success', 'success', 'success', 'success', 'failure'];

function generateAuditLogs(count = 80) {
  const logs = [];
  const now = Date.now();
  const tenantsWithUsers = TENANTS.filter(t => USERS.some(u => u.tenantId === t.id));
  if (tenantsWithUsers.length === 0) return logs;
  for (let i = 0; i < count; i++) {
    const tenant = tenantsWithUsers[Math.floor(Math.random() * tenantsWithUsers.length)];
    const tenantUsers = USERS.filter(u => u.tenantId === tenant.id);
    const user = tenantUsers[Math.floor(Math.random() * tenantUsers.length)];
    const template = AUDIT_ACTIONS[Math.floor(Math.random() * AUDIT_ACTIONS.length)];
    const status = STATUSES[Math.floor(Math.random() * STATUSES.length)];
    const ip = IPS[Math.floor(Math.random() * IPS.length)];
    const ua = USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
    const hoursAgo = Math.floor(Math.random() * 336);
    const timestamp = new Date(now - hoursAgo * 3600000).toISOString();
    logs.push({
      id: v4(), tenantId: tenant.id, tenantName: tenant.name,
      userId: user.id, userEmail: user.email, userName: user.fullName,
      action: template.action, label: template.label, category: template.category,
      resource: template.resource, severity: template.severity, status,
      ipAddress: ip, userAgent: ua,
      details: { method: ua.startsWith('CloudNexus') ? 'CLI/SDK' : 'Console', requestId: v4() },
      createdAt: timestamp,
    });
  }
  return logs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

// ─── Store ──────────────────────────────────────────────────
const STORAGE_KEY = 'cloudnexus_swiss_v1';

export const ROLE_PERMISSIONS = {
  admin: ['dashboard', 'services', 'deployments', 'auditLogs', 'iam', 'billing'],
  developer: ['dashboard', 'services', 'deployments', 'auditLogs'],
  operator: ['dashboard', 'services', 'deployments', 'auditLogs'],
  viewer: ['dashboard', 'services'],
  member: ['dashboard', 'services', 'deployments'],
  auditor: ['dashboard', 'auditLogs'],
};

export function getUserPermissions(role) {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.viewer;
}

function getStore() {
  const cached = sessionStorage.getItem(STORAGE_KEY);
  if (cached) return JSON.parse(cached);
  const data = { tenants: TENANTS, users: USERS, auditLogs: generateAuditLogs(80) };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

function saveStore(data) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const delay = (ms = 300) => new Promise(r => setTimeout(r, ms + Math.random() * 200));

// ─── Auth ───────────────────────────────────────────────────
export async function login(email, password) {
  await delay(500);
  const store = getStore();
  const user = store.users.find(u => u.email === email);
  if (!user || user.password !== password) {
    const tenant = user ? store.tenants.find(t => t.id === user.tenantId) : store.tenants[0];
    addAuditLog({ tenantId: tenant.id, tenantName: tenant.name, userId: user?.id || null, userEmail: email, userName: user?.fullName || email, action: 'user.login.failed', label: 'Failed login attempt', category: 'authentication', resource: 'auth/session', severity: 'warning', status: 'failure' });
    throw new Error('Invalid email or password');
  }
  const tenant = store.tenants.find(t => t.id === user.tenantId);
  addAuditLog({ tenantId: tenant.id, tenantName: tenant.name, userId: user.id, userEmail: user.email, userName: user.fullName, action: 'user.login', label: 'User signed in', category: 'authentication', resource: 'auth/session', severity: 'info', status: 'success' });
  const session = {
    user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role, avatar: user.avatar },
    tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, plan: tenant.plan, region: tenant.region },
    token: 'sim_' + v4(), expiresAt: new Date(Date.now() + 24 * 3600000).toISOString(),
  };
  localStorage.setItem('cloudnexus_session_swiss', JSON.stringify(session));
  return session;
}

export function getSession() {
  const raw = localStorage.getItem('cloudnexus_session_swiss');
  if (!raw) return null;
  const session = JSON.parse(raw);
  if (new Date(session.expiresAt) < new Date()) { localStorage.removeItem('cloudnexus_session_swiss'); return null; }
  const store = getStore();
  if (!store.users.some(u => u.id === session.user?.id)) { localStorage.removeItem('cloudnexus_session_swiss'); return null; }
  return session;
}

export async function logout() {
  const session = getSession();
  if (session) {
    addAuditLog({ tenantId: session.tenant.id, tenantName: session.tenant.name, userId: session.user.id, userEmail: session.user.email, userName: session.user.fullName, action: 'user.logout', label: 'User signed out', category: 'authentication', resource: 'auth/session', severity: 'info', status: 'success' });
  }
  localStorage.removeItem('cloudnexus_session_swiss');
}

export function getDemoUsers() {
  return USERS.map(u => ({ email: u.email, fullName: u.fullName, role: u.role, tenant: TENANTS.find(t => t.id === u.tenantId)?.name }));
}

// ─── Audit Logs ─────────────────────────────────────────────
export async function fetchAuditLogs({ page = 1, limit = 15, category, severity, status, search } = {}) {
  await delay(200);
  const store = getStore();
  const session = getSession();
  let logs = [...store.auditLogs];
  if (session) logs = logs.filter(l => l.tenantId === session.tenant.id);
  if (category && category !== 'all') logs = logs.filter(l => l.category === category);
  if (severity && severity !== 'all') logs = logs.filter(l => l.severity === severity);
  if (status && status !== 'all') logs = logs.filter(l => l.status === status);
  if (search) { const q = search.toLowerCase(); logs = logs.filter(l => l.action.toLowerCase().includes(q) || l.label.toLowerCase().includes(q) || l.userEmail.toLowerCase().includes(q) || l.resource.toLowerCase().includes(q)); }
  const total = logs.length;
  const totalPages = Math.ceil(total / limit);
  const paginated = logs.slice((page - 1) * limit, page * limit);
  const stats = { total: logs.length, success: logs.filter(l => l.status === 'success').length, failure: logs.filter(l => l.status === 'failure').length, critical: logs.filter(l => l.severity === 'critical').length };
  return { logs: paginated, total, totalPages, page, stats };
}

export async function fetchCategories() {
  await delay(100);
  const store = getStore();
  return [...new Set(store.auditLogs.map(l => l.category))];
}

// ─── IAM ────────────────────────────────────────────────────
const IAM_ROLES = ['admin', 'developer', 'operator', 'viewer', 'member', 'auditor'];

const EXTRA_USERS = [
  { id: 'u5', tenantId: 't1', email: 'ops@acme.com', fullName: 'Priya Patel', role: 'operator', avatar: 'PP', status: 'active', mfaEnabled: true, lastActive: '2 hours ago', createdAt: 'Jan 15, 2025' },
  { id: 'u6', tenantId: 't1', email: 'viewer@acme.com', fullName: 'Tom Baker', role: 'viewer', avatar: 'TB', status: 'active', mfaEnabled: false, lastActive: '1 day ago', createdAt: 'Mar 2, 2025' },
  { id: 'u8', tenantId: 't1', email: 'dev2@acme.com', fullName: 'Raj Sharma', role: 'developer', avatar: 'RS', status: 'suspended', mfaEnabled: false, lastActive: '2 weeks ago', createdAt: 'Dec 5, 2024' },
];

export async function fetchIAMUsers() {
  await delay(300);
  const session = getSession();
  if (!session) throw new Error('Not authenticated');
  const store = getStore();
  const baseUsers = store.users.filter(u => u.tenantId === session.tenant.id).map(u => ({ ...u, status: u.status || 'active', mfaEnabled: u.mfaEnabled ?? (u.role === 'admin'), lastActive: u.lastActive || 'Just now', createdAt: u.createdAt || 'Oct 1, 2024' }));
  const extras = EXTRA_USERS.filter(u => u.tenantId === session.tenant.id);
  return [...baseUsers, ...extras];
}

export async function fetchRoles() { await delay(100); return IAM_ROLES; }

export async function updateUserRole(userId, newRole) {
  await delay(300);
  const session = getSession();
  const store = getStore();
  const idx = store.users.findIndex(u => u.id === userId);
  if (idx !== -1) { store.users[idx].role = newRole; saveStore(store); }
  if (session && session.user.id === userId) { session.user.role = newRole; localStorage.setItem('cloudnexus_session_swiss', JSON.stringify(session)); }
  if (session) addAuditLog({ tenantId: session.tenant.id, tenantName: session.tenant.name, userId: session.user.id, userEmail: session.user.email, userName: session.user.fullName, action: 'role.assign', label: `Role changed to ${newRole}`, category: 'iam', resource: `iam/user/${userId}`, severity: 'warning', status: 'success' });
  return { success: true };
}

export async function toggleUserStatus(userId, newStatus) {
  await delay(300);
  const session = getSession();
  const store = getStore();
  const idx = store.users.findIndex(u => u.id === userId);
  if (idx !== -1) { store.users[idx].status = newStatus; saveStore(store); }
  if (session) addAuditLog({ tenantId: session.tenant.id, tenantName: session.tenant.name, userId: session.user.id, userEmail: session.user.email, userName: session.user.fullName, action: newStatus === 'active' ? 'user.activate' : 'user.suspend', label: `User ${newStatus === 'active' ? 'activated' : 'suspended'}`, category: 'iam', resource: `iam/user/${userId}`, severity: newStatus === 'active' ? 'info' : 'warning', status: 'success' });
  return { success: true };
}

export async function inviteUser(email, role) {
  await delay(400);
  const session = getSession();
  const newUser = { id: 'u_' + v4().slice(0, 8), tenantId: session.tenant.id, email, fullName: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()), role, avatar: email.slice(0, 2).toUpperCase(), status: 'invited', mfaEnabled: false, lastActive: 'Never', createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) };
  const store = getStore(); store.users.push(newUser); saveStore(store);
  addAuditLog({ tenantId: session.tenant.id, tenantName: session.tenant.name, userId: session.user.id, userEmail: session.user.email, userName: session.user.fullName, action: 'user.invite', label: `Invited ${email} as ${role}`, category: 'iam', resource: `iam/user/${newUser.id}`, severity: 'info', status: 'success' });
  return newUser;
}

// ─── Deployments (simplified) ───────────────────────────────
const DEPLOYMENT_DATA = {
  t1: [
    { id: 'd1', name: 'api-service', environment: 'production', status: 'running', version: 'v2.4.1', branch: 'main', commit: 'a3f8c21', author: 'Sarah Chen', region: 'us-east-1', instances: 3, cpu: 42, memory: 61, createdAt: '2026-03-08T14:30:00Z', duration: '2m 18s' },
    { id: 'd2', name: 'web-frontend', environment: 'production', status: 'running', version: 'v3.1.0', branch: 'main', commit: 'b7e2d94', author: 'James Wilson', region: 'us-east-1', instances: 2, cpu: 28, memory: 45, createdAt: '2026-03-08T12:15:00Z', duration: '1m 45s' },
    { id: 'd3', name: 'auth-service', environment: 'production', status: 'running', version: 'v1.8.3', branch: 'main', commit: 'c4a1f87', author: 'Sarah Chen', region: 'us-east-1', instances: 2, cpu: 15, memory: 32, createdAt: '2026-03-07T09:00:00Z', duration: '1m 52s' },
    { id: 'd4', name: 'worker-queue', environment: 'staging', status: 'running', version: 'v2.5.0-rc1', branch: 'develop', commit: 'f1d4e78', author: 'Raj Sharma', region: 'us-east-1', instances: 1, cpu: 35, memory: 40, createdAt: '2026-03-08T16:00:00Z', duration: '2m 05s' },
    { id: 'd5', name: 'ml-pipeline', environment: 'staging', status: 'failed', version: 'v0.9.2', branch: 'feature/model-v2', commit: 'g8h2j34', author: 'Nina Zhang', region: 'us-west-2', instances: 0, cpu: 0, memory: 0, createdAt: '2026-03-08T10:20:00Z', duration: '4m 32s', error: 'OOM: Container exceeded memory limit' },
    { id: 'd6', name: 'cron-jobs', environment: 'production', status: 'stopped', version: 'v1.0.5', branch: 'main', commit: 'h5k9m12', author: 'Sarah Chen', region: 'us-east-1', instances: 0, cpu: 0, memory: 0, createdAt: '2026-03-05T08:00:00Z', duration: '1m 15s' },
    { id: 'd7', name: 'notification-svc', environment: 'production', status: 'deploying', version: 'v2.0.0', branch: 'main', commit: 'j3n7p45', author: 'Priya Patel', region: 'us-east-1', instances: 2, cpu: 55, memory: 48, createdAt: '2026-03-09T01:00:00Z', duration: '—' },
  ],
  t2: [
    { id: 'd20', name: 'saas-api', environment: 'production', status: 'running', version: 'v1.2.0', branch: 'main', commit: 'x1y2z3', author: 'Maria Garcia', region: 'eu-west-1', instances: 2, cpu: 38, memory: 52, createdAt: '2026-03-08T10:00:00Z', duration: '2m 40s' },
    { id: 'd21', name: 'landing-page', environment: 'production', status: 'running', version: 'v2.0.1', branch: 'main', commit: 'a9b8c7', author: 'Emily Stone', region: 'eu-west-1', instances: 1, cpu: 10, memory: 25, createdAt: '2026-03-07T14:30:00Z', duration: '1m 20s' },
  ],
};

export async function fetchDeployments(env = 'all') {
  await delay(300);
  const session = getSession();
  if (!session) throw new Error('Not authenticated');
  let deps = DEPLOYMENT_DATA[session.tenant.id] || [];
  if (env && env !== 'all') deps = deps.filter(d => d.environment === env);
  return deps;
}

export async function triggerDeploy(serviceName, env, version) {
  await delay(600);
  const session = getSession();
  addAuditLog({ tenantId: session.tenant.id, tenantName: session.tenant.name, userId: session.user.id, userEmail: session.user.email, userName: session.user.fullName, action: `deploy.${env}`, label: `Deployed ${serviceName} ${version} to ${env}`, category: 'deployment', resource: `ecs/${serviceName}-${version}`, severity: env === 'production' ? 'critical' : 'info', status: 'success' });
  return { success: true };
}

export async function restartDeployment(depId) {
  await delay(400);
  const session = getSession();
  addAuditLog({ tenantId: session.tenant.id, tenantName: session.tenant.name, userId: session.user.id, userEmail: session.user.email, userName: session.user.fullName, action: 'deploy.restart', label: `Restarted deployment ${depId}`, category: 'deployment', resource: `ecs/${depId}`, severity: 'warning', status: 'success' });
  return { success: true };
}

export async function stopDeployment(depId) {
  await delay(300);
  const session = getSession();
  addAuditLog({ tenantId: session.tenant.id, tenantName: session.tenant.name, userId: session.user.id, userEmail: session.user.email, userName: session.user.fullName, action: 'deploy.stop', label: `Stopped deployment ${depId}`, category: 'deployment', resource: `ecs/${depId}`, severity: 'warning', status: 'success' });
  return { success: true };
}

// ─── Cloud Services (simplified) ────────────────────────────
const CLOUD_SERVICES_DATA = {
  t1: [
    { id: 'svc1', name: 'api-service', type: 'container', runtime: 'Node.js 20', region: 'us-east-1', status: 'running', instances: { current: 3, min: 2, max: 10 }, autoScale: true, cpu: { allocated: '2 vCPU', used: 42 }, memory: { allocated: '4 GB', used: 61 }, storage: { allocated: '50 GB', used: 32 }, monthlyEstimate: 284.50, lastDeployed: '2026-03-08T14:30:00Z' },
    { id: 'svc2', name: 'web-frontend', type: 'static-site', runtime: 'React (Vite)', region: 'us-east-1', status: 'running', instances: { current: 2, min: 1, max: 5 }, autoScale: true, cpu: { allocated: '1 vCPU', used: 28 }, memory: { allocated: '2 GB', used: 45 }, storage: { allocated: '10 GB', used: 4.2 }, monthlyEstimate: 142.30, lastDeployed: '2026-03-08T12:15:00Z' },
    { id: 'svc3', name: 'auth-service', type: 'container', runtime: 'Go 1.22', region: 'us-east-1', status: 'running', instances: { current: 2, min: 2, max: 6 }, autoScale: true, cpu: { allocated: '1 vCPU', used: 15 }, memory: { allocated: '2 GB', used: 32 }, storage: { allocated: '20 GB', used: 8 }, monthlyEstimate: 168.00, lastDeployed: '2026-03-07T09:00:00Z' },
    { id: 'svc4', name: 'prod-database', type: 'managed-db', runtime: 'PostgreSQL 16', region: 'us-east-1', status: 'running', instances: { current: 2, min: 2, max: 2 }, autoScale: false, cpu: { allocated: '4 vCPU', used: 35 }, memory: { allocated: '16 GB', used: 72 }, storage: { allocated: '500 GB', used: 312 }, monthlyEstimate: 720.00, lastDeployed: '2026-02-28T08:00:00Z' },
    { id: 'svc5', name: 'redis-cache', type: 'managed-cache', runtime: 'Redis 7.2', region: 'us-east-1', status: 'running', instances: { current: 1, min: 1, max: 3 }, autoScale: false, cpu: { allocated: '2 vCPU', used: 18 }, memory: { allocated: '8 GB', used: 55 }, storage: { allocated: '0 GB', used: 0 }, monthlyEstimate: 310.00, lastDeployed: '2026-03-01T10:00:00Z' },
    { id: 'svc6', name: 'ml-pipeline', type: 'container', runtime: 'Python 3.12', region: 'us-west-2', status: 'stopped', instances: { current: 0, min: 0, max: 8 }, autoScale: true, cpu: { allocated: '8 vCPU', used: 0 }, memory: { allocated: '32 GB', used: 0 }, storage: { allocated: '200 GB', used: 145 }, monthlyEstimate: 0, lastDeployed: '2026-03-05T22:00:00Z' },
  ],
  t2: [
    { id: 'svc20', name: 'saas-api', type: 'container', runtime: 'Node.js 20', region: 'eu-west-1', status: 'running', instances: { current: 2, min: 1, max: 6 }, autoScale: true, cpu: { allocated: '2 vCPU', used: 38 }, memory: { allocated: '4 GB', used: 52 }, storage: { allocated: '40 GB', used: 22 }, monthlyEstimate: 215.00, lastDeployed: '2026-03-08T10:00:00Z' },
    { id: 'svc21', name: 'landing-page', type: 'static-site', runtime: 'Next.js 14', region: 'eu-west-1', status: 'running', instances: { current: 1, min: 1, max: 3 }, autoScale: false, cpu: { allocated: '0.5 vCPU', used: 10 }, memory: { allocated: '1 GB', used: 25 }, storage: { allocated: '5 GB', used: 1.8 }, monthlyEstimate: 45.00, lastDeployed: '2026-03-07T14:30:00Z' },
  ],
};

export async function fetchCloudServices() {
  await delay(300);
  const session = getSession();
  if (!session) throw new Error('Not authenticated');
  return CLOUD_SERVICES_DATA[session.tenant.id] || [];
}

// ─── Cost & Billing (simplified) ────────────────────────────
const BILLING_DATA = {
  t1: {
    plan: 'enterprise', billingCycle: 'monthly',
    currentPeriod: { start: '2026-03-01', end: '2026-03-31' },
    totalBudget: 5000, currentSpend: 2140.10, projected: 3280.50,
    breakdown: [
      { category: 'Compute', amount: 952.30, percentage: 44.5 },
      { category: 'Database', amount: 720.00, percentage: 33.6 },
      { category: 'Cache', amount: 210.00, percentage: 9.8 },
      { category: 'Storage', amount: 58.50, percentage: 2.7 },
      { category: 'Network', amount: 124.30, percentage: 5.8 },
      { category: 'Other', amount: 75.00, percentage: 3.5 },
    ],
    invoices: [
      { id: 'INV-2026-02', date: 'Feb 28, 2026', amount: 3180.00, status: 'paid' },
      { id: 'INV-2026-01', date: 'Jan 31, 2026', amount: 3050.00, status: 'paid' },
      { id: 'INV-2025-12', date: 'Dec 31, 2025', amount: 3100.00, status: 'paid' },
    ],
  },
  t2: {
    plan: 'professional', billingCycle: 'monthly',
    currentPeriod: { start: '2026-03-01', end: '2026-03-31' },
    totalBudget: 1500, currentSpend: 455.00, projected: 698.50,
    breakdown: [
      { category: 'Compute', amount: 280.00, percentage: 61.5 },
      { category: 'Hosting', amount: 45.00, percentage: 9.9 },
      { category: 'Network', amount: 65.00, percentage: 14.3 },
      { category: 'Other', amount: 65.00, percentage: 14.3 },
    ],
    invoices: [
      { id: 'INV-2026-02', date: 'Feb 28, 2026', amount: 630.00, status: 'paid' },
      { id: 'INV-2026-01', date: 'Jan 31, 2026', amount: 590.00, status: 'paid' },
    ],
  },
};

export async function fetchBillingData() {
  await delay(300);
  const session = getSession();
  if (!session) throw new Error('Not authenticated');
  return BILLING_DATA[session.tenant.id] || BILLING_DATA.t1;
}

export async function downloadInvoice(invoiceId) {
  await delay(200);
  return { success: true, message: `Invoice ${invoiceId} downloaded (simulated)` };
}

// ─── Internal ───────────────────────────────────────────────
function addAuditLog(partial) {
  const store = getStore();
  const ip = IPS[Math.floor(Math.random() * IPS.length)];
  store.auditLogs.unshift({ id: v4(), ipAddress: ip, userAgent: navigator.userAgent, details: { method: 'Console', requestId: v4() }, createdAt: new Date().toISOString(), ...partial });
  saveStore(store);
}

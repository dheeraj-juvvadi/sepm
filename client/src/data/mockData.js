import { v4 } from '../utils/uuid.js';

// ─── Demo Tenants ───────────────────────────────────────────
const TENANTS = [
  { id: 't1', name: 'Acme Corporation', slug: 'acme-corp', plan: 'enterprise', region: 'us-east-1' },
  { id: 't2', name: 'TechStart Inc', slug: 'techstart', plan: 'professional', region: 'eu-west-1' },
  { id: 't3', name: 'CloudOps Ltd', slug: 'cloudops', plan: 'starter', region: 'ap-south-1' },
];

// ─── Demo Users (password is "Password123!" for all) ────────
const USERS = [
  { id: 'u1', tenantId: 't1', email: 'shuba@acme.com', password: 'Password123!', fullName: 'Shuba', role: 'admin', avatar: 'SH' },
  { id: 'u2', tenantId: 't1', email: 'dheeraj@acme.com', password: 'Password123!', fullName: 'Dheeraj', role: 'developer', avatar: 'DH' },
  { id: 'u3', tenantId: 't1', email: 'ameya@acme.com', password: 'Password123!', fullName: 'Ameya', role: 'viewer', avatar: 'AM' },
];

// ─── Audit‑log templates ────────────────────────────────────
const AUDIT_ACTIONS = [
  { action: 'user.login', category: 'authentication', resource: 'auth/session', severity: 'info', label: 'User signed in' },
  { action: 'user.login.failed', category: 'authentication', resource: 'auth/session', severity: 'warning', label: 'Failed login attempt' },
  { action: 'user.logout', category: 'authentication', resource: 'auth/session', severity: 'info', label: 'User signed out' },
  { action: 'user.mfa.enabled', category: 'authentication', resource: 'auth/mfa', severity: 'info', label: 'MFA enabled' },
  { action: 'instance.create', category: 'compute', resource: 'ec2/i-0abc123def', severity: 'info', label: 'Instance launched' },
  { action: 'instance.terminate', category: 'compute', resource: 'ec2/i-0def456abc', severity: 'warning', label: 'Instance terminated' },
  { action: 'instance.resize', category: 'compute', resource: 'ec2/i-0fed987cba', severity: 'info', label: 'Instance resized' },
  { action: 'bucket.create', category: 'storage', resource: 's3/prod-assets-bucket', severity: 'info', label: 'Storage bucket created' },
  { action: 'bucket.policy.update', category: 'storage', resource: 's3/prod-assets-bucket', severity: 'warning', label: 'Bucket policy updated' },
  { action: 'object.delete', category: 'storage', resource: 's3/staging-data/report.csv', severity: 'warning', label: 'Object deleted' },
  { action: 'policy.update', category: 'iam', resource: 'iam/admin-policy-v3', severity: 'warning', label: 'IAM policy updated' },
  { action: 'role.assign', category: 'iam', resource: 'iam/dev-role', severity: 'info', label: 'Role assigned to user' },
  { action: 'role.revoke', category: 'iam', resource: 'iam/staging-role', severity: 'warning', label: 'Role revoked from user' },
  { action: 'secret.access', category: 'security', resource: 'vault/db-credentials', severity: 'critical', label: 'Secret accessed' },
  { action: 'secret.rotate', category: 'security', resource: 'vault/api-key-prod', severity: 'info', label: 'Secret rotated' },
  { action: 'firewall.update', category: 'network', resource: 'vpc/sg-prod-web', severity: 'warning', label: 'Security group modified' },
  { action: 'vpc.create', category: 'network', resource: 'vpc/vpc-0abc123', severity: 'info', label: 'VPC created' },
  { action: 'database.backup', category: 'database', resource: 'rds/prod-db-primary', severity: 'info', label: 'Database backup started' },
  { action: 'database.restore', category: 'database', resource: 'rds/staging-db', severity: 'critical', label: 'Database restored from backup' },
  { action: 'deploy.production', category: 'deployment', resource: 'ecs/api-service-v2.4.1', severity: 'critical', label: 'Production deployment initiated' },
  { action: 'deploy.rollback', category: 'deployment', resource: 'ecs/api-service-v2.3.9', severity: 'critical', label: 'Deployment rolled back' },
  { action: 'ssl.renew', category: 'security', resource: 'acm/wildcard-cert', severity: 'info', label: 'SSL certificate renewed' },
  { action: 'user.invite', category: 'iam', resource: 'team/engineering', severity: 'info', label: 'User invited to team' },
  { action: 'api_key.rotate', category: 'security', resource: 'keys/prod-api-v2', severity: 'warning', label: 'API key rotated' },
  { action: 'dns.update', category: 'network', resource: 'route53/api.acme.com', severity: 'info', label: 'DNS record updated' },
  { action: 'scaling.trigger', category: 'compute', resource: 'asg/prod-web-fleet', severity: 'info', label: 'Auto-scaling triggered' },
  { action: 'alert.triggered', category: 'monitoring', resource: 'cloudwatch/cpu-alarm', severity: 'warning', label: 'Alert triggered: High CPU' },
  { action: 'billing.threshold', category: 'billing', resource: 'budget/monthly-limit', severity: 'warning', label: 'Billing threshold exceeded' },
];

const IPS = ['192.168.1.100', '10.0.0.42', '172.16.0.88', '203.0.113.50', '198.51.100.14', '85.214.132.117', '45.33.32.156'];
const USER_AGENTS = [
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/120.0',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Firefox/121.0',
  'CloudNexus CLI v2.4.1',
  'CloudNexus SDK/Python 1.8.0',
  'CloudNexus Terraform Provider 3.2.1',
  'Mozilla/5.0 (Linux; Android 14) Mobile Safari',
];
const STATUSES = ['success', 'success', 'success', 'success', 'success', 'failure'];

// ─── Generate realistic audit logs ──────────────────────────
function generateAuditLogs(count = 120) {
  const logs = [];
  const now = Date.now();
  // Only pick tenants that actually have users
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
    const hoursAgo = Math.floor(Math.random() * 336); // 14 days
    const timestamp = new Date(now - hoursAgo * 3600000).toISOString();

    logs.push({
      id: v4(),
      tenantId: tenant.id,
      tenantName: tenant.name,
      userId: user.id,
      userEmail: user.email,
      userName: user.fullName,
      action: template.action,
      label: template.label,
      category: template.category,
      resource: template.resource,
      severity: template.severity,
      status,
      ipAddress: ip,
      userAgent: ua,
      details: { method: ua.startsWith('CloudNexus') ? 'CLI/SDK' : 'Console', sdkVersion: '2.4.1', requestId: v4() },
      createdAt: timestamp,
    });
  }
  return logs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

// ─── Simulated data store (persists in session) ─────────────
const STORAGE_KEY = 'cloudnexus_data_v2';

// ─── Role-based permissions ─────────────────────────────────
export const ROLE_PERMISSIONS = {
  admin: ['dashboard', 'performance', 'services', 'deployments', 'auditLogs', 'iam', 'billing'],
  developer: ['dashboard', 'performance', 'services', 'deployments', 'auditLogs'],
  operator: ['dashboard', 'performance', 'services', 'deployments', 'auditLogs'],
  viewer: ['dashboard', 'services', 'deployments'],
  member: ['dashboard', 'services', 'deployments'],
  auditor: ['dashboard', 'auditLogs'],
};

export function getUserPermissions(role) {
  return ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.viewer;
}

function getStore() {
  const cached = sessionStorage.getItem(STORAGE_KEY);
  if (cached) return JSON.parse(cached);

  const data = {
    tenants: TENANTS,
    users: USERS,
    auditLogs: generateAuditLogs(120),
  };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return data;
}

function saveStore(data) {
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// ─── Public API (simulates async backend calls) ─────────────

/** Simulate network delay */
const delay = (ms = 400) => new Promise(r => setTimeout(r, ms + Math.random() * 300));

/** Authenticate user — returns user + tenant or throws */
export async function login(email, password) {
  await delay(600);
  const store = getStore();
  const user = store.users.find(u => u.email === email);
  if (!user || user.password !== password) {
    // log failed attempt
    const tenant = user ? store.tenants.find(t => t.id === user.tenantId) : store.tenants[0];
    addAuditLog({
      tenantId: tenant.id,
      tenantName: tenant.name,
      userId: user?.id || null,
      userEmail: email,
      userName: user?.fullName || email,
      action: 'user.login.failed',
      label: 'Failed login attempt',
      category: 'authentication',
      resource: 'auth/session',
      severity: 'warning',
      status: 'failure',
    });
    throw new Error('Invalid email or password');
  }
  const tenant = store.tenants.find(t => t.id === user.tenantId);

  // Log success
  addAuditLog({
    tenantId: tenant.id,
    tenantName: tenant.name,
    userId: user.id,
    userEmail: user.email,
    userName: user.fullName,
    action: 'user.login',
    label: 'User signed in',
    category: 'authentication',
    resource: 'auth/session',
    severity: 'info',
    status: 'success',
  });

  const session = {
    user: { id: user.id, email: user.email, fullName: user.fullName, role: user.role, avatar: user.avatar },
    tenant: { id: tenant.id, name: tenant.name, slug: tenant.slug, plan: tenant.plan, region: tenant.region },
    token: 'sim_' + v4(),
    expiresAt: new Date(Date.now() + 24 * 3600000).toISOString(),
  };

  localStorage.setItem('cloudnexus_session', JSON.stringify(session));
  return session;
}

export function getSession() {
  const raw = localStorage.getItem('cloudnexus_session');
  if (!raw) return null;
  const session = JSON.parse(raw);
  if (new Date(session.expiresAt) < new Date()) {
    localStorage.removeItem('cloudnexus_session');
    return null;
  }
  // Validate user still exists in the store (handles stale sessions after user changes)
  const store = getStore();
  const userExists = store.users.some(u => u.id === session.user?.id);
  if (!userExists) {
    localStorage.removeItem('cloudnexus_session');
    return null;
  }
  return session;
}

export async function logout() {
  const session = getSession();
  if (session) {
    addAuditLog({
      tenantId: session.tenant.id,
      tenantName: session.tenant.name,
      userId: session.user.id,
      userEmail: session.user.email,
      userName: session.user.fullName,
      action: 'user.logout',
      label: 'User signed out',
      category: 'authentication',
      resource: 'auth/session',
      severity: 'info',
      status: 'success',
    });
  }
  localStorage.removeItem('cloudnexus_session');
}

/** Fetch audit logs with filtering + pagination */
export async function fetchAuditLogs({ page = 1, limit = 20, category, severity, status, search, startDate, endDate } = {}) {
  await delay(300);
  const store = getStore();
  const session = getSession();
  let logs = [...store.auditLogs];

  // Tenant scoping
  if (session) {
    logs = logs.filter(l => l.tenantId === session.tenant.id);
  }

  if (category && category !== 'all') logs = logs.filter(l => l.category === category);
  if (severity && severity !== 'all') logs = logs.filter(l => l.severity === severity);
  if (status && status !== 'all') logs = logs.filter(l => l.status === status);
  if (search) {
    const q = search.toLowerCase();
    logs = logs.filter(l =>
      l.action.toLowerCase().includes(q) ||
      l.label.toLowerCase().includes(q) ||
      l.userEmail.toLowerCase().includes(q) ||
      l.resource.toLowerCase().includes(q) ||
      l.userName.toLowerCase().includes(q)
    );
  }
  if (startDate) logs = logs.filter(l => new Date(l.createdAt) >= new Date(startDate));
  if (endDate) logs = logs.filter(l => new Date(l.createdAt) <= new Date(endDate));

  const total = logs.length;
  const totalPages = Math.ceil(total / limit);
  const paginated = logs.slice((page - 1) * limit, page * limit);

  // Stats
  const stats = {
    total: logs.length,
    success: logs.filter(l => l.status === 'success').length,
    failure: logs.filter(l => l.status === 'failure').length,
    critical: logs.filter(l => l.severity === 'critical').length,
    categories: [...new Set(logs.map(l => l.category))],
  };

  return { logs: paginated, total, totalPages, page, stats };
}

/** Get unique categories from logs */
export async function fetchCategories() {
  await delay(100);
  const store = getStore();
  return [...new Set(store.auditLogs.map(l => l.category))];
}

/** Get the demo users list for the login page */
export function getDemoUsers() {
  return USERS.map(u => ({
    email: u.email,
    fullName: u.fullName,
    role: u.role,
    tenant: TENANTS.find(t => t.id === u.tenantId)?.name,
  }));
}

// ─── IAM Management ─────────────────────────────────────────

const IAM_ROLES = ['admin', 'developer', 'operator', 'viewer', 'member', 'auditor'];

const EXTRA_USERS = [
  { id: 'u5', tenantId: 't1', email: 'ops@acme.com', fullName: 'Priya Patel', role: 'operator', avatar: 'PP', status: 'active', mfaEnabled: true, lastActive: '2 hours ago', createdAt: 'Jan 15, 2025' },
  { id: 'u6', tenantId: 't1', email: 'viewer@acme.com', fullName: 'Tom Baker', role: 'viewer', avatar: 'TB', status: 'active', mfaEnabled: false, lastActive: '1 day ago', createdAt: 'Mar 2, 2025' },
  { id: 'u7', tenantId: 't1', email: 'auditor@acme.com', fullName: 'Nina Zhang', role: 'auditor', avatar: 'NZ', status: 'active', mfaEnabled: true, lastActive: '3 hours ago', createdAt: 'Feb 10, 2025' },
  { id: 'u8', tenantId: 't1', email: 'dev2@acme.com', fullName: 'Raj Sharma', role: 'developer', avatar: 'RS', status: 'suspended', mfaEnabled: false, lastActive: '2 weeks ago', createdAt: 'Dec 5, 2024' },
  { id: 'u9', tenantId: 't2', email: 'ops@techstart.com', fullName: 'Emily Stone', role: 'operator', avatar: 'ES', status: 'active', mfaEnabled: true, lastActive: '30 min ago', createdAt: 'Apr 1, 2025' },
  { id: 'u10', tenantId: 't2', email: 'dev@techstart.com', fullName: 'Carlos Ruiz', role: 'developer', avatar: 'CR', status: 'active', mfaEnabled: false, lastActive: '5 hours ago', createdAt: 'Nov 20, 2024' },
  { id: 'u11', tenantId: 't3', email: 'dev@cloudops.com', fullName: 'Lisa Wong', role: 'developer', avatar: 'LW', status: 'active', mfaEnabled: true, lastActive: '1 hour ago', createdAt: 'Jan 30, 2025' },
];

export async function fetchIAMUsers() {
  await delay(400);
  const session = getSession();
  if (!session) throw new Error('Not authenticated');

  const store = getStore();
  const baseUsers = store.users.filter(u => u.tenantId === session.tenant.id).map(u => ({
    ...u,
    status: u.status || 'active',
    mfaEnabled: u.mfaEnabled ?? (u.role === 'admin'),
    lastActive: u.lastActive || 'Just now',
    createdAt: u.createdAt || 'Oct 1, 2024',
  }));

  const extras = EXTRA_USERS.filter(u => u.tenantId === session.tenant.id);
  return [...baseUsers, ...extras];
}

export async function fetchRoles() {
  await delay(100);
  return IAM_ROLES;
}

export async function updateUserRole(userId, newRole) {
  await delay(300);
  const session = getSession();

  // Persist the role change in the data store
  const store = getStore();
  const userIndex = store.users.findIndex(u => u.id === userId);
  if (userIndex !== -1) {
    store.users[userIndex].role = newRole;
    saveStore(store);
  }

  // If the changed user is currently logged in, update their session too
  if (session && session.user.id === userId) {
    session.user.role = newRole;
    localStorage.setItem('cloudnexus_session', JSON.stringify(session));
  }

  if (session) {
    addAuditLog({
      tenantId: session.tenant.id,
      tenantName: session.tenant.name,
      userId: session.user.id,
      userEmail: session.user.email,
      userName: session.user.fullName,
      action: 'role.assign',
      label: `Role changed to ${newRole}`,
      category: 'iam',
      resource: `iam/user/${userId}`,
      severity: 'warning',
      status: 'success',
    });
  }
  return { success: true, updatedRole: newRole };
}

export async function toggleUserStatus(userId, newStatus) {
  await delay(300);
  const session = getSession();

  // Persist status change in the store
  const store = getStore();
  const userIndex = store.users.findIndex(u => u.id === userId);
  if (userIndex !== -1) {
    store.users[userIndex].status = newStatus;
    saveStore(store);
  }

  if (session) {
    addAuditLog({
      tenantId: session.tenant.id,
      tenantName: session.tenant.name,
      userId: session.user.id,
      userEmail: session.user.email,
      userName: session.user.fullName,
      action: newStatus === 'active' ? 'user.activate' : 'user.suspend',
      label: `User ${newStatus === 'active' ? 'activated' : 'suspended'}`,
      category: 'iam',
      resource: `iam/user/${userId}`,
      severity: newStatus === 'active' ? 'info' : 'warning',
      status: 'success',
    });
  }
  return { success: true };
}

export async function inviteUser(email, role) {
  await delay(500);
  const session = getSession();
  const newUser = {
    id: 'u_' + v4().slice(0, 8),
    tenantId: session.tenant.id,
    email,
    fullName: email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
    role,
    avatar: email.slice(0, 2).toUpperCase(),
    status: 'invited',
    mfaEnabled: false,
    lastActive: 'Never',
    createdAt: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  };

  // Persist to store
  const store = getStore();
  store.users.push(newUser);
  saveStore(store);

  addAuditLog({
    tenantId: session.tenant.id,
    tenantName: session.tenant.name,
    userId: session.user.id,
    userEmail: session.user.email,
    userName: session.user.fullName,
    action: 'user.invite',
    label: `Invited ${email} as ${role}`,
    category: 'iam',
    resource: `iam/user/${newUser.id}`,
    severity: 'info',
    status: 'success',
  });
  return newUser;
}

// ─── Deployments ────────────────────────────────────────────

const DEPLOYMENT_DATA = {
  t1: [
    { id: 'd1', name: 'api-service', environment: 'production', status: 'running', version: 'v2.4.1', branch: 'main', commit: 'a3f8c21', author: 'Sarah Chen', region: 'us-east-1', instances: 3, cpu: 42, memory: 61, createdAt: '2026-03-08T14:30:00Z', duration: '2m 18s', method: 'CI/CD', pipeline: 'GitHub Actions' },
    { id: 'd2', name: 'web-frontend', environment: 'production', status: 'running', version: 'v3.1.0', branch: 'main', commit: 'b7e2d94', author: 'James Wilson', region: 'us-east-1', instances: 2, cpu: 28, memory: 45, createdAt: '2026-03-08T12:15:00Z', duration: '1m 45s', method: 'CI/CD', pipeline: 'GitHub Actions' },
    { id: 'd3', name: 'auth-service', environment: 'production', status: 'running', version: 'v1.8.3', branch: 'main', commit: 'c4a1f87', author: 'Sarah Chen', region: 'us-east-1', instances: 2, cpu: 15, memory: 32, createdAt: '2026-03-07T09:00:00Z', duration: '1m 52s', method: 'Manual', pipeline: null },
    { id: 'd4', name: 'worker-queue', environment: 'production', status: 'running', version: 'v1.3.0', branch: 'main', commit: 'e9b3c56', author: 'Priya Patel', region: 'us-east-1', instances: 4, cpu: 72, memory: 58, createdAt: '2026-03-06T16:45:00Z', duration: '3m 10s', method: 'CI/CD', pipeline: 'Jenkins' },
    { id: 'd5', name: 'api-service', environment: 'staging', status: 'running', version: 'v2.5.0-rc1', branch: 'develop', commit: 'f1d4e78', author: 'Raj Sharma', region: 'us-east-1', instances: 1, cpu: 35, memory: 40, createdAt: '2026-03-08T16:00:00Z', duration: '2m 05s', method: 'CI/CD', pipeline: 'GitHub Actions' },
    { id: 'd6', name: 'web-frontend', environment: 'staging', status: 'running', version: 'v3.2.0-beta', branch: 'feature/new-ui', commit: 'a2c5d01', author: 'James Wilson', region: 'us-east-1', instances: 1, cpu: 12, memory: 28, createdAt: '2026-03-08T15:30:00Z', duration: '1m 30s', method: 'CI/CD', pipeline: 'GitHub Actions' },
    { id: 'd7', name: 'ml-pipeline', environment: 'staging', status: 'failed', version: 'v0.9.2', branch: 'feature/model-v2', commit: 'g8h2j34', author: 'Nina Zhang', region: 'us-west-2', instances: 0, cpu: 0, memory: 0, createdAt: '2026-03-08T10:20:00Z', duration: '4m 32s', method: 'CI/CD', pipeline: 'GitHub Actions', error: 'OOM: Container exceeded memory limit (4GB)' },
    { id: 'd8', name: 'cron-jobs', environment: 'production', status: 'stopped', version: 'v1.0.5', branch: 'main', commit: 'h5k9m12', author: 'Sarah Chen', region: 'us-east-1', instances: 0, cpu: 0, memory: 0, createdAt: '2026-03-05T08:00:00Z', duration: '1m 15s', method: 'Manual', pipeline: null },
    { id: 'd9', name: 'notification-svc', environment: 'production', status: 'deploying', version: 'v2.0.0', branch: 'main', commit: 'j3n7p45', author: 'Priya Patel', region: 'us-east-1', instances: 2, cpu: 55, memory: 48, createdAt: '2026-03-09T01:00:00Z', duration: '—', method: 'CI/CD', pipeline: 'GitHub Actions' },
    { id: 'd10', name: 'api-service', environment: 'development', status: 'running', version: 'v2.5.0-dev', branch: 'feature/graphql', commit: 'k1l4m67', author: 'Raj Sharma', region: 'us-east-1', instances: 1, cpu: 8, memory: 20, createdAt: '2026-03-08T18:00:00Z', duration: '1m 55s', method: 'CI/CD', pipeline: 'GitHub Actions' },
  ],
  t2: [
    { id: 'd20', name: 'saas-api', environment: 'production', status: 'running', version: 'v1.2.0', branch: 'main', commit: 'x1y2z3', author: 'Maria Garcia', region: 'eu-west-1', instances: 2, cpu: 38, memory: 52, createdAt: '2026-03-08T10:00:00Z', duration: '2m 40s', method: 'CI/CD', pipeline: 'GitLab CI' },
    { id: 'd21', name: 'landing-page', environment: 'production', status: 'running', version: 'v2.0.1', branch: 'main', commit: 'a9b8c7', author: 'Emily Stone', region: 'eu-west-1', instances: 1, cpu: 10, memory: 25, createdAt: '2026-03-07T14:30:00Z', duration: '1m 20s', method: 'CI/CD', pipeline: 'GitLab CI' },
    { id: 'd22', name: 'payment-svc', environment: 'staging', status: 'running', version: 'v0.8.0-rc', branch: 'develop', commit: 'd6e5f4', author: 'Carlos Ruiz', region: 'eu-west-1', instances: 1, cpu: 22, memory: 34, createdAt: '2026-03-08T16:15:00Z', duration: '2m 10s', method: 'Manual', pipeline: null },
  ],
  t3: [
    { id: 'd30', name: 'monitoring-api', environment: 'production', status: 'running', version: 'v3.0.0', branch: 'main', commit: 'm1n2o3', author: 'Alex Kumar', region: 'ap-south-1', instances: 2, cpu: 55, memory: 68, createdAt: '2026-03-08T06:00:00Z', duration: '3m 05s', method: 'CI/CD', pipeline: 'GitHub Actions' },
    { id: 'd31', name: 'dashboard-ui', environment: 'production', status: 'running', version: 'v2.1.4', branch: 'main', commit: 'p4q5r6', author: 'Lisa Wong', region: 'ap-south-1', instances: 1, cpu: 18, memory: 30, createdAt: '2026-03-07T22:00:00Z', duration: '1m 50s', method: 'CI/CD', pipeline: 'GitHub Actions' },
    { id: 'd32', name: 'alerting-engine', environment: 'staging', status: 'failed', version: 'v1.5.0-beta', branch: 'feature/slack', commit: 's7t8u9', author: 'Lisa Wong', region: 'ap-south-1', instances: 0, cpu: 0, memory: 0, createdAt: '2026-03-08T13:45:00Z', duration: '5m 12s', method: 'CI/CD', pipeline: 'GitHub Actions', error: 'Build failed: test suite timeout' },
  ],
};

const DEPLOYMENT_HISTORY = {
  t1: [
    { id: 'dh1', deploymentId: 'd1', version: 'v2.4.0', status: 'rolled-back', createdAt: '2026-03-07T10:00:00Z', duration: '2m 05s', author: 'Sarah Chen' },
    { id: 'dh2', deploymentId: 'd1', version: 'v2.3.9', status: 'success', createdAt: '2026-03-05T14:20:00Z', duration: '2m 12s', author: 'James Wilson' },
    { id: 'dh3', deploymentId: 'd1', version: 'v2.3.8', status: 'success', createdAt: '2026-03-03T09:15:00Z', duration: '1m 58s', author: 'Sarah Chen' },
    { id: 'dh4', deploymentId: 'd2', version: 'v3.0.9', status: 'success', createdAt: '2026-03-06T11:30:00Z', duration: '1m 40s', author: 'James Wilson' },
    { id: 'dh5', deploymentId: 'd2', version: 'v3.0.8', status: 'success', createdAt: '2026-03-04T08:45:00Z', duration: '1m 38s', author: 'James Wilson' },
  ],
};

export async function fetchDeployments(env = 'all') {
  await delay(400);
  const session = getSession();
  if (!session) throw new Error('Not authenticated');
  let deps = DEPLOYMENT_DATA[session.tenant.id] || [];
  if (env && env !== 'all') deps = deps.filter(d => d.environment === env);
  return deps;
}

export async function fetchDeploymentHistory(deploymentId) {
  await delay(200);
  const session = getSession();
  return (DEPLOYMENT_HISTORY[session.tenant.id] || []).filter(h => h.deploymentId === deploymentId);
}

export async function triggerDeploy(serviceName, env, version) {
  await delay(800);
  const session = getSession();
  addAuditLog({
    tenantId: session.tenant.id,
    tenantName: session.tenant.name,
    userId: session.user.id,
    userEmail: session.user.email,
    userName: session.user.fullName,
    action: `deploy.${env}`,
    label: `Deployed ${serviceName} ${version} to ${env}`,
    category: 'deployment',
    resource: `ecs/${serviceName}-${version}`,
    severity: env === 'production' ? 'critical' : 'info',
    status: 'success',
  });
  return { success: true, id: 'd_' + v4().slice(0, 8) };
}

export async function rollbackDeployment(deploymentId, toVersion) {
  await delay(600);
  const session = getSession();
  addAuditLog({
    tenantId: session.tenant.id,
    tenantName: session.tenant.name,
    userId: session.user.id,
    userEmail: session.user.email,
    userName: session.user.fullName,
    action: 'deploy.rollback',
    label: `Rolled back to ${toVersion}`,
    category: 'deployment',
    resource: `ecs/${deploymentId}`,
    severity: 'critical',
    status: 'success',
  });
  return { success: true };
}

export async function restartDeployment(deploymentId) {
  await delay(500);
  const session = getSession();
  addAuditLog({
    tenantId: session.tenant.id,
    tenantName: session.tenant.name,
    userId: session.user.id,
    userEmail: session.user.email,
    userName: session.user.fullName,
    action: 'deploy.restart',
    label: `Restarted deployment ${deploymentId}`,
    category: 'deployment',
    resource: `ecs/${deploymentId}`,
    severity: 'warning',
    status: 'success',
  });
  return { success: true };
}

export async function stopDeployment(deploymentId) {
  await delay(400);
  const session = getSession();
  addAuditLog({
    tenantId: session.tenant.id,
    tenantName: session.tenant.name,
    userId: session.user.id,
    userEmail: session.user.email,
    userName: session.user.fullName,
    action: 'deploy.stop',
    label: `Stopped deployment ${deploymentId}`,
    category: 'deployment',
    resource: `ecs/${deploymentId}`,
    severity: 'warning',
    status: 'success',
  });
  return { success: true };
}

// ─── Cloud Services ─────────────────────────────────────────

const CLOUD_SERVICES_DATA = {
  t1: [
    { id: 'svc1', name: 'api-service', type: 'container', runtime: 'Node.js 20', region: 'us-east-1', status: 'running', instances: { current: 3, min: 2, max: 10 }, autoScale: true, cpu: { allocated: '2 vCPU', used: 42 }, memory: { allocated: '4 GB', used: 61 }, storage: { allocated: '50 GB', used: 32 }, network: { inbound: '125 MB/s', outbound: '89 MB/s' }, endpoints: ['https://api.acme.com', 'https://api-internal.acme.com'], envVars: 24, secrets: 8, lastDeployed: '2026-03-08T14:30:00Z', monthlyEstimate: 284.50, createdAt: '2025-06-15' },
    { id: 'svc2', name: 'web-frontend', type: 'static-site', runtime: 'React (Vite)', region: 'us-east-1', status: 'running', instances: { current: 2, min: 1, max: 5 }, autoScale: true, cpu: { allocated: '1 vCPU', used: 28 }, memory: { allocated: '2 GB', used: 45 }, storage: { allocated: '10 GB', used: 4.2 }, network: { inbound: '230 MB/s', outbound: '410 MB/s' }, endpoints: ['https://app.acme.com'], envVars: 12, secrets: 3, lastDeployed: '2026-03-08T12:15:00Z', monthlyEstimate: 142.30, createdAt: '2025-06-15' },
    { id: 'svc3', name: 'auth-service', type: 'container', runtime: 'Go 1.22', region: 'us-east-1', status: 'running', instances: { current: 2, min: 2, max: 6 }, autoScale: true, cpu: { allocated: '1 vCPU', used: 15 }, memory: { allocated: '2 GB', used: 32 }, storage: { allocated: '20 GB', used: 8 }, network: { inbound: '45 MB/s', outbound: '38 MB/s' }, endpoints: ['https://auth.acme.com'], envVars: 18, secrets: 12, lastDeployed: '2026-03-07T09:00:00Z', monthlyEstimate: 168.00, createdAt: '2025-07-01' },
    { id: 'svc4', name: 'worker-queue', type: 'container', runtime: 'Python 3.12', region: 'us-east-1', status: 'running', instances: { current: 4, min: 2, max: 12 }, autoScale: true, cpu: { allocated: '4 vCPU', used: 72 }, memory: { allocated: '8 GB', used: 58 }, storage: { allocated: '100 GB', used: 67 }, network: { inbound: '310 MB/s', outbound: '95 MB/s' }, endpoints: [], envVars: 15, secrets: 5, lastDeployed: '2026-03-06T16:45:00Z', monthlyEstimate: 456.80, createdAt: '2025-08-20' },
    { id: 'svc5', name: 'prod-database', type: 'managed-db', runtime: 'PostgreSQL 16', region: 'us-east-1', status: 'running', instances: { current: 2, min: 2, max: 2 }, autoScale: false, cpu: { allocated: '4 vCPU', used: 35 }, memory: { allocated: '16 GB', used: 72 }, storage: { allocated: '500 GB', used: 312 }, network: { inbound: '180 MB/s', outbound: '220 MB/s' }, endpoints: ['pg://db.internal.acme.com:5432'], envVars: 4, secrets: 2, lastDeployed: '2026-02-28T08:00:00Z', monthlyEstimate: 720.00, createdAt: '2025-06-15' },
    { id: 'svc6', name: 'redis-cache', type: 'managed-cache', runtime: 'Redis 7.2', region: 'us-east-1', status: 'running', instances: { current: 1, min: 1, max: 3 }, autoScale: false, cpu: { allocated: '2 vCPU', used: 18 }, memory: { allocated: '8 GB', used: 55 }, storage: { allocated: '0 GB', used: 0 }, network: { inbound: '450 MB/s', outbound: '420 MB/s' }, endpoints: ['redis://cache.internal.acme.com:6379'], envVars: 2, secrets: 1, lastDeployed: '2026-03-01T10:00:00Z', monthlyEstimate: 310.00, createdAt: '2025-07-10' },
    { id: 'svc7', name: 'ml-pipeline', type: 'container', runtime: 'Python 3.12', region: 'us-west-2', status: 'stopped', instances: { current: 0, min: 0, max: 8 }, autoScale: true, cpu: { allocated: '8 vCPU', used: 0 }, memory: { allocated: '32 GB', used: 0 }, storage: { allocated: '200 GB', used: 145 }, network: { inbound: '0 MB/s', outbound: '0 MB/s' }, endpoints: ['https://ml.acme.com/api'], envVars: 20, secrets: 6, lastDeployed: '2026-03-05T22:00:00Z', monthlyEstimate: 0, createdAt: '2025-11-01' },
    { id: 'svc8', name: 'object-storage', type: 'storage', runtime: 'S3-compatible', region: 'us-east-1', status: 'running', instances: { current: 1, min: 1, max: 1 }, autoScale: false, cpu: { allocated: '—', used: 0 }, memory: { allocated: '—', used: 0 }, storage: { allocated: '2 TB', used: 1240 }, network: { inbound: '85 MB/s', outbound: '340 MB/s' }, endpoints: ['https://s3.acme.com'], envVars: 3, secrets: 2, lastDeployed: '2026-01-15T12:00:00Z', monthlyEstimate: 58.50, createdAt: '2025-06-20' },
  ],
  t2: [
    { id: 'svc20', name: 'saas-api', type: 'container', runtime: 'Node.js 20', region: 'eu-west-1', status: 'running', instances: { current: 2, min: 1, max: 6 }, autoScale: true, cpu: { allocated: '2 vCPU', used: 38 }, memory: { allocated: '4 GB', used: 52 }, storage: { allocated: '40 GB', used: 22 }, network: { inbound: '90 MB/s', outbound: '65 MB/s' }, endpoints: ['https://api.techstart.com'], envVars: 16, secrets: 5, lastDeployed: '2026-03-08T10:00:00Z', monthlyEstimate: 215.00, createdAt: '2025-09-01' },
    { id: 'svc21', name: 'landing-page', type: 'static-site', runtime: 'Next.js 14', region: 'eu-west-1', status: 'running', instances: { current: 1, min: 1, max: 3 }, autoScale: false, cpu: { allocated: '0.5 vCPU', used: 10 }, memory: { allocated: '1 GB', used: 25 }, storage: { allocated: '5 GB', used: 1.8 }, network: { inbound: '150 MB/s', outbound: '280 MB/s' }, endpoints: ['https://techstart.com'], envVars: 8, secrets: 2, lastDeployed: '2026-03-07T14:30:00Z', monthlyEstimate: 45.00, createdAt: '2025-09-01' },
    { id: 'svc22', name: 'payment-svc', type: 'container', runtime: 'Java 21', region: 'eu-west-1', status: 'running', instances: { current: 1, min: 1, max: 4 }, autoScale: true, cpu: { allocated: '2 vCPU', used: 22 }, memory: { allocated: '4 GB', used: 34 }, storage: { allocated: '30 GB', used: 15 }, network: { inbound: '25 MB/s', outbound: '18 MB/s' }, endpoints: ['https://pay.techstart.com'], envVars: 10, secrets: 8, lastDeployed: '2026-03-08T16:15:00Z', monthlyEstimate: 195.00, createdAt: '2025-10-15' },
  ],
  t3: [
    { id: 'svc30', name: 'monitoring-api', type: 'container', runtime: 'Rust 1.76', region: 'ap-south-1', status: 'running', instances: { current: 2, min: 1, max: 8 }, autoScale: true, cpu: { allocated: '2 vCPU', used: 55 }, memory: { allocated: '4 GB', used: 68 }, storage: { allocated: '60 GB', used: 38 }, network: { inbound: '200 MB/s', outbound: '180 MB/s' }, endpoints: ['https://api.cloudops.com'], envVars: 14, secrets: 6, lastDeployed: '2026-03-08T06:00:00Z', monthlyEstimate: 320.00, createdAt: '2025-08-01' },
    { id: 'svc31', name: 'dashboard-ui', type: 'static-site', runtime: 'React (Vite)', region: 'ap-south-1', status: 'running', instances: { current: 1, min: 1, max: 3 }, autoScale: false, cpu: { allocated: '0.5 vCPU', used: 18 }, memory: { allocated: '1 GB', used: 30 }, storage: { allocated: '8 GB', used: 3.2 }, network: { inbound: '120 MB/s', outbound: '250 MB/s' }, endpoints: ['https://app.cloudops.com'], envVars: 10, secrets: 3, lastDeployed: '2026-03-07T22:00:00Z', monthlyEstimate: 55.00, createdAt: '2025-08-01' },
  ],
};

export async function fetchCloudServices() {
  await delay(400);
  const session = getSession();
  if (!session) throw new Error('Not authenticated');
  return CLOUD_SERVICES_DATA[session.tenant.id] || [];
}

export async function updateServiceAutoScale(serviceId, enabled, min, max) {
  await delay(300);
  const session = getSession();
  addAuditLog({
    tenantId: session.tenant.id,
    tenantName: session.tenant.name,
    userId: session.user.id,
    userEmail: session.user.email,
    userName: session.user.fullName,
    action: 'scaling.update',
    label: enabled ? `Auto-scale enabled (${min}-${max})` : 'Auto-scale disabled',
    category: 'compute',
    resource: `service/${serviceId}`,
    severity: 'warning',
    status: 'success',
  });
  return { success: true };
}

export async function updateServiceStorage(serviceId, newAllocation) {
  await delay(400);
  const session = getSession();
  addAuditLog({
    tenantId: session.tenant.id,
    tenantName: session.tenant.name,
    userId: session.user.id,
    userEmail: session.user.email,
    userName: session.user.fullName,
    action: 'storage.resize',
    label: `Storage resized to ${newAllocation}`,
    category: 'storage',
    resource: `service/${serviceId}`,
    severity: 'info',
    status: 'success',
  });
  return { success: true };
}

export async function updateServiceConfig(serviceId, changes) {
  await delay(300);
  const session = getSession();
  addAuditLog({
    tenantId: session.tenant.id,
    tenantName: session.tenant.name,
    userId: session.user.id,
    userEmail: session.user.email,
    userName: session.user.fullName,
    action: 'service.configure',
    label: `Service configuration updated`,
    category: 'compute',
    resource: `service/${serviceId}`,
    severity: 'info',
    status: 'success',
  });
  return { success: true };
}

// ─── Cost & Billing ─────────────────────────────────────────

const BILLING_DATA = {
  t1: {
    plan: 'enterprise',
    billingCycle: 'monthly',
    currentPeriod: { start: '2026-03-01', end: '2026-03-31' },
    totalBudget: 5000,
    currentSpend: 2140.10,
    projectedSpend: 3280.50,
    paymentMethod: { type: 'card', last4: '4242', brand: 'Visa', expiry: '08/27' },
    breakdown: [
      { category: 'Compute (Containers)', amount: 952.30, percentage: 44.5, trend: 3.2, icon: 'cpu' },
      { category: 'Database (RDS)', amount: 720.00, percentage: 33.6, trend: 0, icon: 'database' },
      { category: 'Cache (Redis)', amount: 210.00, percentage: 9.8, trend: -1.5, icon: 'cache' },
      { category: 'Storage (S3)', amount: 58.50, percentage: 2.7, trend: 5.8, icon: 'storage' },
      { category: 'Network / CDN', amount: 124.30, percentage: 5.8, trend: 12.1, icon: 'network' },
      { category: 'Other Services', amount: 75.00, percentage: 3.5, trend: 0, icon: 'other' },
    ],
    monthlyHistory: [
      { month: 'Oct 2025', amount: 2850 },
      { month: 'Nov 2025', amount: 2920 },
      { month: 'Dec 2025', amount: 3100 },
      { month: 'Jan 2026', amount: 3050 },
      { month: 'Feb 2026', amount: 3180 },
      { month: 'Mar 2026', amount: 2140.10 },
    ],
    invoices: [
      { id: 'INV-2026-02', date: 'Feb 28, 2026', amount: 3180.00, status: 'paid' },
      { id: 'INV-2026-01', date: 'Jan 31, 2026', amount: 3050.00, status: 'paid' },
      { id: 'INV-2025-12', date: 'Dec 31, 2025', amount: 3100.00, status: 'paid' },
      { id: 'INV-2025-11', date: 'Nov 30, 2025', amount: 2920.00, status: 'paid' },
      { id: 'INV-2025-10', date: 'Oct 31, 2025', amount: 2850.00, status: 'paid' },
    ],
    alerts: [
      { id: 'ba1', type: 'warning', message: 'Network costs increased 12.1% from last month', date: '2026-03-08' },
      { id: 'ba2', type: 'info', message: 'Storage usage trending upward — projected +5.8%', date: '2026-03-07' },
    ],
  },
  t2: {
    plan: 'professional',
    billingCycle: 'monthly',
    currentPeriod: { start: '2026-03-01', end: '2026-03-31' },
    totalBudget: 1500,
    currentSpend: 455.00,
    projectedSpend: 698.50,
    paymentMethod: { type: 'card', last4: '1234', brand: 'Mastercard', expiry: '11/26' },
    breakdown: [
      { category: 'Compute (Containers)', amount: 280.00, percentage: 61.5, trend: 2.1, icon: 'cpu' },
      { category: 'Static Hosting', amount: 45.00, percentage: 9.9, trend: 0, icon: 'storage' },
      { category: 'Network / CDN', amount: 65.00, percentage: 14.3, trend: 4.5, icon: 'network' },
      { category: 'Other Services', amount: 65.00, percentage: 14.3, trend: 0, icon: 'other' },
    ],
    monthlyHistory: [
      { month: 'Oct 2025', amount: 380 },
      { month: 'Nov 2025', amount: 420 },
      { month: 'Dec 2025', amount: 510 },
      { month: 'Jan 2026', amount: 590 },
      { month: 'Feb 2026', amount: 630 },
      { month: 'Mar 2026', amount: 455 },
    ],
    invoices: [
      { id: 'INV-2026-02', date: 'Feb 28, 2026', amount: 630.00, status: 'paid' },
      { id: 'INV-2026-01', date: 'Jan 31, 2026', amount: 590.00, status: 'paid' },
      { id: 'INV-2025-12', date: 'Dec 31, 2025', amount: 510.00, status: 'paid' },
    ],
    alerts: [],
  },
  t3: {
    plan: 'starter',
    billingCycle: 'monthly',
    currentPeriod: { start: '2026-03-01', end: '2026-03-31' },
    totalBudget: 500,
    currentSpend: 375.00,
    projectedSpend: 575.00,
    paymentMethod: { type: 'card', last4: '5678', brand: 'Visa', expiry: '03/27' },
    breakdown: [
      { category: 'Compute (Containers)', amount: 265.00, percentage: 70.7, trend: 8.2, icon: 'cpu' },
      { category: 'Static Hosting', amount: 55.00, percentage: 14.7, trend: 1.0, icon: 'storage' },
      { category: 'Network / CDN', amount: 55.00, percentage: 14.7, trend: 3.5, icon: 'network' },
    ],
    monthlyHistory: [
      { month: 'Oct 2025', amount: 280 },
      { month: 'Nov 2025', amount: 310 },
      { month: 'Dec 2025', amount: 340 },
      { month: 'Jan 2026', amount: 390 },
      { month: 'Feb 2026', amount: 420 },
      { month: 'Mar 2026', amount: 375 },
    ],
    invoices: [
      { id: 'INV-2026-02', date: 'Feb 28, 2026', amount: 420.00, status: 'paid' },
      { id: 'INV-2026-01', date: 'Jan 31, 2026', amount: 390.00, status: 'paid' },
    ],
    alerts: [
      { id: 'ba10', type: 'critical', message: 'Projected spend exceeds monthly budget by 15%', date: '2026-03-08' },
    ],
  },
};

export async function fetchBillingData() {
  await delay(400);
  const session = getSession();
  if (!session) throw new Error('Not authenticated');
  return BILLING_DATA[session.tenant.id] || BILLING_DATA.t1;
}

export async function updateBudgetAlert(newBudget) {
  await delay(300);
  const session = getSession();
  addAuditLog({
    tenantId: session.tenant.id,
    tenantName: session.tenant.name,
    userId: session.user.id,
    userEmail: session.user.email,
    userName: session.user.fullName,
    action: 'billing.budget.update',
    label: `Budget alert updated to $${newBudget}`,
    category: 'billing',
    resource: 'budget/monthly-limit',
    severity: 'info',
    status: 'success',
  });
  return { success: true };
}

export async function downloadInvoice(invoiceId) {
  await delay(300);
  return { success: true, message: `Invoice ${invoiceId} downloaded (simulated)` };
}

// ─── Performance Monitoring ─────────────────────────────────

const SERVICES = [
  { name: 'API Gateway', region: 'us-east-1', baseLatency: 12, uptime: 99.99 },
  { name: 'Auth Service', region: 'us-east-1', baseLatency: 8, uptime: 99.98 },
  { name: 'Compute Engine', region: 'us-west-2', baseLatency: 45, uptime: 99.95 },
  { name: 'Object Storage (S3)', region: 'us-east-1', baseLatency: 24, uptime: 99.99 },
  { name: 'Database (RDS)', region: 'us-east-1', baseLatency: 5, uptime: 99.97 },
  { name: 'Cache (Redis)', region: 'us-east-1', baseLatency: 2, uptime: 99.99 },
  { name: 'CDN Edge', region: 'global', baseLatency: 18, uptime: 99.99 },
  { name: 'Message Queue', region: 'eu-west-1', baseLatency: 15, uptime: 99.96 },
  { name: 'Search Service', region: 'us-east-1', baseLatency: 35, uptime: 99.93 },
  { name: 'ML Pipeline', region: 'us-west-2', baseLatency: 120, uptime: 99.85 },
];

let cpuBase = 35 + Math.random() * 20;
let memBase = 55 + Math.random() * 15;

export function generateMetricsSnapshot() {
  // Smoothly varying CPU/Memory with occasional spikes
  cpuBase += (Math.random() - 0.5) * 8;
  cpuBase = Math.max(10, Math.min(95, cpuBase));
  if (Math.random() < 0.05) cpuBase = 70 + Math.random() * 25; // occasional spike

  memBase += (Math.random() - 0.5) * 4;
  memBase = Math.max(30, Math.min(92, memBase));

  const memTotal = 32 * 1024 * 1024 * 1024; // 32 GB
  const memUsed = memTotal * (memBase / 100);

  const services = SERVICES.map(s => {
    const jitter = Math.random() * s.baseLatency * 0.4;
    const isDown = Math.random() < 0.01;
    const isDegraded = Math.random() < 0.05;
    return {
      name: s.name,
      region: s.region,
      latency: Math.round(s.baseLatency + jitter),
      uptime: isDown ? 98.5 : isDegraded ? (s.uptime - 0.05).toFixed(2) : s.uptime,
      status: isDown ? 'down' : isDegraded ? 'degraded' : 'healthy',
    };
  });

  return {
    cpu: cpuBase,
    memory: memBase,
    memoryUsed: memUsed,
    memoryTotal: memTotal,
    networkIn: 50e6 + Math.random() * 200e6,
    networkOut: 30e6 + Math.random() * 150e6,
    requestsPerSec: Math.floor(2000 + Math.random() * 8000),
    errorRate: Math.random() * 3,
    p99Latency: Math.floor(50 + Math.random() * 200),
    activeConnections: Math.floor(1200 + Math.random() * 3000),
    containers: Math.floor(24 + Math.random() * 12),
    diskUsage: 45 + Math.random() * 25,
    services,
  };
}

// ─── Internal helpers ───────────────────────────────────────
function addAuditLog(partial) {
  const store = getStore();
  const ip = IPS[Math.floor(Math.random() * IPS.length)];
  store.auditLogs.unshift({
    id: v4(),
    ipAddress: ip,
    userAgent: navigator.userAgent,
    details: { method: 'Console', requestId: v4() },
    createdAt: new Date().toISOString(),
    ...partial,
  });
  saveStore(store);
}

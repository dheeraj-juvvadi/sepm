const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, '..', 'cloudnexus.db');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
    initTables();
    seedData();
  }
  return db;
}

function initTables() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tenants (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      plan TEXT DEFAULT 'starter',
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT DEFAULT 'member',
      avatar_url TEXT,
      status TEXT DEFAULT 'active',
      last_login DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES tenants(id)
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      user_id TEXT,
      user_email TEXT,
      action TEXT NOT NULL,
      category TEXT NOT NULL,
      resource TEXT,
      details TEXT,
      ip_address TEXT,
      user_agent TEXT,
      status TEXT DEFAULT 'success',
      severity TEXT DEFAULT 'info',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (tenant_id) REFERENCES tenants(id)
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      tenant_id TEXT NOT NULL,
      token TEXT NOT NULL,
      ip_address TEXT,
      user_agent TEXT,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE INDEX IF NOT EXISTS idx_audit_tenant ON audit_logs(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at);
    CREATE INDEX IF NOT EXISTS idx_audit_category ON audit_logs(category);
    CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(action);
    CREATE INDEX IF NOT EXISTS idx_users_tenant ON users(tenant_id);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
  `);
}

function seedData() {
  const tenantCount = db.prepare('SELECT COUNT(*) as count FROM tenants').get();
  if (tenantCount.count > 0) return;

  // Create demo tenants
  const tenants = [
    { id: uuidv4(), name: 'Acme Corporation', slug: 'acme-corp', plan: 'enterprise' },
    { id: uuidv4(), name: 'TechStart Inc', slug: 'techstart', plan: 'professional' },
    { id: uuidv4(), name: 'CloudOps Ltd', slug: 'cloudops', plan: 'starter' },
  ];

  const insertTenant = db.prepare('INSERT INTO tenants (id, name, slug, plan) VALUES (?, ?, ?, ?)');
  for (const t of tenants) {
    insertTenant.run(t.id, t.name, t.slug, t.plan);
  }

  // Create demo users
  const hashedPassword = bcrypt.hashSync('Password123!', 10);
  const users = [
    { id: uuidv4(), tenant_id: tenants[0].id, email: 'admin@acme.com', password: hashedPassword, full_name: 'Sarah Chen', role: 'admin' },
    { id: uuidv4(), tenant_id: tenants[0].id, email: 'dev@acme.com', password: hashedPassword, full_name: 'James Wilson', role: 'developer' },
    { id: uuidv4(), tenant_id: tenants[1].id, email: 'admin@techstart.com', password: hashedPassword, full_name: 'Maria Garcia', role: 'admin' },
    { id: uuidv4(), tenant_id: tenants[2].id, email: 'admin@cloudops.com', password: hashedPassword, full_name: 'Alex Kumar', role: 'admin' },
  ];

  const insertUser = db.prepare('INSERT INTO users (id, tenant_id, email, password, full_name, role) VALUES (?, ?, ?, ?, ?, ?)');
  for (const u of users) {
    insertUser.run(u.id, u.tenant_id, u.email, u.password, u.full_name, u.role);
  }

  // Create demo audit logs
  const actions = [
    { action: 'user.login', category: 'authentication', resource: 'auth/session', severity: 'info' },
    { action: 'user.login.failed', category: 'authentication', resource: 'auth/session', severity: 'warning' },
    { action: 'user.logout', category: 'authentication', resource: 'auth/session', severity: 'info' },
    { action: 'instance.create', category: 'compute', resource: 'ec2/i-0abc123', severity: 'info' },
    { action: 'instance.terminate', category: 'compute', resource: 'ec2/i-0def456', severity: 'warning' },
    { action: 'bucket.create', category: 'storage', resource: 's3/prod-assets', severity: 'info' },
    { action: 'policy.update', category: 'iam', resource: 'iam/admin-policy', severity: 'warning' },
    { action: 'role.assign', category: 'iam', resource: 'iam/dev-role', severity: 'info' },
    { action: 'secret.access', category: 'security', resource: 'vault/db-credentials', severity: 'critical' },
    { action: 'firewall.update', category: 'network', resource: 'vpc/sg-prod', severity: 'warning' },
    { action: 'database.backup', category: 'database', resource: 'rds/prod-db', severity: 'info' },
    { action: 'deploy.production', category: 'deployment', resource: 'ecs/api-service', severity: 'critical' },
    { action: 'ssl.renew', category: 'security', resource: 'acm/wildcard-cert', severity: 'info' },
    { action: 'user.invite', category: 'iam', resource: 'team/engineering', severity: 'info' },
    { action: 'api_key.rotate', category: 'security', resource: 'keys/prod-api', severity: 'warning' },
  ];

  const statuses = ['success', 'success', 'success', 'success', 'failure', 'success'];
  const ips = ['192.168.1.100', '10.0.0.42', '172.16.0.88', '203.0.113.50', '198.51.100.14'];

  const insertLog = db.prepare(`
    INSERT INTO audit_logs (id, tenant_id, user_id, user_email, action, category, resource, details, ip_address, status, severity, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Generate 50 sample audit logs spread over last 7 days
  for (let i = 0; i < 50; i++) {
    const tenant = tenants[Math.floor(Math.random() * tenants.length)];
    const user = users.filter(u => u.tenant_id === tenant.id)[0];
    const act = actions[Math.floor(Math.random() * actions.length)];
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const ip = ips[Math.floor(Math.random() * ips.length)];
    const hoursAgo = Math.floor(Math.random() * 168); // last 7 days
    const timestamp = new Date(Date.now() - hoursAgo * 3600000).toISOString();

    insertLog.run(
      uuidv4(), tenant.id, user.id, user.email,
      act.action, act.category, act.resource,
      JSON.stringify({ method: 'API', sdk_version: '2.4.1' }),
      ip, status, act.severity, timestamp
    );
  }

  console.log('✅ Database seeded with demo data');
}

module.exports = { getDb };

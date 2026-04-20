const { v4: uuidv4 } = require('uuid');
const { getDb } = require('../database');

function logAuditEvent({ tenant_id, user_id, user_email, action, category, resource, details, ip_address, user_agent, status = 'success', severity = 'info' }) {
  const db = getDb();
  const stmt = db.prepare(`
    INSERT INTO audit_logs (id, tenant_id, user_id, user_email, action, category, resource, details, ip_address, user_agent, status, severity)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    uuidv4(),
    tenant_id,
    user_id || null,
    user_email || null,
    action,
    category,
    resource || null,
    typeof details === 'object' ? JSON.stringify(details) : details || null,
    ip_address || null,
    user_agent || null,
    status,
    severity
  );
}

module.exports = { logAuditEvent };

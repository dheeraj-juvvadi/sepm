#!/usr/bin/env python3
"""Generate all CSS files with Newsprint Dark Mode design system."""
import os

BASE = os.path.join(os.path.dirname(__file__), "src")

files = {}

# ─── index.css ───────────────────────────────────────────────────────────────
files["index.css"] = r"""@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&family=Lora:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Playfair+Display:wght@400;500;600;700;800;900&display=swap');

/* ─── Newsprint Dark Mode Design Tokens ─── */
:root {
  /* Paper */
  --np-bg: #0e0e0c;
  --np-surface: #1a1a17;
  --np-elevated: #242421;

  /* Ink */
  --np-ink: #F0EDE6;
  --np-body: #C8C5BC;
  --np-muted: #8A8783;
  --np-dim: #5C5955;

  /* Rules (borders) */
  --np-rule: #2E2D28;
  --np-rule-strong: #4A4843;
  --np-rule-emphasis: #F0EDE6;

  /* Editorial Red */
  --np-red: #CC0000;
  --np-red-hover: #E60000;
  --np-red-muted: rgba(204,0,0,0.12);

  /* Status Colors — editorial palette */
  --np-green: #4A9E6F;
  --np-green-bg: rgba(74,158,111,0.15);
  --np-amber: #C89B3C;
  --np-amber-bg: rgba(200,155,60,0.15);
  --np-blue: #5B8DB8;
  --np-blue-bg: rgba(91,141,184,0.15);
  --np-purple: #9B7DB8;
  --np-purple-bg: rgba(155,125,184,0.15);
  --np-teal: #5EADA4;
  --np-teal-bg: rgba(94,173,164,0.1);

  /* Shadows */
  --np-shadow: 3px 3px 0 #2E2D28;
  --np-shadow-hover: 4px 4px 0 #CC0000;

  /* Typography */
  --font-headline: 'Playfair Display', 'Georgia', serif;
  --font-body: 'Lora', 'Georgia', serif;
  --font-ui: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', 'SF Mono', 'Fira Code', monospace;
}

/* ─── Reset ─── */
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

html { font-size: 16px; scroll-behavior: smooth; }

body {
  font-family: var(--font-ui);
  background: var(--np-bg);
  color: var(--np-body);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

h1, h2, h3 { font-family: var(--font-headline); color: var(--np-ink); }
h4, h5, h6 { font-family: var(--font-body); color: var(--np-ink); }

a { color: var(--np-red); text-decoration: none; transition: color 0.15s; }
a:hover { color: var(--np-red-hover); }

code, .mono { font-family: var(--font-mono); }

strong { color: var(--np-ink); }

.app-loading {
  display: flex; align-items: center; justify-content: center;
  height: 100vh; color: var(--np-muted); font-size: 1rem;
  font-family: var(--font-body); font-style: italic;
}

/* ─── Scrollbar ─── */
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--np-rule-strong); border-radius: 0; }
::-webkit-scrollbar-thumb:hover { background: var(--np-muted); }

/* ─── Utilities ─── */
.text-green { color: var(--np-green) !important; }
.text-red { color: var(--np-red) !important; }
.text-muted { color: var(--np-muted) !important; }
.text-bold { font-weight: 700 !important; color: var(--np-ink) !important; }
.text-green-icon { color: var(--np-green); }
.text-teal-icon { color: var(--np-teal); }
.text-amber-icon { color: var(--np-amber); }
"""

# ─── App.css ─────────────────────────────────────────────────────────────────
files["App.css"] = r"""#root {
  max-width: 100%;
  margin: 0;
  padding: 0;
  text-align: left;
}
"""

# ─── Sidebar.css ─────────────────────────────────────────────────────────────
files["components/Sidebar.css"] = r"""/* Sidebar — Newsprint Dark */

.sidebar {
  width: 260px; background: var(--np-surface); color: var(--np-body);
  display: flex; flex-direction: column; justify-content: space-between;
  flex-shrink: 0; border-right: 2px solid var(--np-rule-strong);
}

.sidebar-top { padding: 20px 16px; overflow-y: auto; }

.sidebar-logo {
  display: flex; align-items: center; gap: 10px;
  padding: 0 8px; margin-bottom: 8px;
}
.sidebar-logo svg { width: 24px; height: 24px; color: var(--np-red); }
.sidebar-logo span {
  font-family: var(--font-headline); font-size: 1.15rem;
  font-weight: 800; color: var(--np-ink); letter-spacing: 0.04em;
  text-transform: uppercase;
}

.tenant-badge {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 12px; background: var(--np-bg);
  border: 1px solid var(--np-rule); margin-bottom: 24px;
}
.tenant-name {
  font-family: var(--font-mono); font-size: 0.75rem; font-weight: 600;
  color: var(--np-muted); text-transform: uppercase; letter-spacing: 0.06em;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

.plan-badge {
  font-family: var(--font-mono); font-size: 0.6rem; font-weight: 700;
  padding: 2px 8px; text-transform: uppercase; letter-spacing: 0.08em;
  flex-shrink: 0; border: 1px solid;
}
.plan-enterprise { background: var(--np-red-muted); color: var(--np-red); border-color: var(--np-red); }
.plan-professional { background: var(--np-blue-bg); color: var(--np-blue); border-color: var(--np-blue); }
.plan-starter { background: var(--np-elevated); color: var(--np-muted); border-color: var(--np-rule-strong); }

.sidebar-nav { display: flex; flex-direction: column; gap: 24px; }

.nav-section-title {
  font-family: var(--font-ui); font-size: 0.65rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.12em; color: var(--np-dim);
  padding: 0 8px; margin-bottom: 6px; display: block;
}
.nav-section { display: flex; flex-direction: column; gap: 1px; }

.nav-item {
  display: flex; align-items: center; gap: 10px;
  padding: 9px 12px; font-family: var(--font-ui);
  font-size: 0.85rem; font-weight: 500; color: var(--np-muted);
  text-decoration: none; transition: all 0.12s; cursor: pointer;
  border-left: 3px solid transparent;
}
.nav-item svg { width: 18px; height: 18px; flex-shrink: 0; }
.nav-item:hover { background: rgba(240,237,230,0.04); color: var(--np-ink); }
.nav-item.active {
  border-left-color: var(--np-red); color: var(--np-ink);
  background: rgba(204,0,0,0.06); font-weight: 600;
}

.sidebar-bottom { padding: 16px; border-top: 2px solid var(--np-rule-strong); }

.sidebar-user { display: flex; align-items: center; gap: 10px; }
.user-avatar {
  width: 34px; height: 34px;
  background: var(--np-red-muted); color: var(--np-red);
  display: flex; align-items: center; justify-content: center;
  font-family: var(--font-mono); font-size: 0.7rem; font-weight: 700; flex-shrink: 0;
}
.user-info { display: flex; flex-direction: column; min-width: 0; flex: 1; }
.user-name {
  font-family: var(--font-body); font-size: 0.82rem; font-weight: 600;
  color: var(--np-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.user-role {
  font-family: var(--font-mono); font-size: 0.65rem; color: var(--np-dim);
  text-transform: uppercase; letter-spacing: 0.06em;
}

.logout-btn {
  width: 32px; height: 32px; border: 1px solid var(--np-rule);
  background: var(--np-bg); color: var(--np-muted);
  cursor: pointer; display: flex; align-items: center; justify-content: center;
  transition: all 0.15s; flex-shrink: 0;
}
.logout-btn:hover { border-color: var(--np-red); color: var(--np-red); background: var(--np-red-muted); }
.logout-btn svg { width: 18px; height: 18px; }

@media (max-width: 768px) {
  .sidebar { width: 60px; align-items: center; }
  .sidebar-logo span, .tenant-badge, .nav-section-title,
  .nav-item span, .user-info { display: none; }
  .nav-item { justify-content: center; padding: 10px; border-left: none; border-bottom: 2px solid transparent; }
  .nav-item.active { border-bottom-color: var(--np-red); border-left-color: transparent; }
}
"""

# ─── DashboardPage.css ──────────────────────────────────────────────────────
files["pages/DashboardPage.css"] = r"""/* Dashboard — Newsprint Dark */

.dashboard-layout { display: flex; min-height: 100vh; background: var(--np-bg); }

.dashboard-main {
  flex: 1; padding: 32px; overflow-y: auto; max-height: 100vh;
}

.dashboard-header {
  display: flex; justify-content: space-between;
  align-items: flex-start; margin-bottom: 28px;
}
.dashboard-header h1 {
  font-family: var(--font-headline); font-size: 1.65rem;
  font-weight: 800; color: var(--np-ink); letter-spacing: -0.01em;
}
.dashboard-header p {
  font-family: var(--font-body); color: var(--np-muted);
  font-size: 0.88rem; margin-top: 4px;
}

.header-actions { display: flex; gap: 10px; align-items: center; }

.btn-icon {
  width: 38px; height: 38px; border: 1px solid var(--np-rule);
  background: var(--np-surface); color: var(--np-muted);
  display: flex; align-items: center; justify-content: center;
  cursor: pointer; transition: all 0.15s;
}
.btn-icon:hover { border-color: var(--np-red); color: var(--np-red); }
.btn-icon svg { width: 18px; height: 18px; }

.btn-secondary {
  padding: 9px 18px; border: 1px solid var(--np-rule);
  background: var(--np-surface); color: var(--np-ink);
  font-family: var(--font-ui); font-size: 0.82rem; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.05em;
  cursor: pointer; transition: all 0.15s;
}
.btn-secondary:hover { border-color: var(--np-ink); background: var(--np-elevated); }

/* ─── Masthead ─── */
.dash-masthead { margin-bottom: 28px; }
.masthead-rule { height: 2px; background: var(--np-ink); }
.masthead-content {
  padding: 16px 0 12px; text-align: center;
}
.masthead-title {
  font-family: var(--font-headline); font-size: 2.8rem;
  font-weight: 900; color: var(--np-ink); letter-spacing: 0.06em;
  text-transform: uppercase; line-height: 1.1;
}
.masthead-meta {
  display: flex; justify-content: center; gap: 24px;
  margin-top: 8px; font-family: var(--font-mono);
  font-size: 0.72rem; color: var(--np-muted);
  text-transform: uppercase; letter-spacing: 0.08em;
}

/* ─── Edition Header ─── */
.dash-edition {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 24px; padding-bottom: 8px;
  border-bottom: 3px double var(--np-rule-strong);
}
.dash-edition span {
  font-family: var(--font-headline); font-size: 1.25rem;
  font-weight: 700; color: var(--np-ink); font-style: italic;
}

/* ─── Stats Grid ─── */
.dash-stats-grid {
  display: grid; grid-template-columns: repeat(4, 1fr);
  margin-bottom: 32px; border: 1px solid var(--np-rule-strong);
}
.dash-stat-card {
  padding: 20px; display: flex; align-items: flex-start; gap: 14px;
  border-right: 1px solid var(--np-rule);
  background: var(--np-surface);
  transition: background 0.15s;
}
.dash-stat-card:last-child { border-right: none; }
.dash-stat-card:hover { background: var(--np-elevated); }

.dash-stat-icon {
  width: 40px; height: 40px; border: 1px solid var(--np-rule);
  display: flex; align-items: center; justify-content: center;
  color: var(--np-red); background: var(--np-red-muted); flex-shrink: 0;
}
.dash-stat-icon svg { width: 20px; height: 20px; }
.dash-stat-body { display: flex; flex-direction: column; }
.dash-stat-num {
  font-family: var(--font-mono); font-size: 1.65rem;
  font-weight: 700; color: var(--np-ink); line-height: 1.2; letter-spacing: -0.02em;
}
.dash-stat-label {
  font-family: var(--font-ui); font-size: 0.72rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.08em; color: var(--np-muted); margin-top: 2px;
}
.dash-stat-sub {
  font-family: var(--font-mono); font-size: 0.7rem;
  color: var(--np-dim); margin-top: 4px;
}

/* ─── Section header ─── */
.dash-sections-header {
  margin-bottom: 16px; padding-bottom: 6px;
  border-bottom: 1px solid var(--np-rule);
}
.dash-sections-header h2 {
  font-family: var(--font-headline); font-size: 1.15rem;
  font-weight: 700; color: var(--np-ink);
}

/* ─── Quick Links ─── */
.dash-links-grid {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 0;
  border: 1px solid var(--np-rule-strong);
}
.dash-link-card {
  display: flex; align-items: center; gap: 14px;
  padding: 18px 20px; background: var(--np-surface);
  border: none; border-right: 1px solid var(--np-rule);
  border-bottom: 1px solid var(--np-rule);
  cursor: pointer; transition: all 0.15s; text-align: left;
  font-family: inherit; color: var(--np-body);
}
.dash-link-card:nth-child(3n) { border-right: none; }
.dash-link-card:nth-last-child(-n+3) { border-bottom: none; }
.dash-link-card:hover { background: var(--np-elevated); }
.dash-link-card > svg { width: 22px; height: 22px; color: var(--np-red); flex-shrink: 0; }
.link-title {
  display: block; font-family: var(--font-body); font-size: 0.9rem;
  font-weight: 600; color: var(--np-ink);
}
.link-desc {
  display: block; font-size: 0.75rem; color: var(--np-muted); margin-top: 2px;
}

.dash-loading {
  display: flex; align-items: center; justify-content: center;
  padding: 80px 20px; color: var(--np-muted);
  font-family: var(--font-body); font-style: italic; font-size: 0.95rem;
}

/* ─── Welcome (viewer fallback, kept for backward compat) ─── */
.welcome-panel {
  display: flex; align-items: center; justify-content: center; padding: 80px 20px;
}
.welcome-card {
  background: var(--np-surface); border: 2px solid var(--np-rule-strong);
  padding: 48px; text-align: center; max-width: 480px;
  box-shadow: var(--np-shadow);
}
.welcome-icon { font-size: 3rem; margin-bottom: 16px; }
.welcome-card h2 {
  font-family: var(--font-headline); font-size: 1.5rem;
  font-weight: 800; color: var(--np-ink); margin-bottom: 12px;
}
.welcome-card p { font-family: var(--font-body); font-size: 0.92rem; color: var(--np-muted); line-height: 1.6; }

@media (max-width: 1200px) { .dash-stats-grid { grid-template-columns: repeat(2, 1fr); } .dash-links-grid { grid-template-columns: repeat(2, 1fr); } .dash-link-card:nth-child(3n) { border-right: 1px solid var(--np-rule); } .dash-link-card:nth-child(2n) { border-right: none; } }
@media (max-width: 768px) {
  .dashboard-main { padding: 20px; }
  .dashboard-header { flex-direction: column; gap: 16px; }
  .dash-stats-grid { grid-template-columns: 1fr; }
  .dash-stat-card { border-right: none; border-bottom: 1px solid var(--np-rule); }
  .dash-stat-card:last-child { border-bottom: none; }
  .dash-links-grid { grid-template-columns: 1fr; }
  .dash-link-card { border-right: none !important; }
  .masthead-title { font-size: 1.8rem; }
}
"""

# ─── LoginPage.css ──────────────────────────────────────────────────────────
files["pages/LoginPage.css"] = r"""/* Login — Newsprint Dark */

.login-layout { display: flex; min-height: 100vh; background: var(--np-bg); }

.login-brand {
  flex: 0 0 440px; background: var(--np-surface);
  color: var(--np-body); display: flex; flex-direction: column;
  justify-content: space-between; padding: 48px;
  border-right: 2px solid var(--np-rule-strong);
}
.brand-content { position: relative; z-index: 1; }

.brand-logo {
  width: 44px; height: 44px; background: var(--np-red-muted);
  display: flex; align-items: center; justify-content: center;
  margin-bottom: 28px; border: 1px solid var(--np-red);
}
.brand-logo svg { width: 24px; height: 24px; color: var(--np-red); }

.brand-content h1 {
  font-family: var(--font-headline); font-size: 2rem;
  font-weight: 900; margin-bottom: 10px; letter-spacing: 0.04em;
  color: var(--np-ink); text-transform: uppercase;
}
.brand-tagline {
  font-family: var(--font-body); font-size: 0.95rem;
  line-height: 1.7; color: var(--np-muted); margin-bottom: 40px; max-width: 340px;
}

.brand-features { display: flex; flex-direction: column; gap: 18px; }
.brand-feature {
  display: flex; align-items: center; gap: 12px;
  font-family: var(--font-body); font-size: 0.88rem; color: var(--np-muted);
}
.brand-feature svg { width: 18px; height: 18px; flex-shrink: 0; color: var(--np-dim); }
.brand-footer {
  font-family: var(--font-mono); font-size: 0.7rem;
  color: var(--np-dim); text-transform: uppercase; letter-spacing: 0.06em;
}

.login-form-panel {
  flex: 1; display: flex; align-items: center; justify-content: center;
  padding: 48px; background: var(--np-bg); overflow-y: auto;
}
.form-container { width: 100%; max-width: 400px; }

.mobile-logo {
  display: none; align-items: center; gap: 8px; margin-bottom: 24px;
  font-family: var(--font-headline); color: var(--np-red);
  font-weight: 800; font-size: 1.25rem; text-transform: uppercase;
}
.mobile-logo svg { width: 24px; height: 24px; }

.form-header { margin-bottom: 32px; }
.form-header h2 {
  font-family: var(--font-headline); font-size: 1.5rem;
  font-weight: 800; color: var(--np-ink); margin-bottom: 6px;
}
.form-header p { font-family: var(--font-body); color: var(--np-muted); font-size: 0.88rem; }

.divider {
  display: flex; align-items: center; gap: 16px;
  margin-bottom: 24px; color: var(--np-dim);
  font-family: var(--font-mono); font-size: 0.7rem;
  text-transform: uppercase; letter-spacing: 0.08em;
}
.divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: var(--np-rule); }

.login-form { display: flex; flex-direction: column; gap: 20px; }
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group label {
  font-family: var(--font-ui); font-size: 0.78rem; font-weight: 700;
  color: var(--np-muted); text-transform: uppercase; letter-spacing: 0.06em;
  display: flex; justify-content: space-between; align-items: center;
}
.forgot-link { font-weight: 600; font-size: 0.75rem; color: var(--np-red); text-transform: none; letter-spacing: 0; }
.forgot-link:hover { color: var(--np-red-hover); }

.form-group input[type="email"],
.form-group input[type="password"],
.form-group input[type="text"] {
  padding: 11px 14px; border: 1px solid var(--np-rule);
  font-family: var(--font-ui); font-size: 0.88rem; color: var(--np-ink);
  background: var(--np-surface); transition: all 0.15s; outline: none;
}
.form-group input:focus { border-color: var(--np-red); box-shadow: 0 0 0 2px var(--np-red-muted); }
.form-group input::placeholder { color: var(--np-dim); }

.password-wrapper { position: relative; }
.password-wrapper input { width: 100%; padding-right: 44px; }
.toggle-password {
  position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
  background: none; border: none; color: var(--np-dim);
  cursor: pointer; display: flex; padding: 4px; transition: color 0.15s;
}
.toggle-password:hover { color: var(--np-muted); }
.toggle-password svg { width: 20px; height: 20px; }

.form-options { display: flex; align-items: center; }
.checkbox-label {
  display: flex; align-items: center; gap: 8px;
  font-size: 0.8rem; color: var(--np-muted); cursor: pointer; user-select: none;
}
.checkbox-label input[type="checkbox"] { width: 16px; height: 16px; accent-color: var(--np-red); cursor: pointer; }

.btn-primary {
  width: 100%; padding: 12px; border: none;
  background: var(--np-red); color: #fff;
  font-family: var(--font-ui); font-size: 0.85rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.06em;
  cursor: pointer; transition: all 0.15s;
  display: flex; align-items: center; justify-content: center; gap: 8px;
}
.btn-primary:hover:not(:disabled) { background: var(--np-red-hover); }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }

.spinner {
  width: 20px; height: 20px;
  border: 2.5px solid rgba(255,255,255,0.3); border-top-color: #fff;
  border-radius: 50%; animation: spin 0.6s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.demo-section {
  margin-top: 28px; padding-top: 24px; border-top: 2px solid var(--np-rule-strong);
}
.demo-title {
  font-family: var(--font-ui); font-size: 0.7rem; font-weight: 700;
  color: var(--np-dim); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 12px;
}
.demo-users { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }

.demo-user-btn {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px; border: 1px solid var(--np-rule);
  background: var(--np-surface); cursor: pointer; transition: all 0.15s;
  text-align: left; font-family: inherit;
}
.demo-user-btn:hover { border-color: var(--np-red); background: var(--np-red-muted); }
.demo-avatar {
  width: 32px; height: 32px; background: var(--np-red-muted);
  color: var(--np-red); display: flex; align-items: center; justify-content: center;
  font-family: var(--font-mono); font-size: 0.7rem; font-weight: 700; flex-shrink: 0;
}
.demo-info { display: flex; flex-direction: column; min-width: 0; }
.demo-name {
  font-family: var(--font-body); font-size: 0.8rem; font-weight: 600;
  color: var(--np-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.demo-meta {
  font-family: var(--font-mono); font-size: 0.65rem; color: var(--np-dim);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}

@media (max-width: 1024px) { .login-brand { flex: 0 0 360px; padding: 36px; } }
@media (max-width: 768px) {
  .login-layout { flex-direction: column; }
  .login-brand { display: none; }
  .mobile-logo { display: flex; }
  .login-form-panel { padding: 24px; }
  .demo-users { grid-template-columns: 1fr; }
}
"""

# ─── AuditStats.css ──────────────────────────────────────────────────────────
files["components/AuditStats.css"] = r"""/* Audit Stats — Newsprint Dark */

.stats-grid {
  display: grid; grid-template-columns: repeat(4, 1fr);
  margin-bottom: 24px; border: 1px solid var(--np-rule-strong);
}
.stat-card {
  padding: 20px; display: flex; align-items: center; gap: 14px;
  border-right: 1px solid var(--np-rule); background: var(--np-surface);
  transition: background 0.15s;
}
.stat-card:last-child { border-right: none; }
.stat-card:hover { background: var(--np-elevated); }

.stat-icon {
  width: 42px; height: 42px; display: flex;
  align-items: center; justify-content: center; flex-shrink: 0;
  border: 1px solid var(--np-rule);
}
.stat-icon svg { width: 22px; height: 22px; }

.stat-blue .stat-icon  { background: var(--np-blue-bg); color: var(--np-blue); border-color: rgba(91,141,184,0.3); }
.stat-green .stat-icon { background: var(--np-green-bg); color: var(--np-green); border-color: rgba(74,158,111,0.3); }
.stat-red .stat-icon   { background: var(--np-red-muted); color: var(--np-red); border-color: rgba(204,0,0,0.3); }
.stat-amber .stat-icon { background: var(--np-amber-bg); color: var(--np-amber); border-color: rgba(200,155,60,0.3); }

.stat-body { display: flex; flex-direction: column; }
.stat-number {
  font-family: var(--font-mono); font-size: 1.5rem; font-weight: 700;
  color: var(--np-ink); letter-spacing: -0.02em; line-height: 1.2;
}
.stat-label {
  font-family: var(--font-ui); font-size: 0.75rem; font-weight: 600;
  color: var(--np-muted); margin-top: 2px; text-transform: uppercase; letter-spacing: 0.04em;
}

@media (max-width: 1024px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } .stat-card:nth-child(2) { border-right: none; } }
@media (max-width: 480px) { .stats-grid { grid-template-columns: 1fr; } .stat-card { border-right: none; border-bottom: 1px solid var(--np-rule); } .stat-card:last-child { border-bottom: none; } }
"""

# ─── AuditFilters.css ────────────────────────────────────────────────────────
files["components/AuditFilters.css"] = r"""/* Audit Filters — Newsprint Dark */

.filters-bar { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }

.search-box {
  display: flex; align-items: center; gap: 10px; flex: 1; min-width: 260px;
  padding: 10px 14px; background: var(--np-surface);
  border: 1px solid var(--np-rule); transition: all 0.15s;
}
.search-box:focus-within { border-color: var(--np-red); }
.search-box svg { width: 18px; height: 18px; color: var(--np-dim); flex-shrink: 0; }
.search-box input {
  border: none; outline: none; background: transparent;
  font-family: var(--font-ui); font-size: 0.85rem; color: var(--np-ink); width: 100%;
}
.search-box input::placeholder { color: var(--np-dim); }

.filter-group { display: flex; gap: 10px; }
.filter-group select {
  padding: 10px 14px; border: 1px solid var(--np-rule);
  background: var(--np-surface); font-family: var(--font-ui);
  font-size: 0.82rem; color: var(--np-ink); cursor: pointer;
  outline: none; transition: all 0.15s; appearance: auto;
}
.filter-group select:focus { border-color: var(--np-red); }

@media (max-width: 768px) {
  .filters-bar { flex-direction: column; }
  .filter-group { flex-wrap: wrap; }
  .filter-group select { flex: 1; min-width: 120px; }
}
"""

# ─── AuditTable.css ──────────────────────────────────────────────────────────
files["components/AuditTable.css"] = r"""/* Audit Table — Newsprint Dark */

.audit-table-card {
  background: var(--np-surface); border: 1px solid var(--np-rule-strong);
  overflow: hidden;
}
.table-scroll { overflow-x: auto; }

.audit-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
.audit-table thead { background: var(--np-bg); }
.audit-table th {
  text-align: left; padding: 12px 16px; font-family: var(--font-ui);
  font-weight: 700; color: var(--np-muted); font-size: 0.72rem;
  text-transform: uppercase; letter-spacing: 0.08em; white-space: nowrap;
  border-bottom: 2px solid var(--np-ink);
}
.audit-table td {
  padding: 13px 16px; border-bottom: 1px solid var(--np-rule);
  color: var(--np-body); vertical-align: middle;
}
.clickable-row { cursor: pointer; transition: background 0.12s; }
.clickable-row:hover { background: var(--np-elevated); }

.event-cell { display: flex; flex-direction: column; gap: 3px; }
.event-action { font-family: var(--font-body); font-weight: 600; color: var(--np-ink); font-size: 0.84rem; }
.event-code {
  font-family: var(--font-mono); font-size: 0.7rem; color: var(--np-dim);
  background: var(--np-bg); padding: 2px 6px; width: fit-content;
}

.category-badge {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 4px 10px; background: var(--np-elevated);
  border: 1px solid var(--np-rule); font-family: var(--font-mono);
  font-size: 0.72rem; font-weight: 600; color: var(--np-muted);
  text-transform: uppercase; letter-spacing: 0.04em; white-space: nowrap;
}
.cat-icon { font-size: 0.85rem; }

.user-cell { display: flex; flex-direction: column; gap: 2px; }
.user-cell-name { font-family: var(--font-body); font-weight: 600; color: var(--np-ink); font-size: 0.82rem; }
.user-cell-email { font-family: var(--font-mono); font-size: 0.68rem; color: var(--np-dim); }

.resource-code {
  font-family: var(--font-mono); font-size: 0.72rem; color: var(--np-teal);
  background: var(--np-teal-bg); padding: 3px 8px; white-space: nowrap;
}

.severity-badge {
  display: inline-block; padding: 3px 10px;
  font-family: var(--font-mono); font-size: 0.7rem;
  font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em;
  border: 1px solid;
}
.sev-info     { background: var(--np-blue-bg); color: var(--np-blue); border-color: rgba(91,141,184,0.3); }
.sev-warning  { background: var(--np-amber-bg); color: var(--np-amber); border-color: rgba(200,155,60,0.3); }
.sev-critical { background: var(--np-red-muted); color: var(--np-red); border-color: rgba(204,0,0,0.3); }

.status-dot { display: inline-block; width: 8px; height: 8px; margin-right: 6px; }
.status-dot.success { background: var(--np-green); }
.status-dot.failure { background: var(--np-red); }

.ip-code { font-family: var(--font-mono); font-size: 0.72rem; color: var(--np-muted); }
.time-cell { font-family: var(--font-mono); font-size: 0.75rem; color: var(--np-dim); white-space: nowrap; }

.table-loading {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 60px 20px; gap: 16px; color: var(--np-muted);
}
.loading-spinner {
  width: 36px; height: 36px; border: 3px solid var(--np-rule);
  border-top-color: var(--np-red); border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }

.table-empty {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 60px 20px; gap: 12px;
}
.empty-icon { font-size: 2.5rem; }
.table-empty p { font-family: var(--font-body); color: var(--np-muted); font-size: 0.88rem; }

.table-footer {
  display: flex; align-items: center; justify-content: space-between;
  padding: 14px 16px; border-top: 2px solid var(--np-rule-strong); background: var(--np-bg);
}
.page-info { font-family: var(--font-mono); font-size: 0.75rem; color: var(--np-dim); }

.pagination { display: flex; gap: 2px; }
.pagination button {
  display: flex; align-items: center; gap: 4px;
  padding: 7px 12px; border: 1px solid var(--np-rule);
  background: var(--np-surface); font-family: var(--font-mono);
  font-size: 0.75rem; color: var(--np-muted); cursor: pointer; transition: all 0.12s;
}
.pagination button:hover:not(:disabled) { border-color: var(--np-red); color: var(--np-red); }
.pagination button.active { background: var(--np-red); color: #fff; border-color: var(--np-red); }
.pagination button:disabled { opacity: 0.35; cursor: not-allowed; }
.pagination button svg { width: 14px; height: 14px; }

@media (max-width: 768px) { .table-footer { flex-direction: column; gap: 12px; } }
"""

# ─── LogDetailModal.css ──────────────────────────────────────────────────────
files["components/LogDetailModal.css"] = r"""/* Log Detail Modal — Newsprint Dark */

.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.7);
  backdrop-filter: blur(2px); display: flex; align-items: center;
  justify-content: center; z-index: 1000; padding: 20px;
  animation: fadeIn 0.12s ease;
}
@keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

.modal-content {
  background: var(--np-surface); border: 2px solid var(--np-rule-strong);
  width: 100%; max-width: 560px; max-height: 85vh;
  display: flex; flex-direction: column;
  box-shadow: 8px 8px 0 rgba(0,0,0,0.4);
  animation: slideUp 0.15s ease;
}
@keyframes slideUp {
  from { transform: translateY(8px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 18px 24px; border-bottom: 2px solid var(--np-rule-strong);
}
.modal-header h3 {
  font-family: var(--font-headline); font-size: 1.1rem;
  font-weight: 700; color: var(--np-ink);
}

.modal-close {
  width: 32px; height: 32px; border: 1px solid var(--np-rule);
  background: var(--np-bg); color: var(--np-muted); cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: all 0.12s;
}
.modal-close:hover { border-color: var(--np-red); color: var(--np-red); background: var(--np-red-muted); }
.modal-close svg { width: 18px; height: 18px; }

.modal-body {
  padding: 24px; overflow-y: auto;
  display: flex; flex-direction: column; gap: 14px;
}

.detail-row {
  display: flex; justify-content: space-between; align-items: flex-start; gap: 16px;
}
.detail-label {
  font-family: var(--font-ui); font-size: 0.75rem; font-weight: 700;
  color: var(--np-dim); min-width: 100px; flex-shrink: 0;
  text-transform: uppercase; letter-spacing: 0.06em;
}
.detail-value {
  font-family: var(--font-body); font-size: 0.84rem;
  color: var(--np-ink); text-align: right; word-break: break-word;
}
.detail-mono {
  font-family: var(--font-mono); font-size: 0.75rem; color: var(--np-teal);
  background: var(--np-teal-bg); padding: 3px 8px; text-align: right; word-break: break-all;
}

.detail-badge {
  display: inline-block; padding: 3px 10px;
  font-family: var(--font-mono); font-size: 0.7rem;
  font-weight: 700; text-transform: uppercase; letter-spacing: 0.04em; border: 1px solid;
}
.badge-info     { background: var(--np-blue-bg); color: var(--np-blue); border-color: rgba(91,141,184,0.3); }
.badge-warning  { background: var(--np-amber-bg); color: var(--np-amber); border-color: rgba(200,155,60,0.3); }
.badge-critical { background: var(--np-red-muted); color: var(--np-red); border-color: rgba(204,0,0,0.3); }
.badge-success  { background: var(--np-green-bg); color: var(--np-green); border-color: rgba(74,158,111,0.3); }
.badge-failure  { background: var(--np-red-muted); color: var(--np-red); border-color: rgba(204,0,0,0.3); }

.modal-footer { padding: 16px 24px; border-top: 2px solid var(--np-rule-strong); display: flex; justify-content: flex-end; }
"""

# ─── IAMPage.css ─────────────────────────────────────────────────────────────
files["pages/IAMPage.css"] = r"""/* IAM — Newsprint Dark */

.iam-stats {
  display: grid; grid-template-columns: repeat(4, 1fr);
  margin-bottom: 24px; border: 1px solid var(--np-rule-strong);
}
.iam-stat-card {
  padding: 20px; display: flex; flex-direction: column; gap: 4px;
  border-right: 1px solid var(--np-rule); background: var(--np-surface);
  transition: background 0.15s;
}
.iam-stat-card:last-child { border-right: none; }
.iam-stat-card:hover { background: var(--np-elevated); }
.iam-stat-val {
  font-family: var(--font-mono); font-size: 1.65rem; font-weight: 700;
  color: var(--np-ink); letter-spacing: -0.02em;
}
.iam-stat-lbl {
  font-family: var(--font-ui); font-size: 0.72rem; font-weight: 700;
  color: var(--np-muted); text-transform: uppercase; letter-spacing: 0.06em;
}

.iam-filters { display: flex; gap: 12px; margin-bottom: 20px; }
.iam-filters select {
  padding: 10px 14px; border: 1px solid var(--np-rule);
  background: var(--np-surface); font-family: var(--font-ui);
  font-size: 0.82rem; color: var(--np-ink); cursor: pointer; outline: none; transition: all 0.15s;
}
.iam-filters select:focus { border-color: var(--np-red); }

.iam-table-card {
  background: var(--np-surface); border: 1px solid var(--np-rule-strong); overflow: hidden;
}
.iam-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
.iam-table thead { background: var(--np-bg); }
.iam-table th {
  text-align: left; padding: 12px 16px; font-family: var(--font-ui);
  font-weight: 700; color: var(--np-muted); font-size: 0.72rem;
  text-transform: uppercase; letter-spacing: 0.08em; white-space: nowrap;
  border-bottom: 2px solid var(--np-ink);
}
.iam-table td {
  padding: 14px 16px; border-bottom: 1px solid var(--np-rule);
  vertical-align: middle; color: var(--np-body);
}
.row-suspended { opacity: 0.5; }

.user-cell-iam { display: flex; align-items: center; gap: 12px; cursor: pointer; }
.user-cell-iam:hover .user-name-iam { color: var(--np-red); }
.user-avatar-iam {
  width: 38px; height: 38px; display: flex;
  align-items: center; justify-content: center;
  font-family: var(--font-mono); font-size: 0.75rem; font-weight: 700; flex-shrink: 0;
}
.user-name-iam {
  font-family: var(--font-body); font-weight: 600; color: var(--np-ink);
  font-size: 0.86rem; transition: color 0.12s;
}
.user-email-iam { font-family: var(--font-mono); font-size: 0.7rem; color: var(--np-dim); }

.role-badge {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 12px; font-family: var(--font-mono);
  font-size: 0.7rem; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.04em; cursor: pointer;
  border: 1px solid; transition: all 0.12s;
}
.role-badge:hover { filter: brightness(1.15); }

.role-select {
  padding: 6px 10px; border: 1.5px solid var(--np-red);
  font-family: var(--font-ui); font-size: 0.8rem; outline: none;
  background: var(--np-surface); color: var(--np-ink); text-transform: capitalize;
}

.status-badge-iam {
  display: inline-flex; align-items: center; gap: 5px;
  font-family: var(--font-mono); font-size: 0.72rem; font-weight: 700;
  padding: 3px 10px; text-transform: uppercase; letter-spacing: 0.04em; border: 1px solid;
}
.status-active    { background: var(--np-green-bg); color: var(--np-green); border-color: rgba(74,158,111,0.3); }
.status-suspended { background: var(--np-red-muted); color: var(--np-red); border-color: rgba(204,0,0,0.3); }
.status-invited   { background: var(--np-amber-bg); color: var(--np-amber); border-color: rgba(200,155,60,0.3); }
.status-badge-iam svg { width: 14px; height: 14px; }

.mfa-on { display: inline-flex; align-items: center; gap: 5px; font-family: var(--font-mono); font-size: 0.75rem; font-weight: 700; color: var(--np-green); }
.mfa-off { display: inline-flex; align-items: center; gap: 5px; font-family: var(--font-mono); font-size: 0.75rem; font-weight: 700; color: var(--np-amber); }
.mfa-on svg, .mfa-off svg { width: 16px; height: 16px; }

.time-cell { font-family: var(--font-mono); font-size: 0.75rem; color: var(--np-dim); }

.action-btns { display: flex; gap: 4px; }
.action-btn {
  width: 32px; height: 32px; border: 1px solid var(--np-rule);
  background: var(--np-bg); color: var(--np-muted); cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: all 0.12s;
}
.action-btn:hover { border-color: var(--np-red); color: var(--np-red); }
.action-btn.btn-danger:hover { border-color: var(--np-red); color: var(--np-red); background: var(--np-red-muted); }
.action-btn.btn-success:hover { border-color: var(--np-green); color: var(--np-green); background: var(--np-green-bg); }
.action-btn svg { width: 16px; height: 16px; }

.btn-primary-sm {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 10px 18px; border: none; background: var(--np-red); color: #fff;
  font-family: var(--font-ui); font-size: 0.8rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.05em;
  cursor: pointer; transition: all 0.15s;
}
.btn-primary-sm:hover { background: var(--np-red-hover); }
.btn-primary-sm svg { width: 18px; height: 18px; }

/* User Detail Modal */
.user-detail-modal { max-width: 500px; }
.user-detail-top {
  display: flex; align-items: center; gap: 16px;
  margin-bottom: 24px; padding-bottom: 20px; border-bottom: 2px solid var(--np-rule-strong);
}
.user-avatar-lg {
  width: 52px; height: 52px; display: flex;
  align-items: center; justify-content: center;
  font-family: var(--font-mono); font-size: 1rem; font-weight: 700; flex-shrink: 0;
}
.user-detail-top h4 { font-family: var(--font-headline); font-size: 1.1rem; font-weight: 700; color: var(--np-ink); margin-bottom: 2px; }
.user-detail-top p { font-family: var(--font-body); font-size: 0.82rem; color: var(--np-muted); margin-bottom: 8px; }

.detail-section { margin-bottom: 20px; }
.detail-section h5 {
  font-family: var(--font-ui); font-size: 0.72rem; font-weight: 700;
  color: var(--np-dim); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 12px;
}

.permissions-grid { display: flex; flex-wrap: wrap; gap: 6px; }
.permission-tag {
  display: inline-flex; align-items: center; gap: 5px;
  padding: 4px 10px; background: var(--np-red-muted);
  color: var(--np-red); font-family: var(--font-mono);
  font-size: 0.7rem; font-weight: 700; border: 1px solid rgba(204,0,0,0.3);
  text-transform: uppercase; letter-spacing: 0.04em;
}
.permission-tag svg { width: 14px; height: 14px; }

.info-grid { display: flex; flex-direction: column; gap: 10px; }
.info-row {
  display: flex; justify-content: space-between; align-items: center; font-size: 0.84rem;
}
.info-row span:first-child { color: var(--np-muted); font-weight: 500; }
.info-row code {
  font-family: var(--font-mono); font-size: 0.7rem; background: var(--np-bg);
  padding: 2px 8px; color: var(--np-muted); border: 1px solid var(--np-rule);
}

.modal-footer {
  display: flex; gap: 10px; justify-content: flex-end;
  padding: 16px 24px; border-top: 2px solid var(--np-rule-strong);
}

.modal-body .form-group { margin-bottom: 16px; }
.modal-body .form-group label {
  display: block; font-family: var(--font-ui); font-size: 0.78rem;
  font-weight: 700; color: var(--np-muted); margin-bottom: 6px;
  text-transform: uppercase; letter-spacing: 0.06em;
}
.modal-body .form-group input,
.modal-body .form-group select {
  width: 100%; padding: 10px 14px; border: 1px solid var(--np-rule);
  font-family: var(--font-ui); font-size: 0.88rem;
  color: var(--np-ink); background: var(--np-bg); outline: none; transition: all 0.15s;
}
.modal-body .form-group input:focus,
.modal-body .form-group select:focus { border-color: var(--np-red); }

@media (max-width: 1024px) { .iam-stats { grid-template-columns: repeat(2, 1fr); } .iam-stat-card:nth-child(2) { border-right: none; } }
@media (max-width: 768px) {
  .iam-stats { grid-template-columns: 1fr; }
  .iam-stat-card { border-right: none; border-bottom: 1px solid var(--np-rule); }
  .iam-stat-card:last-child { border-bottom: none; }
  .iam-filters { flex-direction: column; }
}
"""

# ─── MonitoringPage.css ──────────────────────────────────────────────────────
files["pages/MonitoringPage.css"] = r"""/* Monitoring — Newsprint Dark */

.live-indicator {
  display: flex; align-items: center; gap: 6px;
  font-family: var(--font-mono); font-size: 0.75rem; font-weight: 700;
  color: var(--np-green); text-transform: uppercase; letter-spacing: 0.06em;
}
.live-dot {
  width: 8px; height: 8px; background: var(--np-green);
  animation: pulse-dot 1.5s infinite;
}
.live-dot.paused { background: var(--np-amber); animation: none; }
@keyframes pulse-dot {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.8); }
}
.last-update { font-family: var(--font-mono); font-size: 0.7rem; color: var(--np-dim); }

.metrics-grid {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 0; margin-bottom: 24px; border: 1px solid var(--np-rule-strong);
}
.metric-card {
  background: var(--np-surface); padding: 20px;
  border-right: 1px solid var(--np-rule);
  position: relative; overflow: hidden; transition: background 0.15s;
}
.metric-card:last-child { border-right: none; }
.metric-card:hover { background: var(--np-elevated); }

.metric-header {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;
}
.metric-icon {
  width: 38px; height: 38px; display: flex;
  align-items: center; justify-content: center; border: 1px solid var(--np-rule);
}
.metric-icon svg { width: 20px; height: 20px; }
.metric-trend svg { width: 18px; height: 18px; }

.metric-value {
  font-family: var(--font-mono); font-size: 1.65rem; font-weight: 700;
  letter-spacing: -0.02em; line-height: 1.2; margin-bottom: 4px; color: var(--np-ink);
}
.metric-label {
  font-family: var(--font-ui); font-size: 0.72rem; font-weight: 700;
  color: var(--np-muted); margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.06em;
}

.metric-bar { height: 4px; background: var(--np-rule); overflow: hidden; margin-bottom: 12px; }
.metric-bar-fill { height: 100%; transition: width 0.8s ease; }

.mini-chart { width: 100%; height: 48px; display: block; }
.metric-sub { font-family: var(--font-mono); font-size: 0.7rem; color: var(--np-dim); margin-top: 8px; }
.metric-sub strong { font-weight: 700; color: var(--np-ink); }

.secondary-metrics {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 0; margin-bottom: 24px; border: 1px solid var(--np-rule-strong);
}
.sm-card {
  background: var(--np-surface); padding: 16px;
  border-right: 1px solid var(--np-rule);
  display: flex; align-items: center; gap: 14px; transition: background 0.15s;
}
.sm-card:last-child { border-right: none; }
.sm-card:hover { background: var(--np-elevated); }
.sm-card > svg { width: 22px; height: 22px; color: var(--np-dim); flex-shrink: 0; }
.sm-card > div { display: flex; flex-direction: column; min-width: 0; }
.sm-value { font-family: var(--font-mono); font-size: 1.05rem; font-weight: 700; color: var(--np-ink); letter-spacing: -0.02em; }
.sm-label { font-family: var(--font-ui); font-size: 0.68rem; font-weight: 600; color: var(--np-dim); text-transform: uppercase; letter-spacing: 0.04em; }
.sm-card .mini-chart { height: 32px; flex: 1; min-width: 60px; }

.services-card {
  background: var(--np-surface); border: 1px solid var(--np-rule-strong); overflow: hidden;
}
.services-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px 20px; border-bottom: 2px solid var(--np-ink);
}
.services-header h3 {
  font-family: var(--font-headline); font-size: 1rem; font-weight: 700; color: var(--np-ink);
}
.services-count {
  font-family: var(--font-mono); font-size: 0.72rem; font-weight: 700;
  color: var(--np-green); background: var(--np-green-bg);
  padding: 3px 10px; border: 1px solid rgba(74,158,111,0.3);
  text-transform: uppercase;
}

.services-table-header {
  display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
  padding: 10px 20px; font-family: var(--font-ui); font-size: 0.68rem;
  font-weight: 700; color: var(--np-dim); text-transform: uppercase;
  letter-spacing: 0.08em; border-bottom: 1px solid var(--np-rule); background: var(--np-bg);
}

.service-row {
  display: grid; grid-template-columns: 2fr 1fr 1fr 1fr 1fr;
  padding: 14px 20px; align-items: center;
  border-bottom: 1px solid var(--np-rule); font-size: 0.84rem;
  transition: background 0.12s;
}
.service-row:hover { background: var(--np-elevated); }
.service-row:last-child { border-bottom: none; }

.service-name {
  display: flex; align-items: center; gap: 10px;
  font-family: var(--font-body); font-weight: 600; color: var(--np-ink);
}
.service-dot { width: 8px; height: 8px; flex-shrink: 0; }
.dot-healthy  { background: var(--np-green); }
.dot-degraded { background: var(--np-amber); }
.dot-down     { background: var(--np-red); }

.service-region { font-family: var(--font-mono); font-size: 0.75rem; color: var(--np-dim); }
.service-latency { font-family: var(--font-mono); font-size: 0.78rem; color: var(--np-muted); }
.service-uptime { font-family: var(--font-mono); font-weight: 700; color: var(--np-ink); font-size: 0.82rem; }

.service-status-badge {
  display: inline-block; padding: 3px 10px;
  font-family: var(--font-mono); font-size: 0.7rem; font-weight: 700;
  text-transform: uppercase; width: fit-content; border: 1px solid;
}
.svc-healthy  { background: var(--np-green-bg); color: var(--np-green); border-color: rgba(74,158,111,0.3); }
.svc-degraded { background: var(--np-amber-bg); color: var(--np-amber); border-color: rgba(200,155,60,0.3); }
.svc-down     { background: var(--np-red-muted); color: var(--np-red); border-color: rgba(204,0,0,0.3); }

@media (max-width: 1200px) {
  .metrics-grid { grid-template-columns: repeat(2, 1fr); }
  .secondary-metrics { grid-template-columns: repeat(2, 1fr); }
  .metric-card:nth-child(2n) { border-right: none; }
  .sm-card:nth-child(2n) { border-right: none; }
}
@media (max-width: 768px) {
  .metrics-grid { grid-template-columns: 1fr; }
  .metric-card { border-right: none; border-bottom: 1px solid var(--np-rule); }
  .metric-card:last-child { border-bottom: none; }
  .secondary-metrics { grid-template-columns: 1fr; }
  .sm-card { border-right: none; border-bottom: 1px solid var(--np-rule); }
  .sm-card:last-child { border-bottom: none; }
  .services-table-header, .service-row { grid-template-columns: 1.5fr 1fr 1fr; }
  .service-uptime, .services-table-header span:nth-child(4) { display: none; }
  .service-status-badge, .services-table-header span:nth-child(5) { display: none; }
}
"""

# ─── DeploymentsPage.css ────────────────────────────────────────────────────
files["pages/DeploymentsPage.css"] = r"""/* Deployments — Newsprint Dark */

.deploy-header {
  display: flex; justify-content: space-between;
  align-items: center; margin-bottom: 20px; gap: 16px;
}
.deploy-header-left { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
.deploy-count {
  font-family: var(--font-mono); font-size: 0.75rem; font-weight: 700;
  color: var(--np-muted); background: var(--np-elevated);
  padding: 4px 12px; border: 1px solid var(--np-rule);
  text-transform: uppercase;
}

.env-tabs { display: flex; gap: 0; border: 1px solid var(--np-rule-strong); }
.env-tab {
  padding: 8px 16px; border: none; border-right: 1px solid var(--np-rule);
  background: var(--np-surface); color: var(--np-muted);
  font-family: var(--font-mono); font-size: 0.75rem; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.05em;
  cursor: pointer; transition: all 0.12s;
}
.env-tab:last-child { border-right: none; }
.env-tab:hover { background: var(--np-elevated); color: var(--np-ink); }
.env-tab.active { background: var(--np-red); color: #fff; font-weight: 700; }

.deploy-filters { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 20px; }
.deploy-search {
  display: flex; align-items: center; gap: 10px; flex: 1; min-width: 240px;
  padding: 10px 14px; background: var(--np-surface);
  border: 1px solid var(--np-rule); transition: all 0.15s;
}
.deploy-search:focus-within { border-color: var(--np-red); }
.deploy-search svg { width: 18px; height: 18px; color: var(--np-dim); flex-shrink: 0; }
.deploy-search input {
  border: none; outline: none; background: transparent;
  font-family: var(--font-ui); font-size: 0.85rem; color: var(--np-ink); width: 100%;
}
.deploy-search input::placeholder { color: var(--np-dim); }

.deploy-filters select {
  padding: 10px 14px; border: 1px solid var(--np-rule);
  background: var(--np-surface); font-family: var(--font-ui);
  font-size: 0.82rem; color: var(--np-ink); cursor: pointer; outline: none; transition: all 0.15s;
}
.deploy-filters select:focus { border-color: var(--np-red); }

.deploy-grid {
  display: grid; grid-template-columns: repeat(auto-fill, minmax(380px, 1fr)); gap: 0;
  border: 1px solid var(--np-rule-strong);
}

.deploy-card {
  background: var(--np-surface); padding: 20px;
  border-right: 1px solid var(--np-rule);
  border-bottom: 1px solid var(--np-rule);
  transition: background 0.12s; cursor: pointer;
  display: flex; flex-direction: column; gap: 14px;
}
.deploy-card:hover { background: var(--np-elevated); }

.deploy-card-top { display: flex; justify-content: space-between; align-items: flex-start; }
.deploy-card-title {
  font-family: var(--font-body); font-size: 1rem; font-weight: 700;
  color: var(--np-ink); margin-bottom: 4px;
}
.deploy-card-subtitle { font-family: var(--font-mono); font-size: 0.72rem; color: var(--np-dim); }

.deploy-status {
  display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px;
  font-family: var(--font-mono); font-size: 0.68rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.05em; white-space: nowrap; border: 1px solid;
}
.deploy-status svg { width: 14px; height: 14px; }
.ds-success     { background: var(--np-green-bg); color: var(--np-green); border-color: rgba(74,158,111,0.3); }
.ds-running     { background: var(--np-blue-bg); color: var(--np-blue); border-color: rgba(91,141,184,0.3); }
.ds-failed      { background: var(--np-red-muted); color: var(--np-red); border-color: rgba(204,0,0,0.3); }
.ds-pending     { background: var(--np-amber-bg); color: var(--np-amber); border-color: rgba(200,155,60,0.3); }
.ds-rolled-back { background: var(--np-purple-bg); color: var(--np-purple); border-color: rgba(155,125,184,0.3); }

.deploy-card-meta {
  display: flex; gap: 16px; font-family: var(--font-mono);
  font-size: 0.72rem; color: var(--np-dim); flex-wrap: wrap;
}
.deploy-card-meta span { display: flex; align-items: center; gap: 5px; }
.deploy-card-meta svg { width: 14px; height: 14px; }

.deploy-card-resources {
  display: flex; gap: 6px; flex-wrap: wrap; padding-top: 12px;
  border-top: 1px solid var(--np-rule);
}
.resource-tag {
  font-family: var(--font-mono); font-size: 0.68rem; font-weight: 600;
  padding: 3px 8px; background: var(--np-bg); color: var(--np-muted);
  border: 1px solid var(--np-rule); text-transform: uppercase;
}

.deploy-card-footer {
  display: flex; justify-content: space-between; align-items: center;
  padding-top: 12px; border-top: 1px solid var(--np-rule);
}
.deploy-committed-by {
  display: flex; align-items: center; gap: 8px;
  font-family: var(--font-mono); font-size: 0.72rem; color: var(--np-muted);
}
.committed-avatar {
  width: 24px; height: 24px; background: var(--np-red-muted);
  color: var(--np-red); display: flex; align-items: center; justify-content: center;
  font-family: var(--font-mono); font-size: 0.6rem; font-weight: 700;
}

.action-dropdown { position: relative; }
.action-trigger {
  width: 32px; height: 32px; border: 1px solid var(--np-rule);
  background: var(--np-bg); color: var(--np-muted); cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: all 0.12s;
}
.action-trigger:hover { border-color: var(--np-red); color: var(--np-red); }
.action-trigger svg { width: 16px; height: 16px; }

.action-menu {
  position: absolute; right: 0; top: 110%; min-width: 160px;
  background: var(--np-elevated); border: 2px solid var(--np-rule-strong);
  padding: 4px; z-index: 50; box-shadow: 6px 6px 0 rgba(0,0,0,0.3);
}
.action-menu button {
  display: flex; align-items: center; gap: 8px; width: 100%;
  padding: 8px 12px; border: none; background: transparent;
  font-family: var(--font-ui); font-size: 0.78rem; color: var(--np-body);
  cursor: pointer; transition: all 0.12s; text-align: left;
}
.action-menu button:hover { background: rgba(240,237,230,0.06); }
.action-menu button.danger { color: var(--np-red); }
.action-menu button.danger:hover { background: var(--np-red-muted); }
.action-menu button svg { width: 16px; height: 16px; }

.deploy-empty {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 60px 20px; gap: 12px;
  background: var(--np-surface); border: 1px solid var(--np-rule-strong);
}
.deploy-empty-icon { font-size: 2.5rem; }
.deploy-empty p { font-family: var(--font-body); color: var(--np-muted); font-size: 0.88rem; }

/* Deploy Detail Modal */
.deploy-detail-modal { max-width: 640px; max-height: 80vh; overflow-y: auto; }

.deploy-detail-header {
  display: flex; gap: 16px; align-items: flex-start;
  margin-bottom: 20px; padding-bottom: 16px; border-bottom: 2px solid var(--np-rule-strong);
}
.deploy-detail-icon {
  width: 46px; height: 46px; display: flex;
  align-items: center; justify-content: center; flex-shrink: 0;
  border: 1px solid var(--np-rule);
}
.deploy-detail-icon svg { width: 22px; height: 22px; }
.deploy-detail-header h4 { font-family: var(--font-headline); font-size: 1.05rem; font-weight: 700; color: var(--np-ink); margin-bottom: 4px; }
.deploy-detail-header p { font-family: var(--font-body); font-size: 0.8rem; color: var(--np-muted); }

.detail-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 0;
  margin-bottom: 20px; padding-bottom: 20px;
  border: 1px solid var(--np-rule-strong); border-bottom: 2px solid var(--np-rule-strong);
}
.detail-item {
  display: flex; flex-direction: column; gap: 4px;
  padding: 12px; background: var(--np-bg);
  border-right: 1px solid var(--np-rule); border-bottom: 1px solid var(--np-rule);
}
.detail-item:nth-child(2n) { border-right: none; }
.detail-item-label {
  font-family: var(--font-ui); font-size: 0.68rem; font-weight: 700;
  color: var(--np-dim); text-transform: uppercase; letter-spacing: 0.08em;
}
.detail-item-value { font-family: var(--font-mono); font-size: 0.84rem; font-weight: 600; color: var(--np-ink); }

.detail-section { margin-bottom: 20px; }
.detail-section h5 {
  font-family: var(--font-ui); font-size: 0.72rem; font-weight: 700;
  color: var(--np-dim); text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 12px;
}

.resource-tags-grid { display: flex; flex-wrap: wrap; gap: 6px; }
.env-var-row {
  display: flex; gap: 8px; margin-bottom: 6px; font-size: 0.78rem;
}
.env-key {
  font-family: var(--font-mono); color: var(--np-teal);
  background: var(--np-teal-bg); padding: 2px 8px; font-weight: 700;
}
.env-val { color: var(--np-muted); }

.history-timeline { display: flex; flex-direction: column; gap: 6px; }
.history-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 12px; background: var(--np-bg); border: 1px solid var(--np-rule);
  font-family: var(--font-mono); font-size: 0.78rem;
}
.history-item span { color: var(--np-muted); }

/* New Deploy Modal */
.new-deploy-modal { max-width: 540px; max-height: 80vh; overflow-y: auto; }
.new-deploy-form { display: flex; flex-direction: column; gap: 16px; }

.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.form-group { display: flex; flex-direction: column; gap: 6px; }
.form-group label {
  font-family: var(--font-ui); font-size: 0.78rem; font-weight: 700;
  color: var(--np-muted); text-transform: uppercase; letter-spacing: 0.06em;
}
.form-group input,
.form-group select,
.form-group textarea {
  padding: 10px 14px; border: 1px solid var(--np-rule);
  font-family: var(--font-ui); font-size: 0.85rem; color: var(--np-ink);
  background: var(--np-bg); outline: none; transition: all 0.15s;
}
.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus { border-color: var(--np-red); }
.form-group input::placeholder,
.form-group textarea::placeholder { color: var(--np-dim); }
.form-group textarea { resize: vertical; min-height: 80px; }

.modal-actions {
  display: flex; gap: 10px; justify-content: flex-end;
  padding-top: 16px; border-top: 2px solid var(--np-rule-strong);
}

.btn-cancel {
  padding: 10px 18px; border: 1px solid var(--np-rule);
  background: transparent; color: var(--np-muted);
  font-family: var(--font-ui); font-size: 0.82rem; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.04em;
  cursor: pointer; transition: all 0.15s;
}
.btn-cancel:hover { border-color: var(--np-ink); color: var(--np-ink); background: var(--np-elevated); }

.btn-deploy {
  display: inline-flex; align-items: center; gap: 6px;
  padding: 10px 18px; border: none; background: var(--np-red); color: #fff;
  font-family: var(--font-ui); font-size: 0.82rem; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.05em;
  cursor: pointer; transition: all 0.15s;
}
.btn-deploy:hover { background: var(--np-red-hover); }
.btn-deploy svg { width: 18px; height: 18px; }

.modal-overlay {
  position: fixed; inset: 0; background: rgba(0,0,0,0.7);
  backdrop-filter: blur(2px); display: flex; align-items: center;
  justify-content: center; z-index: 1000; padding: 20px;
}
.modal-content {
  background: var(--np-surface); border: 2px solid var(--np-rule-strong);
  width: 100%; max-height: 85vh; display: flex; flex-direction: column;
  box-shadow: 8px 8px 0 rgba(0,0,0,0.4);
}
.modal-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 18px 24px; border-bottom: 2px solid var(--np-rule-strong);
}
.modal-header h3 { font-family: var(--font-headline); font-size: 1.1rem; font-weight: 700; color: var(--np-ink); }
.modal-close {
  width: 32px; height: 32px; border: 1px solid var(--np-rule);
  background: var(--np-bg); color: var(--np-muted); cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: all 0.12s;
}
.modal-close:hover { border-color: var(--np-red); color: var(--np-red); }
.modal-close svg { width: 18px; height: 18px; }
.modal-body { padding: 24px; overflow-y: auto; }

@media (max-width: 768px) {
  .deploy-header { flex-direction: column; gap: 12px; }
  .env-tabs { overflow-x: auto; }
  .deploy-grid { grid-template-columns: 1fr; }
  .deploy-card { border-right: none; }
  .detail-grid { grid-template-columns: 1fr; }
  .detail-item { border-right: none; }
  .form-row { grid-template-columns: 1fr; }
}
"""

# ─── ServicesPage.css ────────────────────────────────────────────────────────
files["pages/ServicesPage.css"] = r"""/* Cloud Services — Newsprint Dark */

.svc-summary {
  display: grid; grid-template-columns: repeat(4, 1fr);
  margin-bottom: 24px; border: 1px solid var(--np-rule-strong);
}
.svc-summary-card {
  background: var(--np-surface); padding: 20px;
  display: flex; align-items: center; gap: 14px;
  border-right: 1px solid var(--np-rule); transition: background 0.15s;
}
.svc-summary-card:last-child { border-right: none; }
.svc-summary-card:hover { background: var(--np-elevated); }
.svc-summary-card > svg { width: 22px; height: 22px; color: var(--np-red); flex-shrink: 0; }
.svc-summary-card > div { display: flex; flex-direction: column; }
.summary-num {
  font-family: var(--font-mono); font-size: 1.5rem; font-weight: 700;
  color: var(--np-ink); letter-spacing: -0.02em;
}
.summary-sub { font-size: 0.8em; color: var(--np-muted); }
.summary-label {
  font-family: var(--font-ui); font-size: 0.72rem; font-weight: 700;
  color: var(--np-muted); text-transform: uppercase; letter-spacing: 0.06em;
}

.svc-filters {
  display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; align-items: center;
}
.search-bar {
  display: flex; align-items: center; gap: 10px; flex: 1; min-width: 240px;
  padding: 10px 14px; background: var(--np-surface);
  border: 1px solid var(--np-rule); transition: all 0.15s;
}
.search-bar:focus-within { border-color: var(--np-red); }
.search-bar svg { width: 18px; height: 18px; color: var(--np-dim); flex-shrink: 0; }
.search-bar input {
  border: none; outline: none; background: transparent;
  font-family: var(--font-ui); font-size: 0.85rem; color: var(--np-ink); width: 100%;
}
.search-bar input::placeholder { color: var(--np-dim); }

.type-tabs { display: flex; gap: 0; border: 1px solid var(--np-rule-strong); }
.type-tab {
  padding: 8px 14px; border: none; border-right: 1px solid var(--np-rule);
  background: var(--np-surface); color: var(--np-muted);
  font-family: var(--font-mono); font-size: 0.72rem; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.04em;
  cursor: pointer; transition: all 0.12s;
}
.type-tab:last-child { border-right: none; }
.type-tab:hover { background: var(--np-elevated); color: var(--np-ink); }
.type-tab.active { background: var(--np-red); color: #fff; font-weight: 700; }

.svc-table-wrap {
  background: var(--np-surface); border: 1px solid var(--np-rule-strong); overflow: hidden;
}
.svc-table { width: 100%; border-collapse: collapse; font-size: 0.84rem; }
.svc-table thead { background: var(--np-bg); }
.svc-table th {
  text-align: left; padding: 12px 16px; font-family: var(--font-ui);
  font-weight: 700; color: var(--np-muted); font-size: 0.7rem;
  text-transform: uppercase; letter-spacing: 0.08em; white-space: nowrap;
  border-bottom: 2px solid var(--np-ink);
}
.svc-table td {
  padding: 13px 16px; border-bottom: 1px solid var(--np-rule);
  color: var(--np-body); vertical-align: middle;
}
.svc-table tbody tr { transition: background 0.12s; cursor: pointer; }
.svc-table tbody tr:hover { background: var(--np-elevated); }

.svc-name-cell { display: flex; flex-direction: column; gap: 2px; }
.svc-name-cell strong { font-family: var(--font-body); color: var(--np-ink); font-size: 0.86rem; }
.svc-runtime { font-family: var(--font-mono); font-size: 0.68rem; color: var(--np-dim); }

.type-badge-sm {
  display: inline-block; padding: 3px 8px;
  font-family: var(--font-mono); font-size: 0.68rem;
  font-weight: 700; text-transform: uppercase; border: 1px solid;
}
.status-cell {
  display: inline-flex; align-items: center; gap: 5px;
  font-family: var(--font-mono); font-size: 0.75rem; font-weight: 700;
}
.status-cell svg { width: 14px; height: 14px; }

.cell-bar { display: flex; align-items: center; gap: 8px; }
.cell-bar-track { flex: 1; height: 4px; background: var(--np-rule); min-width: 40px; }
.cell-bar-fill { height: 100%; }
.cpu-fill { background: var(--np-teal); }
.mem-fill { background: var(--np-purple); }
.cell-bar > span { font-family: var(--font-mono); font-size: 0.72rem; color: var(--np-muted); min-width: 32px; }

.storage-cell { font-family: var(--font-mono); font-size: 0.75rem; color: var(--np-muted); }
.cost-cell { font-family: var(--font-mono); font-weight: 700; color: var(--np-ink); font-size: 0.82rem; }
.center { text-align: center; }

.row-action {
  width: 30px; height: 30px; border: 1px solid var(--np-rule);
  background: var(--np-bg); color: var(--np-muted); cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: all 0.12s;
}
.row-action:hover { border-color: var(--np-red); color: var(--np-red); }
.row-action svg { width: 16px; height: 16px; }

.svc-loading, .svc-empty {
  display: flex; flex-direction: column; align-items: center;
  justify-content: center; padding: 60px 20px; gap: 12px;
  color: var(--np-muted);
}
.svc-loading { flex-direction: row; gap: 8px; font-family: var(--font-body); font-style: italic; }
.svc-empty svg { font-size: 2.5rem; }
.svc-empty p { font-family: var(--font-body); font-size: 0.88rem; }
.spin { animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Service Detail Modal */
.service-detail-modal { max-width: 680px; }

.svc-modal-header {
  display: flex; justify-content: space-between; align-items: flex-start;
  padding: 20px 24px; border-bottom: 2px solid var(--np-rule-strong);
}
.svc-modal-title { display: flex; align-items: center; gap: 14px; }
.svc-type-icon {
  width: 42px; height: 42px; display: flex;
  align-items: center; justify-content: center; flex-shrink: 0;
  border: 1px solid var(--np-rule);
}
.svc-type-icon svg { width: 22px; height: 22px; }
.svc-modal-header h2 { font-family: var(--font-headline); font-size: 1.1rem; font-weight: 700; color: var(--np-ink); }
.svc-modal-sub {
  display: flex; align-items: center; gap: 10px; margin-top: 4px;
  font-family: var(--font-mono); font-size: 0.72rem;
}
.type-badge {
  padding: 2px 8px; font-family: var(--font-mono); font-size: 0.68rem;
  font-weight: 700; text-transform: uppercase; border: 1px solid;
}
.status-inline {
  display: flex; align-items: center; gap: 4px;
  font-family: var(--font-mono); font-size: 0.72rem; font-weight: 700;
}
.status-inline svg { width: 14px; height: 14px; }
.region-inline { display: flex; align-items: center; gap: 4px; color: var(--np-muted); }
.region-inline svg { width: 14px; height: 14px; }

.svc-modal-tabs {
  display: flex; gap: 0; border-bottom: 2px solid var(--np-rule-strong); padding: 0 24px;
}
.svc-tab {
  padding: 10px 16px; border: none; background: transparent;
  color: var(--np-muted); font-family: var(--font-ui); font-size: 0.82rem;
  font-weight: 600; cursor: pointer; transition: all 0.12s;
  border-bottom: 2px solid transparent; margin-bottom: -2px;
  text-transform: uppercase; letter-spacing: 0.04em;
}
.svc-tab:hover { color: var(--np-ink); }
.svc-tab.active { color: var(--np-red); border-bottom-color: var(--np-red); font-weight: 700; }

.svc-modal-body { padding: 24px; overflow-y: auto; max-height: 55vh; }

.svc-info-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 0;
  margin-bottom: 20px; border: 1px solid var(--np-rule-strong);
}
.svc-info-card {
  padding: 14px; background: var(--np-bg);
  border-right: 1px solid var(--np-rule); border-bottom: 1px solid var(--np-rule);
  display: flex; gap: 12px;
}
.svc-info-card:nth-child(2n) { border-right: none; }
.svc-info-card > svg { width: 20px; height: 20px; color: var(--np-dim); flex-shrink: 0; margin-top: 2px; }
.info-label {
  font-family: var(--font-ui); font-size: 0.68rem; font-weight: 700;
  color: var(--np-dim); text-transform: uppercase; letter-spacing: 0.06em;
}
.info-value { font-family: var(--font-mono); font-size: 0.85rem; font-weight: 600; color: var(--np-ink); }
.info-sub { font-family: var(--font-mono); font-size: 0.7rem; color: var(--np-dim); }

.mini-bar { height: 3px; background: var(--np-rule); margin: 4px 0; }
.mini-bar-fill { height: 100%; }

.svc-details-list { margin-bottom: 20px; }
.svc-detail-row {
  display: flex; justify-content: space-between; padding: 10px 0;
  border-bottom: 1px solid var(--np-rule); font-size: 0.84rem;
}
.svc-detail-row:last-child { border-bottom: none; }
.svc-detail-row > span:first-child { color: var(--np-muted); }
.svc-detail-row > span:last-child { font-family: var(--font-mono); color: var(--np-ink); }

.svc-endpoints { margin-bottom: 20px; }
.svc-endpoints h4 {
  font-family: var(--font-ui); font-size: 0.72rem; font-weight: 700;
  color: var(--np-dim); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 8px;
}
.endpoint-row {
  display: flex; align-items: center; gap: 8px; padding: 8px 0;
  border-bottom: 1px solid var(--np-rule); font-size: 0.82rem;
}
.endpoint-row svg { width: 16px; height: 16px; color: var(--np-dim); }
.endpoint-row .mono { font-family: var(--font-mono); color: var(--np-teal); font-size: 0.78rem; }

.svc-env-secrets { display: flex; gap: 12px; }
.env-secret-card {
  flex: 1; display: flex; align-items: center; gap: 10px;
  padding: 12px; background: var(--np-bg); border: 1px solid var(--np-rule);
  font-family: var(--font-mono); font-size: 0.78rem; color: var(--np-muted);
}
.env-secret-card svg { width: 18px; height: 18px; color: var(--np-dim); }

/* Scaling */
.scaling-overview {
  display: grid; grid-template-columns: repeat(4, 1fr);
  gap: 0; border: 1px solid var(--np-rule-strong); margin-bottom: 16px;
}
.scaling-stat {
  text-align: center; padding: 14px;
  border-right: 1px solid var(--np-rule); background: var(--np-bg);
}
.scaling-stat:last-child { border-right: none; }
.scaling-stat-num { display: block; font-family: var(--font-mono); font-size: 1.2rem; font-weight: 700; color: var(--np-ink); }
.scaling-stat-label { display: block; font-family: var(--font-ui); font-size: 0.68rem; font-weight: 600; color: var(--np-dim); text-transform: uppercase; letter-spacing: 0.04em; margin-top: 4px; }

.edit-panel {
  background: var(--np-bg); border: 1px solid var(--np-rule-strong);
  padding: 16px; margin-top: 16px;
}
.edit-panel h4 {
  display: flex; align-items: center; gap: 8px;
  font-family: var(--font-ui); font-size: 0.78rem; font-weight: 700;
  color: var(--np-muted); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 14px;
}
.edit-panel h4 svg { width: 18px; height: 18px; }
.edit-row { display: flex; gap: 12px; align-items: center; margin-bottom: 12px; }
.edit-row label {
  font-family: var(--font-ui); font-size: 0.75rem; font-weight: 700;
  color: var(--np-dim); text-transform: uppercase;
}
.edit-input {
  padding: 8px 12px; border: 1px solid var(--np-rule);
  font-family: var(--font-mono); font-size: 0.84rem;
  background: var(--np-surface); color: var(--np-ink); outline: none;
}
.edit-input:focus { border-color: var(--np-red); }
.edit-actions { display: flex; gap: 8px; margin-top: 12px; }

.edit-trigger {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 16px; border: 1px solid var(--np-rule);
  background: var(--np-surface); color: var(--np-muted);
  font-family: var(--font-ui); font-size: 0.82rem; font-weight: 600;
  cursor: pointer; transition: all 0.15s; text-transform: uppercase; letter-spacing: 0.04em;
}
.edit-trigger:hover { border-color: var(--np-red); color: var(--np-red); }
.edit-trigger svg { width: 18px; height: 18px; }

.toggle-label {
  display: flex; justify-content: space-between; align-items: center;
  font-family: var(--font-ui); font-size: 0.82rem; color: var(--np-muted); width: 100%;
}
.toggle-switch {
  position: relative; width: 38px; height: 20px; background: var(--np-rule-strong);
  cursor: pointer; border: none; padding: 0; transition: background 0.2s;
}
.toggle-switch.on { background: var(--np-red); }
.toggle-knob {
  position: absolute; width: 16px; height: 16px; top: 2px; left: 2px;
  background: var(--np-muted); transition: all 0.2s;
}
.toggle-switch.on .toggle-knob { left: 20px; background: #fff; }

/* Storage */
.storage-overview {
  display: flex; align-items: center; gap: 24px;
  padding: 16px; background: var(--np-bg); border: 1px solid var(--np-rule-strong); margin-bottom: 16px;
}
.storage-vis { position: relative; width: 120px; height: 120px; flex-shrink: 0; }
.storage-ring { width: 100%; height: 100%; }
.storage-ring circle:first-child { stroke: var(--np-rule); }
.storage-ring-text {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
}
.ring-pct { font-family: var(--font-mono); font-size: 1.15rem; font-weight: 700; color: var(--np-ink); }
.ring-label { font-family: var(--font-ui); font-size: 0.65rem; color: var(--np-dim); text-transform: uppercase; }
.storage-stats { display: flex; flex-direction: column; gap: 8px; }
.storage-stat-item { display: flex; justify-content: space-between; gap: 24px; font-size: 0.84rem; }
.storage-stat-item span { color: var(--np-muted); }
.storage-stat-item strong { font-family: var(--font-mono); color: var(--np-ink); }

.storage-bar-lg { margin: 8px 0; }
.bar-track-lg { height: 6px; background: var(--np-rule); }
.bar-fill-lg { height: 100%; background: var(--np-teal); }
.bar-pct { font-family: var(--font-mono); font-size: 0.72rem; color: var(--np-muted); margin-top: 4px; display: block; }

/* Config */
.config-section { display: flex; flex-direction: column; gap: 20px; }
.config-group h4 {
  font-family: var(--font-ui); font-size: 0.72rem; font-weight: 700;
  color: var(--np-dim); text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 10px;
}
.config-list {
  background: var(--np-bg); border: 1px solid var(--np-rule-strong); overflow: hidden;
}
.config-row {
  display: flex; justify-content: space-between; padding: 10px 14px;
  border-bottom: 1px solid var(--np-rule); font-size: 0.82rem;
}
.config-row:last-child { border-bottom: none; }
.config-row > span:first-child { color: var(--np-muted); font-weight: 600; }
.config-row > span:last-child { font-family: var(--font-mono); color: var(--np-ink); }

.btn-secondary {
  padding: 9px 16px; border: 1px solid var(--np-rule);
  background: var(--np-surface); color: var(--np-ink);
  font-family: var(--font-ui); font-size: 0.82rem; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.04em;
  cursor: pointer; transition: all 0.15s;
}
.btn-secondary:hover { border-color: var(--np-ink); background: var(--np-elevated); }

@media (max-width: 1024px) { .svc-summary { grid-template-columns: repeat(2, 1fr); } .svc-summary-card:nth-child(2n) { border-right: none; } }
@media (max-width: 768px) {
  .svc-summary { grid-template-columns: 1fr; }
  .svc-summary-card { border-right: none; border-bottom: 1px solid var(--np-rule); }
  .svc-summary-card:last-child { border-bottom: none; }
  .svc-filters { flex-direction: column; }
  .svc-info-grid { grid-template-columns: 1fr; }
  .svc-info-card { border-right: none; }
  .scaling-overview { grid-template-columns: repeat(2, 1fr); }
}
"""

# ─── BillingPage.css ─────────────────────────────────────────────────────────
files["pages/BillingPage.css"] = r"""/* Billing — Newsprint Dark */

.billing-loading {
  display: flex; align-items: center; justify-content: center; gap: 8px;
  padding: 80px 20px; color: var(--np-muted);
  font-family: var(--font-body); font-style: italic; font-size: 0.9rem;
}
.spin { animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }

/* Alerts */
.billing-alerts { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }
.billing-alert {
  display: flex; align-items: center; gap: 10px; padding: 12px 16px;
  border: 1px solid; font-family: var(--font-ui); font-size: 0.84rem;
}
.billing-alert svg { width: 18px; height: 18px; flex-shrink: 0; }
.billing-alert .alert-date { margin-left: auto; font-family: var(--font-mono); font-size: 0.72rem; color: var(--np-dim); }
.alert-critical { border-color: rgba(204,0,0,0.3); background: var(--np-red-muted); color: var(--np-red); }
.alert-warning  { border-color: rgba(200,155,60,0.3); background: var(--np-amber-bg); color: var(--np-amber); }
.alert-info     { border-color: rgba(91,141,184,0.3); background: var(--np-blue-bg); color: var(--np-blue); }

/* Top Cards */
.billing-top-cards {
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: 0; margin-bottom: 24px; border: 1px solid var(--np-rule-strong);
}
.billing-card {
  background: var(--np-surface); padding: 20px;
  border-right: 1px solid var(--np-rule);
}
.billing-card:last-child { border-right: none; }
.card-header-row {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;
}
.card-label {
  font-family: var(--font-ui); font-size: 0.72rem; font-weight: 700;
  color: var(--np-muted); text-transform: uppercase; letter-spacing: 0.08em;
}
.card-period { font-family: var(--font-mono); font-size: 0.68rem; color: var(--np-dim); }
.card-amount {
  font-family: var(--font-mono); font-size: 1.65rem; font-weight: 700;
  color: var(--np-ink); letter-spacing: -0.02em; margin-bottom: 8px;
}

.budget-bar-wrap { margin-top: 8px; }
.budget-bar { position: relative; height: 6px; background: var(--np-rule); }
.budget-fill { height: 100%; background: var(--np-teal); transition: width 0.4s ease; }
.budget-projected {
  position: absolute; top: -4px; width: 2px; height: 14px;
  background: var(--np-amber); transform: translateX(-1px);
}
.budget-labels {
  display: flex; justify-content: space-between; margin-top: 6px;
  font-family: var(--font-mono); font-size: 0.7rem; color: var(--np-dim);
}

.over-badge {
  display: inline-flex; align-items: center; gap: 4px;
  font-family: var(--font-mono); font-size: 0.68rem; font-weight: 700;
  color: var(--np-red); background: var(--np-red-muted); padding: 2px 8px;
  border: 1px solid rgba(204,0,0,0.3);
}
.over-badge svg { width: 14px; height: 14px; }
.projected-info { font-family: var(--font-mono); font-size: 0.72rem; color: var(--np-dim); }
.over-amount { display: block; color: var(--np-red); font-weight: 700; margin-top: 4px; }

.edit-budget-btn {
  width: 28px; height: 28px; border: 1px solid var(--np-rule);
  background: var(--np-bg); color: var(--np-muted); cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: all 0.12s;
}
.edit-budget-btn:hover { border-color: var(--np-red); color: var(--np-red); }
.edit-budget-btn svg { width: 16px; height: 16px; }

.budget-edit { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
.budget-input-wrap {
  display: flex; align-items: center; border: 1px solid var(--np-rule);
  background: var(--np-bg); padding: 0 10px;
}
.budget-prefix {
  font-family: var(--font-mono); font-size: 0.9rem; color: var(--np-dim); margin-right: 4px;
}
.budget-input {
  border: none; outline: none; background: transparent;
  font-family: var(--font-mono); font-size: 0.9rem; color: var(--np-ink);
  padding: 8px 4px; width: 100px;
}
.budget-cycle { font-family: var(--font-mono); font-size: 0.72rem; color: var(--np-dim); }

/* Main Grid */
.billing-main-grid {
  display: grid; grid-template-columns: 1.2fr 0.8fr;
  gap: 0; margin-bottom: 24px; border: 1px solid var(--np-rule-strong);
}
.billing-section {
  padding: 20px; background: var(--np-surface);
  border-right: 1px solid var(--np-rule);
}
.billing-section:last-child { border-right: none; }
.billing-section h2 {
  font-family: var(--font-headline); font-size: 1rem; font-weight: 700;
  color: var(--np-ink); margin-bottom: 16px;
  padding-bottom: 6px; border-bottom: 1px solid var(--np-rule);
}

.breakdown-content { display: flex; gap: 20px; align-items: flex-start; }
.breakdown-list { flex: 1; display: flex; flex-direction: column; gap: 8px; }
.breakdown-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 6px 0; border-bottom: 1px solid var(--np-rule); font-size: 0.82rem;
}
.breakdown-item:last-child { border-bottom: none; }
.breakdown-left { display: flex; align-items: center; gap: 8px; }
.breakdown-dot { width: 8px; height: 8px; flex-shrink: 0; }
.breakdown-icon { width: 18px; height: 18px; color: var(--np-dim); }
.breakdown-name { font-family: var(--font-body); color: var(--np-body); }
.breakdown-right { display: flex; align-items: center; gap: 10px; }
.breakdown-amount { font-family: var(--font-mono); font-weight: 700; color: var(--np-ink); }
.breakdown-trend {
  display: flex; align-items: center; gap: 3px;
  font-family: var(--font-mono); font-size: 0.72rem; font-weight: 600;
}
.breakdown-trend svg { width: 14px; height: 14px; }
.trend-up { color: var(--np-red); }
.trend-down { color: var(--np-green); }
.trend-flat { color: var(--np-dim); }

/* Bottom Grid */
.billing-bottom-grid {
  display: grid; grid-template-columns: 1fr 1fr;
  gap: 0; border: 1px solid var(--np-rule-strong);
}

/* Payment */
.payment-card {
  display: flex; justify-content: space-between; align-items: center;
  padding: 16px; background: var(--np-bg); border: 1px solid var(--np-rule);
}
.card-visual { display: flex; align-items: center; gap: 14px; }
.card-icon { width: 32px; height: 32px; color: var(--np-muted); }
.card-brand { display: block; font-family: var(--font-body); font-weight: 600; color: var(--np-ink); font-size: 0.88rem; }
.card-number { display: block; font-family: var(--font-mono); font-size: 0.78rem; color: var(--np-dim); margin-top: 2px; letter-spacing: 0.06em; }
.card-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; }
.card-meta > span { font-family: var(--font-mono); font-size: 0.72rem; color: var(--np-dim); }
.btn-secondary-sm {
  padding: 6px 14px; border: 1px solid var(--np-rule);
  background: var(--np-surface); color: var(--np-ink);
  font-family: var(--font-ui); font-size: 0.75rem; font-weight: 600;
  text-transform: uppercase; letter-spacing: 0.04em;
  cursor: pointer; transition: all 0.15s;
}
.btn-secondary-sm:hover { border-color: var(--np-ink); }

/* Invoices */
.invoices-list { display: flex; flex-direction: column; }
.invoice-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 12px 0; border-bottom: 1px solid var(--np-rule); font-size: 0.82rem;
}
.invoice-row:last-child { border-bottom: none; }
.invoice-left { display: flex; flex-direction: column; gap: 2px; }
.invoice-id { font-family: var(--font-mono); font-weight: 600; color: var(--np-ink); }
.invoice-date { font-family: var(--font-mono); font-size: 0.7rem; color: var(--np-dim); }
.invoice-right { display: flex; align-items: center; gap: 12px; }
.invoice-amount { font-family: var(--font-mono); font-weight: 700; color: var(--np-ink); }
.invoice-status {
  display: inline-flex; align-items: center; gap: 4px;
  font-family: var(--font-mono); font-size: 0.7rem; font-weight: 700;
  text-transform: uppercase; padding: 2px 8px; border: 1px solid;
}
.invoice-status svg { width: 14px; height: 14px; }
.is-paid { background: var(--np-green-bg); color: var(--np-green); border-color: rgba(74,158,111,0.3); }
.is-pending { background: var(--np-amber-bg); color: var(--np-amber); border-color: rgba(200,155,60,0.3); }
.invoice-download {
  width: 28px; height: 28px; border: 1px solid var(--np-rule);
  background: var(--np-bg); color: var(--np-muted); cursor: pointer;
  display: flex; align-items: center; justify-content: center; transition: all 0.12s;
}
.invoice-download:hover { border-color: var(--np-red); color: var(--np-red); }
.invoice-download svg { width: 16px; height: 16px; }

/* Bar Chart */
.billing-bar-chart {
  height: 200px; display: flex; align-items: flex-end; gap: 6px; padding: 0 8px;
}
.bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.bar-container { width: 100%; height: 180px; display: flex; align-items: flex-end; }
.bar-rect {
  width: 100%; background: var(--np-rule-strong);
  transition: height 0.4s ease; min-height: 4px; position: relative; cursor: pointer;
}
.bar-rect:hover { filter: brightness(1.3); }
.bar-current { background: var(--np-red); }
.bar-label { font-family: var(--font-mono); font-size: 0.65rem; color: var(--np-dim); }
.bar-tooltip {
  display: none; position: absolute; bottom: calc(100% + 6px); left: 50%;
  transform: translateX(-50%); background: var(--np-elevated);
  color: var(--np-ink); padding: 4px 10px;
  font-family: var(--font-mono); font-size: 0.72rem; font-weight: 700;
  white-space: nowrap; border: 1px solid var(--np-rule-strong);
  box-shadow: 3px 3px 0 rgba(0,0,0,0.3);
}
.bar-rect:hover .bar-tooltip { display: block; }

/* Donut Chart */
.donut-wrap { position: relative; width: 120px; height: 120px; flex-shrink: 0; }
.donut-svg { width: 100%; height: 100%; }
.donut-center {
  position: absolute; inset: 0; display: flex; flex-direction: column;
  align-items: center; justify-content: center;
}
.donut-total { font-family: var(--font-mono); font-size: 1.1rem; font-weight: 700; color: var(--np-ink); }
.donut-label { font-family: var(--font-ui); font-size: 0.65rem; color: var(--np-dim); text-transform: uppercase; }

@media (max-width: 1200px) { .billing-top-cards { grid-template-columns: 1fr; } .billing-card { border-right: none; border-bottom: 1px solid var(--np-rule); } .billing-card:last-child { border-bottom: none; } }
@media (max-width: 768px) {
  .billing-main-grid { grid-template-columns: 1fr; }
  .billing-bottom-grid { grid-template-columns: 1fr; }
  .billing-section { border-right: none; border-bottom: 1px solid var(--np-rule); }
  .billing-section:last-child { border-bottom: none; }
  .breakdown-content { flex-direction: column; }
}
"""

# Write all files
for path, content in files.items():
    full = os.path.join(BASE, path)
    os.makedirs(os.path.dirname(full), exist_ok=True)
    with open(full, 'w') as f:
        f.write(content.strip() + '\n')
    print(f"✓ {path}")

print(f"\nDone — wrote {len(files)} files.")

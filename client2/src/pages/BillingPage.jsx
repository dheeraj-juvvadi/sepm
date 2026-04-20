import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchBillingData } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import { HiOutlineExclamationTriangle } from 'react-icons/hi2';
import './BillingPage.css';

export default function BillingPage() {
  const { tenant } = useAuth();
  const [billing, setBilling] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchBillingData().then(b => { setBilling(b); setLoading(false); }).catch(() => setLoading(false)); }, []);

  if (loading) return <div className="billing-layout"><Sidebar /><main className="billing-main"><div className="bill-empty">Loading…</div></main></div>;
  if (!billing) return <div className="billing-layout"><Sidebar /><main className="billing-main"><div className="bill-empty">No billing data</div></main></div>;

  const budgetPct = billing.totalBudget ? Math.round((billing.currentSpend / billing.totalBudget) * 100) : 0;
  const overBudget = billing.projected > billing.totalBudget;

  return (
    <div className="billing-layout">
      <Sidebar />
      <main className="billing-main">
        <header className="billing-header">
          <div>
            <h1>Billing</h1>
            <p>{tenant?.name} — Cost Management</p>
          </div>
        </header>

        <div className="bill-stats-row">
          <div className="bill-stat"><span className="bill-stat-num">${billing.currentSpend?.toFixed(0)}</span><span className="bill-stat-label">Current Spend</span></div>
          <div className="bill-stat"><span className="bill-stat-num">${billing.totalBudget?.toLocaleString()}</span><span className="bill-stat-label">Budget</span></div>
          <div className="bill-stat"><span className="bill-stat-num">${billing.projected?.toFixed(0)}</span><span className="bill-stat-label">Projected</span></div>
          <div className="bill-stat"><span className="bill-stat-num" style={{ color: overBudget ? 'var(--swiss-red)' : 'var(--swiss-green)' }}>{budgetPct}%</span><span className="bill-stat-label">Usage</span></div>
        </div>

        <div className="bill-grid">
          <div className="bill-panel">
            <h3 className="bill-panel-title">Budget Overview</h3>
            <div className="bill-budget-track">
              <div className="bill-budget-fill" style={{
                width: `${Math.min(budgetPct, 100)}%`,
                background: budgetPct > 90 ? 'var(--swiss-red)' : budgetPct > 70 ? 'var(--swiss-amber)' : 'var(--swiss-green)',
              }} />
            </div>
            <div className="bill-budget-meta">
              <span>${billing.currentSpend?.toFixed(2)} spent</span>
              <span>${billing.totalBudget?.toLocaleString()} budget</span>
            </div>
            {overBudget && (
              <div className="bill-budget-warn">
                <HiOutlineExclamationTriangle />
                Projected to exceed budget by ${(billing.projected - billing.totalBudget).toFixed(0)}
              </div>
            )}
          </div>

          <div className="bill-panel">
            <h3 className="bill-panel-title">Cost Breakdown</h3>
            <div className="bill-cost-list">
              {(billing.breakdown || []).map((item, i) => (
                <div key={i} className="bill-cost-item">
                  <span className="bill-cost-name">{item.category}</span>
                  <span className="bill-cost-amount">${item.amount?.toFixed(2)}</span>
                </div>
              ))}
              {(!billing.breakdown || billing.breakdown.length === 0) && (
                <div style={{ color: 'var(--swiss-muted)', fontSize: '0.8rem', padding: '12px 0', textTransform: 'uppercase', letterSpacing: '0.06em' }}>No breakdown available</div>
              )}
            </div>
          </div>
        </div>

        <h3 className="bill-section-header">Invoices</h3>
        {billing.invoices && billing.invoices.length > 0 ? (
          <div className="bill-invoices-wrap">
            <table className="bill-invoices">
              <thead>
                <tr><th>Invoice</th><th>Date</th><th>Amount</th><th>Status</th></tr>
              </thead>
              <tbody>
                {billing.invoices.map((inv, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 700 }}>{inv.id || `INV-${String(i + 1).padStart(4, '0')}`}</td>
                    <td>{new Date(inv.date).toLocaleDateString()}</td>
                    <td style={{ fontWeight: 900 }}>${inv.amount?.toFixed(2)}</td>
                    <td><span className={`bill-inv-status ${inv.status}`}>{inv.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bill-empty">No invoices available</div>
        )}
      </main>
    </div>
  );
}

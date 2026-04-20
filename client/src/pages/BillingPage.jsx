import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchBillingData, updateBudgetAlert, downloadInvoice } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import toast from 'react-hot-toast';
import {
  HiOutlineCurrencyDollar,
  HiOutlineArrowPath,
  HiOutlineArrowTrendingUp,
  HiOutlineArrowTrendingDown,
  HiOutlineCreditCard,
  HiOutlineDocumentArrowDown,
  HiOutlineExclamationTriangle,
  HiOutlineInformationCircle,
  HiOutlineBellAlert,
  HiOutlineXMark,
  HiOutlineCheckCircle,
  HiOutlinePencilSquare,
  HiOutlineCpuChip,
  HiOutlineCircleStack,
  HiOutlineSignal,
  HiOutlineCloud,
  HiOutlineSquares2X2,
} from 'react-icons/hi2';
import './BillingPage.css';

const CATEGORY_ICONS = {
  cpu: HiOutlineCpuChip,
  database: HiOutlineCircleStack,
  cache: HiOutlineSquares2X2,
  storage: HiOutlineCloud,
  network: HiOutlineSignal,
  other: HiOutlineSquares2X2,
};

function BarChart({ data, maxAmount }) {
  const max = maxAmount || Math.max(...data.map(d => d.amount), 1);
  return (
    <div className="billing-bar-chart">
      {data.map((item, i) => (
        <div key={i} className="bar-col">
          <div className="bar-container">
            <div
              className={`bar-rect ${i === data.length - 1 ? 'bar-current' : ''}`}
              style={{ height: `${(item.amount / max) * 100}%` }}
            >
              <span className="bar-tooltip">${item.amount.toFixed(0)}</span>
            </div>
          </div>
          <span className="bar-label">{item.month.split(' ')[0]}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ breakdown, total }) {
  let cumulative = 0;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 120 120" className="donut-svg">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#2E2D28" strokeWidth="14" />
        {breakdown.map((item, i) => {
          const offset = cumulative;
          cumulative += item.percentage;
          const colors = ['#5EADA4', '#9B7DB8', '#CC0000', '#C89B3C', '#5B8DB8', '#8A8783'];
          return (
            <circle
              key={i}
              cx="60" cy="60" r={radius}
              fill="none"
              stroke={colors[i % colors.length]}
              strokeWidth="14"
              strokeDasharray={`${(item.percentage / 100) * circumference} ${circumference}`}
              strokeDashoffset={`${-(offset / 100) * circumference}`}
              transform="rotate(-90 60 60)"
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div className="donut-center">
        <span className="donut-total">${total.toFixed(0)}</span>
        <span className="donut-label">This month</span>
      </div>
    </div>
  );
}

export default function BillingPage() {
  const { tenant } = useAuth();
  const [billing, setBilling] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editBudget, setEditBudget] = useState(false);
  const [budgetValue, setBudgetValue] = useState('');

  const loadBilling = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchBillingData();
      setBilling(data);
      setBudgetValue(data.totalBudget.toString());
    } catch {
      toast.error('Failed to load billing data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadBilling(); }, [loadBilling]);

  const handleBudgetSave = async () => {
    try {
      await updateBudgetAlert(Number(budgetValue));
      toast.success('Budget alert updated');
      setEditBudget(false);
    } catch {
      toast.error('Failed to update budget');
    }
  };

  const handleDownloadInvoice = async (invoiceId) => {
    try {
      const res = await downloadInvoice(invoiceId);
      toast.success(res.message);
    } catch {
      toast.error('Download failed');
    }
  };

  if (loading || !billing) {
    return (
      <div className="dashboard-layout">
        <Sidebar />
        <main className="dashboard-main">
          <div className="billing-loading"><HiOutlineArrowPath className="spin" /> Loading billing data...</div>
        </main>
      </div>
    );
  }

  const budgetPct = (billing.currentSpend / billing.totalBudget) * 100;
  const projectedPct = (billing.projectedSpend / billing.totalBudget) * 100;
  const isOverBudget = billing.projectedSpend > billing.totalBudget;

  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h1>Cost & Billing</h1>
            <p>Usage and billing for <strong>{tenant?.name}</strong> · {billing.plan} plan</p>
          </div>
          <div className="header-actions">
            <button className="btn-icon" onClick={loadBilling} title="Refresh">
              <HiOutlineArrowPath />
            </button>
          </div>
        </header>

        {/* Alerts */}
        {billing.alerts.length > 0 && (
          <div className="billing-alerts">
            {billing.alerts.map(alert => (
              <div key={alert.id} className={`billing-alert alert-${alert.type}`}>
                {alert.type === 'critical' ? <HiOutlineExclamationTriangle /> :
                 alert.type === 'warning' ? <HiOutlineBellAlert /> :
                 <HiOutlineInformationCircle />}
                <span>{alert.message}</span>
                <span className="alert-date">{alert.date}</span>
              </div>
            ))}
          </div>
        )}

        {/* Top Cards */}
        <div className="billing-top-cards">
          <div className="billing-card card-spend">
            <div className="card-header-row">
              <span className="card-label">Current Spend</span>
              <span className="card-period">{billing.currentPeriod.start} → {billing.currentPeriod.end}</span>
            </div>
            <div className="card-amount">${billing.currentSpend.toFixed(2)}</div>
            <div className="budget-bar-wrap">
              <div className="budget-bar">
                <div className="budget-fill" style={{ width: `${Math.min(budgetPct, 100)}%` }}></div>
                <div className="budget-projected" style={{ left: `${Math.min(projectedPct, 100)}%` }}></div>
              </div>
              <div className="budget-labels">
                <span>{budgetPct.toFixed(0)}% of budget</span>
                <span>Budget: ${billing.totalBudget.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="billing-card card-projected">
            <div className="card-header-row">
              <span className="card-label">Projected Spend</span>
              {isOverBudget && <span className="over-badge"><HiOutlineExclamationTriangle /> Over budget</span>}
            </div>
            <div className={`card-amount ${isOverBudget ? 'text-red' : ''}`}>${billing.projectedSpend.toFixed(2)}</div>
            <div className="projected-info">
              <span>Based on current usage patterns</span>
              {isOverBudget && <span className="over-amount">+${(billing.projectedSpend - billing.totalBudget).toFixed(2)} over budget</span>}
            </div>
          </div>

          <div className="billing-card card-budget">
            <div className="card-header-row">
              <span className="card-label">Budget Alert</span>
              <button className="edit-budget-btn" onClick={() => setEditBudget(!editBudget)}>
                {editBudget ? <HiOutlineXMark /> : <HiOutlinePencilSquare />}
              </button>
            </div>
            {editBudget ? (
              <div className="budget-edit">
                <div className="budget-input-wrap">
                  <span className="budget-prefix">$</span>
                  <input type="number" value={budgetValue} onChange={e => setBudgetValue(e.target.value)} className="budget-input" />
                </div>
                <button className="btn-primary-sm" onClick={handleBudgetSave}>Save</button>
              </div>
            ) : (
              <>
                <div className="card-amount">${billing.totalBudget.toLocaleString()}</div>
                <span className="budget-cycle">{billing.billingCycle} · {billing.plan} plan</span>
              </>
            )}
          </div>
        </div>

        {/* Cost Breakdown + History */}
        <div className="billing-main-grid">
          {/* Breakdown */}
          <div className="billing-section">
            <h2>Cost Breakdown</h2>
            <div className="breakdown-content">
              <DonutChart breakdown={billing.breakdown} total={billing.currentSpend} />
              <div className="breakdown-list">
                {billing.breakdown.map((item, i) => {
                  const colors = ['#5EADA4', '#9B7DB8', '#CC0000', '#C89B3C', '#5B8DB8', '#8A8783'];
                  const Icon = CATEGORY_ICONS[item.icon] || HiOutlineSquares2X2;
                  return (
                    <div key={i} className="breakdown-item">
                      <div className="breakdown-left">
                        <span className="breakdown-dot" style={{ background: colors[i % colors.length] }}></span>
                        <Icon className="breakdown-icon" />
                        <span className="breakdown-name">{item.category}</span>
                      </div>
                      <div className="breakdown-right">
                        <span className="breakdown-amount">${item.amount.toFixed(2)}</span>
                        <span className={`breakdown-trend ${item.trend > 0 ? 'trend-up' : item.trend < 0 ? 'trend-down' : 'trend-flat'}`}>
                          {item.trend > 0 ? <HiOutlineArrowTrendingUp /> : item.trend < 0 ? <HiOutlineArrowTrendingDown /> : null}
                          {item.trend !== 0 ? `${Math.abs(item.trend)}%` : '—'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Monthly History */}
          <div className="billing-section">
            <h2>Monthly Spend</h2>
            <BarChart data={billing.monthlyHistory} />
          </div>
        </div>

        {/* Payment Method + Invoices */}
        <div className="billing-bottom-grid">
          {/* Payment Method */}
          <div className="billing-section">
            <h2>Payment Method</h2>
            <div className="payment-card">
              <div className="card-visual">
                <HiOutlineCreditCard className="card-icon" />
                <div>
                  <span className="card-brand">{billing.paymentMethod.brand}</span>
                  <span className="card-number">•••• •••• •••• {billing.paymentMethod.last4}</span>
                </div>
              </div>
              <div className="card-meta">
                <span>Expires {billing.paymentMethod.expiry}</span>
                <button className="btn-secondary-sm" onClick={() => toast('Payment settings coming soon', { icon: '💳' })}>Update</button>
              </div>
            </div>
          </div>

          {/* Invoices */}
          <div className="billing-section">
            <h2>Recent Invoices</h2>
            <div className="invoices-list">
              {billing.invoices.map(inv => (
                <div key={inv.id} className="invoice-row">
                  <div className="invoice-left">
                    <span className="invoice-id">{inv.id}</span>
                    <span className="invoice-date">{inv.date}</span>
                  </div>
                  <div className="invoice-right">
                    <span className="invoice-amount">${inv.amount.toFixed(2)}</span>
                    <span className={`invoice-status is-${inv.status}`}>
                      <HiOutlineCheckCircle /> {inv.status}
                    </span>
                    <button className="invoice-download" onClick={() => handleDownloadInvoice(inv.id)} title="Download">
                      <HiOutlineDocumentArrowDown />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

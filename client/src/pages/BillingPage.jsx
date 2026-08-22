import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { fetchBillingData, updateBudgetAlert, downloadInvoice } from '../data/mockData';
import Sidebar from '../components/Sidebar';
import Modal from '../components/Modal';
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
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const arcs = breakdown.reduce((rows, item, i) => {
    const previous = rows.at(-1);
    const offset = previous ? previous.offset + previous.item.percentage : 0;
    rows.push({ item, i, offset });
    return rows;
  }, []);

  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 120 120" className="donut-svg">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#2E2D28" strokeWidth="14" />
        {arcs.map(({ item, i, offset }) => {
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
  const [savingBudget, setSavingBudget] = useState(false);
  const [budgetError, setBudgetError] = useState('');
  const [showPaymentModal, setShowPaymentModal] = useState(false);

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

  const handleBudgetSave = async event => {
    event.preventDefault();
    const amount = Number(budgetValue);
    if (!Number.isFinite(amount) || amount < 100 || amount > 1000000) {
      setBudgetError('Enter a budget between $100 and $1,000,000.');
      return;
    }
    setBudgetError('');
    setSavingBudget(true);
    try {
      await updateBudgetAlert(amount);
      toast.success('Budget alert updated');
      setEditBudget(false);
    } catch {
      toast.error('Failed to update budget');
    } finally {
      setSavingBudget(false);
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
              <button className="edit-budget-btn" type="button" aria-label={editBudget ? 'Cancel budget edit' : 'Edit budget alert'} onClick={() => { setBudgetError(''); setEditBudget(!editBudget); }}>
                {editBudget ? <HiOutlineXMark /> : <HiOutlinePencilSquare />}
              </button>
            </div>
            {editBudget ? (
              <form className="budget-edit" onSubmit={handleBudgetSave}>
                {budgetError && <p className="form-error" role="alert">{budgetError}</p>}
                <div className="budget-input-wrap">
                  <label htmlFor="monthly-budget" className="sr-only">Monthly budget</label>
                  <span className="budget-prefix">$</span>
                  <input id="monthly-budget" type="text" inputMode="numeric" value={budgetValue} onChange={e => setBudgetValue(e.target.value)} className="budget-input" disabled={savingBudget} />
                </div>
                <div className="budget-actions">
                  <button type="button" className="btn-secondary" onClick={() => setEditBudget(false)} disabled={savingBudget}>Cancel</button>
                  <button type="submit" className="btn-primary-sm" disabled={savingBudget}>{savingBudget ? 'Saving...' : 'Save'}</button>
                </div>
              </form>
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
                <button className="btn-secondary-sm" onClick={() => setShowPaymentModal(true)}>Update</button>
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

      {showPaymentModal && <PaymentModal payment={billing.paymentMethod} onClose={() => setShowPaymentModal(false)} />}
    </div>
  );
}

function PaymentModal({ payment, onClose }) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState(payment.expiry);
  const [cvc, setCvc] = useState('');
  const [error, setError] = useState('');

  const submit = event => {
    event.preventDefault();
    const digits = cardNumber.replace(/\D/g, '');
    if (digits.length < 13 || digits.length > 19) {
      setError('Enter a card number with 13 to 19 digits.');
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
      setError('Use MM/YY as the expiry format.');
      return;
    }
    if (!/^\d{3,4}$/.test(cvc)) {
      setError('Enter the 3 or 4 digit security code.');
      return;
    }
    setError('');
    toast.success('Payment method saved in demo mode');
    onClose();
  };

  return (
    <Modal title="Update Payment Method" onClose={onClose}>
      <form className="modal-body" onSubmit={submit}>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-group">
          <label htmlFor="card-number">Card number</label>
          <input id="card-number" inputMode="numeric" autoComplete="cc-number" value={cardNumber} onChange={event => setCardNumber(event.target.value)} placeholder="4242 4242 4242 4242" required />
        </div>
        <div className="form-group">
          <label htmlFor="card-expiry">Expiry</label>
          <input id="card-expiry" inputMode="numeric" autoComplete="cc-exp" value={expiry} onChange={event => setExpiry(event.target.value)} placeholder="MM/YY" required />
        </div>
        <div className="form-group">
          <label htmlFor="card-cvc">Security code</label>
          <input id="card-cvc" inputMode="numeric" autoComplete="cc-csc" value={cvc} onChange={event => setCvc(event.target.value)} placeholder="123" required />
        </div>
        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn-primary-sm">Save Card</button>
        </div>
      </form>
    </Modal>
  );
}

import React, { useState, useEffect } from 'react';
import { getApiUrl } from '../config';
import './FinancialDashboard.css';

const CATEGORIES = {
  income: ['salary', 'freelance', 'investment', 'other'],
  expense: ['food', 'transport', 'housing', 'entertainment', 'education', 'health', 'shopping', 'other'],
};

const GOAL_COLORS = ['#4a6cf7', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const fmt = (n) => `$${Number(n).toFixed(2)}`;

const FinancialDashboard = ({ token }) => {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [txForm, setTxForm] = useState({ type: 'expense', amount: '', category: 'food', description: '', date: new Date().toISOString().slice(0, 10) });
  const [goalForm, setGoalForm] = useState({ name: '', target_amount: '', current_amount: '0', deadline: '', color: '#4a6cf7' });
  const [showTxForm, setShowTxForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [message, setMessage] = useState('');

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };

  useEffect(() => {
    fetchAll();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [sumRes, txRes, goalRes] = await Promise.all([
        fetch(getApiUrl('/finance/transactions/summary/'), { headers }),
        fetch(getApiUrl('/finance/transactions/'), { headers }),
        fetch(getApiUrl('/finance/goals/'), { headers }),
      ]);
      setSummary(await sumRes.json());
      setTransactions(await txRes.json());
      setGoals(await goalRes.json());
    } catch {
      setMessage('Failed to load financial data');
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(getApiUrl('/finance/transactions/'), {
        method: 'POST',
        headers,
        body: JSON.stringify({ ...txForm, amount: parseFloat(txForm.amount) }),
      });
      if (res.ok) {
        setTxForm({ type: 'expense', amount: '', category: 'food', description: '', date: new Date().toISOString().slice(0, 10) });
        setShowTxForm(false);
        fetchAll();
      } else {
        const data = await res.json();
        setMessage(Object.values(data).flat().join(' '));
      }
    } catch {
      setMessage('Failed to add transaction');
    }
  };

  const addGoal = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(getApiUrl('/finance/goals/'), {
        method: 'POST',
        headers,
        body: JSON.stringify({ ...goalForm, target_amount: parseFloat(goalForm.target_amount), current_amount: parseFloat(goalForm.current_amount) }),
      });
      if (res.ok) {
        setGoalForm({ name: '', target_amount: '', current_amount: '0', deadline: '', color: '#4a6cf7' });
        setShowGoalForm(false);
        fetchAll();
      } else {
        const data = await res.json();
        setMessage(Object.values(data).flat().join(' '));
      }
    } catch {
      setMessage('Failed to add goal');
    }
  };

  const deleteTransaction = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    await fetch(getApiUrl(`/finance/transactions/${id}/`), { method: 'DELETE', headers });
    fetchAll();
  };

  const deleteGoal = async (id) => {
    if (!window.confirm('Delete this goal?')) return;
    await fetch(getApiUrl(`/finance/goals/${id}/`), { method: 'DELETE', headers });
    fetchAll();
  };

  if (loading) return <div className="fin-loading">Loading financial data...</div>;

  return (
    <div className="fin-dashboard">
      <div className="fin-header">
        <div>
          <h1>Financial Dashboard</h1>
          <p>Track income, expenses, and your financial goals.</p>
        </div>
      </div>

      {message && <div className="fin-message">{message}</div>}

      {summary && (
        <div className="fin-summary-row">
          <div className="fin-summary-card income">
            <div className="fin-summary-label">Total Income</div>
            <div className="fin-summary-value">{fmt(summary.total_income)}</div>
            <div className="fin-summary-sub">This month: {fmt(summary.month_income)}</div>
          </div>
          <div className="fin-summary-card expense">
            <div className="fin-summary-label">Total Expenses</div>
            <div className="fin-summary-value">{fmt(summary.total_expense)}</div>
            <div className="fin-summary-sub">This month: {fmt(summary.month_expense)}</div>
          </div>
          <div className={`fin-summary-card balance ${summary.net_balance >= 0 ? 'positive' : 'negative'}`}>
            <div className="fin-summary-label">Net Balance</div>
            <div className="fin-summary-value">{fmt(summary.net_balance)}</div>
            <div className="fin-summary-sub">Month: {fmt(summary.month_net)}</div>
          </div>
        </div>
      )}

      <div className="fin-tabs">
        {['overview', 'transactions', 'goals'].map(tab => (
          <button
            key={tab}
            className={activeTab === tab ? 'active' : ''}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="fin-overview">
          <div className="fin-section">
            <div className="fin-section-header">
              <h3>Recent Transactions</h3>
              <button className="btn-primary" onClick={() => { setShowTxForm(true); setActiveTab('transactions'); }}>+ Add</button>
            </div>
            {transactions.slice(0, 5).map(tx => (
              <div key={tx.id} className={`fin-tx-row ${tx.type}`}>
                <span className="fin-tx-cat">{tx.category}</span>
                <span className="fin-tx-desc">{tx.description || '—'}</span>
                <span className="fin-tx-date">{tx.date}</span>
                <span className="fin-tx-amount">{tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}</span>
              </div>
            ))}
            {transactions.length === 0 && <p className="fin-empty-text">No transactions yet.</p>}
          </div>
          <div className="fin-section">
            <div className="fin-section-header">
              <h3>Financial Goals</h3>
              <button className="btn-primary" onClick={() => { setShowGoalForm(true); setActiveTab('goals'); }}>+ Add</button>
            </div>
            {goals.slice(0, 3).map(g => (
              <div key={g.id} className="fin-goal-row">
                <div className="fin-goal-info">
                  <span className="fin-goal-name">{g.name}</span>
                  <span className="fin-goal-amounts">{fmt(g.current_amount)} / {fmt(g.target_amount)}</span>
                </div>
                <div className="fin-goal-bar-wrap">
                  <div className="fin-goal-bar">
                    <div className="fin-goal-fill" style={{ width: `${g.progress_percent}%`, background: g.color }} />
                  </div>
                  <span className="fin-goal-pct">{g.progress_percent}%</span>
                </div>
              </div>
            ))}
            {goals.length === 0 && <p className="fin-empty-text">No goals set yet.</p>}
          </div>
        </div>
      )}

      {activeTab === 'transactions' && (
        <div className="fin-section">
          <div className="fin-section-header">
            <h3>All Transactions</h3>
            <button className="btn-primary" onClick={() => setShowTxForm(!showTxForm)}>
              {showTxForm ? 'Cancel' : '+ Add Transaction'}
            </button>
          </div>

          {showTxForm && (
            <form className="fin-form" onSubmit={addTransaction}>
              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select value={txForm.type} onChange={e => setTxForm({ ...txForm, type: e.target.value, category: e.target.value === 'income' ? 'salary' : 'food' })}>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Amount ($)</label>
                  <input type="number" step="0.01" min="0" value={txForm.amount} onChange={e => setTxForm({ ...txForm, amount: e.target.value })} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select value={txForm.category} onChange={e => setTxForm({ ...txForm, category: e.target.value })}>
                    {CATEGORIES[txForm.type].map(c => (
                      <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Date</label>
                  <input type="date" value={txForm.date} onChange={e => setTxForm({ ...txForm, date: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <input type="text" value={txForm.description} onChange={e => setTxForm({ ...txForm, description: e.target.value })} placeholder="Optional" />
              </div>
              <button type="submit" className="btn-primary">Add Transaction</button>
            </form>
          )}

          <div className="fin-tx-list">
            {transactions.map(tx => (
              <div key={tx.id} className={`fin-tx-row ${tx.type}`}>
                <span className="fin-tx-cat">{tx.category}</span>
                <span className="fin-tx-desc">{tx.description || '—'}</span>
                <span className="fin-tx-date">{tx.date}</span>
                <span className="fin-tx-amount">{tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}</span>
                <button className="fin-delete" onClick={() => deleteTransaction(tx.id)}>×</button>
              </div>
            ))}
            {transactions.length === 0 && <p className="fin-empty-text">No transactions yet. Add your first one!</p>}
          </div>
        </div>
      )}

      {activeTab === 'goals' && (
        <div className="fin-section">
          <div className="fin-section-header">
            <h3>Financial Goals</h3>
            <button className="btn-primary" onClick={() => setShowGoalForm(!showGoalForm)}>
              {showGoalForm ? 'Cancel' : '+ New Goal'}
            </button>
          </div>

          {showGoalForm && (
            <form className="fin-form" onSubmit={addGoal}>
              <div className="form-row">
                <div className="form-group">
                  <label>Goal Name</label>
                  <input type="text" value={goalForm.name} onChange={e => setGoalForm({ ...goalForm, name: e.target.value })} placeholder="e.g. Emergency Fund" required />
                </div>
                <div className="form-group">
                  <label>Target ($)</label>
                  <input type="number" step="0.01" min="0" value={goalForm.target_amount} onChange={e => setGoalForm({ ...goalForm, target_amount: e.target.value })} required />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Current Amount ($)</label>
                  <input type="number" step="0.01" min="0" value={goalForm.current_amount} onChange={e => setGoalForm({ ...goalForm, current_amount: e.target.value })} />
                </div>
                <div className="form-group">
                  <label>Deadline</label>
                  <input type="date" value={goalForm.deadline} onChange={e => setGoalForm({ ...goalForm, deadline: e.target.value })} />
                </div>
              </div>
              <div className="form-group">
                <label>Color</label>
                <div className="color-picker">
                  {GOAL_COLORS.map(c => (
                    <button type="button" key={c} className={goalForm.color === c ? 'selected' : ''} style={{ background: c }} onClick={() => setGoalForm({ ...goalForm, color: c })} />
                  ))}
                </div>
              </div>
              <button type="submit" className="btn-primary">Create Goal</button>
            </form>
          )}

          <div className="fin-goals-grid">
            {goals.map(g => (
              <div key={g.id} className="fin-goal-card" style={{ borderColor: g.color }}>
                <div className="fin-goal-card-header">
                  <h4>{g.name}</h4>
                  <button className="fin-delete" onClick={() => deleteGoal(g.id)}>×</button>
                </div>
                <div className="fin-goal-amounts">{fmt(g.current_amount)} <span>/ {fmt(g.target_amount)}</span></div>
                {g.deadline && <div className="fin-goal-deadline">Due: {g.deadline}</div>}
                <div className="fin-goal-bar">
                  <div className="fin-goal-fill" style={{ width: `${g.progress_percent}%`, background: g.color }} />
                </div>
                <div className="fin-goal-pct-label">{g.progress_percent}% complete</div>
              </div>
            ))}
            {goals.length === 0 && <p className="fin-empty-text">Set your first financial goal!</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default FinancialDashboard;

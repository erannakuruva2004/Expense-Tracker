
const STORAGE_KEY = 'expense_tracker_v1';
const THEME_KEY = 'expense_tracker_theme_v1';

document.addEventListener('DOMContentLoaded', () => {
  const txnListEl = document.getElementById('txnList');
  const balanceEl = document.getElementById('balance');
  const totalEl = document.getElementById('total');
  const incomeEl = document.getElementById('income');
  const expenseEl = document.getElementById('expense');
  const netEl = document.getElementById('net');

  const typeEl = document.getElementById('type');
  const titleEl = document.getElementById('title');
  const amountEl = document.getElementById('amount');
  const categoryEl = document.getElementById('category');
  const addBtn = document.getElementById('addBtn');
  const clearBtn = document.getElementById('clearBtn');
  const toggleThemeBtn = document.getElementById('toggleTheme');

  let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

  const ctx = document.getElementById('categoryChart').getContext('2d');
  let categoryChart = new Chart(ctx, {
    type: 'doughnut',
    data: { labels: [], datasets: [{ data: [], backgroundColor: [] }] },
    options: {
      plugins: {
        legend: { position: 'bottom', labels: { color: '#ddd' } }
      }
    }
  });

  function pastelColor() {
    const r = Math.round((Math.random() * 127) + 80);
    const g = Math.round((Math.random() * 127) + 80);
    const b = Math.round((Math.random() * 127) + 80);
    return `rgb(${r}, ${g}, ${b})`;
  }

  function formatCurrency(n) {
    const x = Number(n) || 0;
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(x);
  }

  function render() {
    txnListEl.innerHTML = '';
    transactions.slice().reverse().forEach(tx => {
      const li = document.createElement('li');
      const left = document.createElement('div');
      left.innerHTML = `<div style="font-weight:600">${escapeHtml(tx.title)}</div><div class="meta">${escapeHtml(tx.category)} • ${new Date(tx.date).toLocaleString()}</div>`;
      const right = document.createElement('div');
      right.style.textAlign = 'right';
      right.innerHTML = `<div class="amount ${tx.type === 'income' ? 'income' : 'expense'}">${tx.type === 'income' ? '+' : '-'} ${formatCurrency(tx.amount)}</div><div class="actions"><button onclick="removeTxn('${tx.id}')">Delete</button></div>`;
      li.appendChild(left);
      li.appendChild(right);
      txnListEl.appendChild(li);
    });

    const income = transactions.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    const net = income - expense;
    balanceEl.textContent = formatCurrency(net);
    totalEl.textContent = formatCurrency(income + expense);
    incomeEl.textContent = formatCurrency(income);
    expenseEl.textContent = formatCurrency(expense);
    netEl.textContent = formatCurrency(net);

    const catMap = {};
    transactions.filter(t => t.type === 'expense').forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + Number(t.amount); });
    const labels = Object.keys(catMap);
    const values = labels.map(l => catMap[l]);
    const colors = labels.map(() => pastelColor());

    categoryChart.data.labels = labels.length ? labels : ['No Data'];
    categoryChart.data.datasets[0].data = values.length ? values : [1];
    categoryChart.data.datasets[0].backgroundColor = colors.length ? colors : ['#374151'];
    categoryChart.update();
  }

  function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions)); }

  function addTxn() {
    const title = titleEl.value.trim();
    const amount = parseFloat(amountEl.value);
    const type = typeEl.value;
    const category = categoryEl.value;
    if (!title || isNaN(amount)) { alert('Please provide title and amount'); return; }
    const txn = { id: Date.now().toString(36) + Math.random().toString(36).slice(2,6), title, amount: Math.abs(amount), type, category, date: new Date().toISOString() };
    transactions.push(txn); save(); render(); titleEl.value=''; amountEl.value='';
  }

  function removeTxn(id) { if (!confirm('Delete this entry?')) return; transactions = transactions.filter(t => t.id !== id); save(); render(); }

  clearBtn.addEventListener('click', () => { if (!confirm('Clear all transactions?')) return; transactions = []; save(); render(); });
  addBtn.addEventListener('click', addTxn);
  amountEl.addEventListener('keydown', (e) => { if (e.key === 'Enter') addTxn(); });

  
  window.removeTxn = removeTxn;

  function setTheme(theme) {
    if (theme === 'light') document.documentElement.classList.add('light');
    else document.documentElement.classList.remove('light');
    localStorage.setItem(THEME_KEY, theme);
    toggleThemeBtn.textContent = theme === 'light' ? '🌙' : '💡';
  }

  (function initTheme(){
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) setTheme(saved);
    else {
      const prefersLight = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches;
      setTheme(prefersLight ? 'light' : 'dark');
    }
  })();

  toggleThemeBtn.addEventListener('click', () => {
    const nowLight = document.documentElement.classList.contains('light');
    setTheme(nowLight ? 'dark' : 'light');
  });


  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
  }
  render();
});

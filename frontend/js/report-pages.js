/* report-pages.js: the Report (Performance & Statistical Modelling, Power BI), Requests & Help, and Account pages. */

/* ---------- Download Report -------------------------------------------- */
function buildReportHtml(data) {
  const id   = data.id;
  const iA   = data.interfaces.A;
  const iB   = data.interfaces.B;
  const st   = data.stats;
  const now  = new Date().toLocaleString();

  const esc = v => String(v ?? '—').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');

  /* ---- helpers ---- */
  const fmtSus  = iface => iface?.sus  ? `${iface.sus.score} (${iface.sus.grade} — ${iface.sus.adjective})` : '—';
  const fmtTlx  = iface => iface?.tlx  ? String(iface.tlx.raw) : '—';
  const fmtTime = iface => iface?.meanTime ? `${iface.meanTime}s` : '—';
  const fmtRate = iface => iface?.successRate != null ? `${iface.successRate}%` : '—';
  const fmtClicks = iface => iface?.totalClicks != null ? String(iface.totalClicks) : '—';

  /* ---- TLX dimension rows ---- */
  const tlxDims = ['mental','physical','temporal','performance','effort','frustration'];
  const tlxLabels = {
    mental:'Mental Demand', physical:'Physical Demand', temporal:'Temporal Demand',
    performance:'Performance', effort:'Effort', frustration:'Frustration'
  };
  const tlxRows = tlxDims.map(d => `
    <tr>
      <td>${tlxLabels[d]}</td>
      <td>${iA?.tlx ? iA.tlx[d] : '—'}</td>
      <td>${iB?.tlx ? iB.tlx[d] : '—'}</td>
    </tr>`).join('');

  /* ---- Task comparison rows ---- */
  const taskRows = (st?.pairs?.length)
    ? st.pairs.map(p => {
        const diff = p.diff;
        const col  = diff < 0 ? '#1a7f37' : (diff > 0 ? '#b91c1c' : '#555');
        const sign = diff > 0 ? '+' : '';
        return `<tr>
          <td><b>${esc(p.task)}</b>: ${esc(p.name)}</td>
          <td>${p.timeA.toFixed(2)}s</td>
          <td>${p.timeB.toFixed(2)}s</td>
          <td style="color:${col};font-weight:600">${sign}${diff.toFixed(2)}s</td>
        </tr>`;
      }).join('')
    : '<tr><td colspan="4" style="color:#888">No paired task records.</td></tr>';

  /* ---- Stats section ---- */
  let statsHtml = '';
  if (st) {
    const sigLabel = st.isSignificant
      ? '<span style="color:#1a7f37;font-weight:600">Statistically Significant (p &lt; 0.05)</span>'
      : '<span style="color:#b45309;font-weight:600">Trend / Not Significant (p ≥ 0.05)</span>';
    const summaryLi = (st.summary || []).map(s => `<li>${esc(s)}</li>`).join('');
    statsHtml = `
      <h2 style="margin:24px 0 6px">Statistical Modelling (Within-Subjects Paired Analysis)</h2>
      <table>
        <tr><th>Metric</th><th>Value</th></tr>
        <tr><td>Paired t-statistic</td><td>t(${st.df}) = ${st.tStat ?? '—'}</td></tr>
        <tr><td>p-value (two-tailed)</td><td>${st.pVal ?? '—'}</td></tr>
        <tr><td>Cohen's d (effect size)</td><td>${st.cohensD ?? '—'} — ${esc(st.effectDesc)}</td></tr>
        <tr><td>Statistical Significance</td><td>${sigLabel}</td></tr>
        <tr><td>Mean time difference (B − A)</td><td>${st.meanDiff != null ? st.meanDiff + 's' : '—'}</td></tr>
        <tr><td>Time change</td><td>${st.timeChangePct != null ? st.timeChangePct + '%' : '—'}</td></tr>
        <tr><td>NASA-TLX difference (B − A)</td><td>${st.tlxDiff != null ? st.tlxDiff : '—'}</td></tr>
        <tr><td>SUS difference (B − A)</td><td>${st.susDiff != null ? st.susDiff : '—'}</td></tr>
      </table>
      <h3 style="margin:16px 0 6px">Model Interpretation</h3>
      <ul style="padding-left:20px;line-height:1.7">${summaryLi}
        <li><b>Controls &amp; Validity:</b> Counterbalanced within-subjects design — alternating first interface by employee ID parity to cancel learning and fatigue effects.</li>
        <li><b>Industry SUS Benchmark:</b> Average = 68.0. Scores ≥ 80 = top-quartile usability.</li>
      </ul>`;
  }

  /* ---- SUS detail ---- */
  const susRows = iA?.sus?.answers
    ? iA.sus.answers.map((_, i) => {
        const q = i + 1;
        const aA = iA?.sus?.answers?.[i] ?? '—';
        const aB = iB?.sus?.answers?.[i] ?? '—';
        return `<tr><td>Q${q}</td><td>${aA}</td><td>${aB}</td></tr>`;
      }).join('')
    : '<tr><td colspan="3">No SUS data recorded.</td></tr>';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>PrefUX Report — ${esc(id)}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:"Segoe UI",system-ui,sans-serif;font-size:13px;color:#1a1a1a;background:#fff;padding:28px 32px}
  h1{font-size:20px;margin-bottom:4px}
  h2{font-size:14px;border-bottom:1px solid #d0d7de;padding-bottom:4px;margin:20px 0 8px;color:#0969da}
  h3{font-size:13px;margin:10px 0 4px;color:#333}
  table{width:100%;border-collapse:collapse;margin-bottom:8px}
  th,td{padding:5px 8px;border:1px solid #d0d7de;text-align:left}
  th{background:#f6f8fa;font-weight:600;color:#333}
  .meta{color:#555;font-size:12px;margin-bottom:16px}
  .kpi-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0}
  .kpi{border:1px solid #d0d7de;border-radius:6px;padding:10px 12px;background:#f6f8fa}
  .kpi-lbl{font-size:11px;color:#555;margin-bottom:4px;text-transform:uppercase;letter-spacing:.4px}
  .kpi-val{font-size:18px;font-weight:700;color:#0969da}
  .kpi-sub{font-size:11px;color:#888;margin-top:2px}
  .footer{margin-top:28px;font-size:11px;color:#888;border-top:1px solid #d0d7de;padding-top:10px}
  ul li{margin-bottom:4px}
  @media print{body{padding:0 10px}h2{page-break-before:auto}}
</style>
</head>
<body>
  <h1>PrefUX A/B Testing — Personal Results Report</h1>
  <p class="meta">Employee ID: <b>${esc(id)}</b> &nbsp;|&nbsp; Age: <b>${esc(data.age)}</b> &nbsp;|&nbsp; Generated: ${esc(now)}</p>

  <h2>Key Performance Indicators</h2>
  <div class="kpi-grid">
    <div class="kpi"><div class="kpi-lbl">SUS Score</div><div class="kpi-val">${iB?.sus?.score ?? '—'}<span style="font-size:12px;color:#555"> vs ${iA?.sus?.score ?? '—'}</span></div><div class="kpi-sub">Interface B vs A &nbsp;|&nbsp; B: ${iB?.sus?.grade ?? '—'} (${iB?.sus?.adjective ?? '—'})</div></div>
    <div class="kpi"><div class="kpi-lbl">NASA-TLX Raw</div><div class="kpi-val">${fmtTlx(iB)}<span style="font-size:12px;color:#555"> vs ${fmtTlx(iA)}</span></div><div class="kpi-sub">Lower = less cognitive load</div></div>
    <div class="kpi"><div class="kpi-lbl">Mean Task Time</div><div class="kpi-val">${fmtTime(iB)}<span style="font-size:12px;color:#555"> vs ${fmtTime(iA)}</span></div><div class="kpi-sub">Interface B vs A</div></div>
    <div class="kpi"><div class="kpi-lbl">Task Success Rate</div><div class="kpi-val">${fmtRate(iB)}<span style="font-size:12px;color:#555"> vs ${fmtRate(iA)}</span></div><div class="kpi-sub">Completed without give-up</div></div>
  </div>

  <h2>Task-by-Task Time Comparison</h2>
  <table>
    <thead><tr><th>Task</th><th>Interface A — Sidebar (s)</th><th>Interface B — Top Nav (s)</th><th>Diff (B − A)</th></tr></thead>
    <tbody>${taskRows}</tbody>
  </table>

  <h2>NASA-TLX Workload Breakdown</h2>
  <table>
    <thead><tr><th>Dimension</th><th>Interface A</th><th>Interface B</th></tr></thead>
    <tbody>
      ${tlxRows}
      <tr style="background:#f6f8fa;font-weight:600">
        <td>Raw TLX (mean)</td>
        <td>${fmtTlx(iA)}</td>
        <td>${fmtTlx(iB)}</td>
      </tr>
    </tbody>
  </table>

  <h2>System Usability Scale (SUS) — Item Responses</h2>
  <table>
    <thead><tr><th>Item</th><th>Interface A (1–5)</th><th>Interface B (1–5)</th></tr></thead>
    <tbody>${susRows}
      <tr style="background:#f6f8fa;font-weight:600">
        <td>Composite SUS Score (0–100)</td>
        <td>${fmtSus(iA)}</td>
        <td>${fmtSus(iB)}</td>
      </tr>
    </tbody>
  </table>

  <h2>Interaction Summary</h2>
  <table>
    <thead><tr><th>Metric</th><th>Interface A — Sidebar</th><th>Interface B — Top Nav</th></tr></thead>
    <tbody>
      <tr><td>Tasks completed</td><td>${iA?.tasks?.filter(t=>t.result==='Completed').length ?? '—'} of ${iA?.tasks?.length ?? '—'}</td><td>${iB?.tasks?.filter(t=>t.result==='Completed').length ?? '—'} of ${iB?.tasks?.length ?? '—'}</td></tr>
      <tr><td>Total interaction time</td><td>${iA?.totalTime != null ? iA.totalTime + 's' : '—'}</td><td>${iB?.totalTime != null ? iB.totalTime + 's' : '—'}</td></tr>
      <tr><td>Total clicks recorded</td><td>${fmtClicks(iA)}</td><td>${fmtClicks(iB)}</td></tr>
    </tbody>
  </table>

  ${statsHtml}

  <div class="footer">
    PrefUX — A/B Interface Testing System &nbsp;|&nbsp; Technical University of Košice &nbsp;|&nbsp; This report is generated from your personal test session data only. &nbsp;|&nbsp; Printed: ${esc(now)}
  </div>
</body>
</html>`;
}

function downloadReport(data) {
  const html = buildReportHtml(data);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = 'PrefUX_Report_' + data.id + '_' + new Date().toISOString().slice(0,10) + '.html';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); document.body.removeChild(a); }, 1000);
}
/* ----------------------------------------------------------------------- */
let reportTab = 'stats'; // 'stats' or 'charts'

function renderReport() {
  const empId = s.p || (currentUser ? currentUser.id : '');

  const navHtml = `
    <div style="padding:10px 14px;border-bottom:1px solid var(--bd);display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px">
      <div style="display:flex;gap:6px">
        <button id="rtab-stats" class="${reportTab === 'stats' ? 'pr' : ''}" style="font-size:12px">Analysis & Statistical Model</button>
        <button id="rtab-charts" class="${reportTab === 'charts' ? 'pr' : ''}" style="font-size:12px">Visual Report</button>
      </div>
      <div style="display:flex;align-items:center;gap:8px">
        <span class="mu" style="font-size:12px">Tester: <b>${empId || 'No active session'}</b></span>
        <button id="rr-btn" style="font-size:12px;padding:3px 8px">Refresh</button>
        <button id="dl-btn" style="font-size:12px;padding:3px 8px" disabled title="Download your personal results as an HTML file (open in browser and print to PDF)">↓ Download Report</button>
      </div>
    </div>
  `;

  if (reportTab === 'charts') {
    return navHtml + '<div id="charts-container" class="pg" style="flex:1;overflow:auto"><div class="ph"><div>Loading your charts...</div></div></div>';
  }

  return navHtml + '<div id="stats-container" class="pg" style="flex:1;overflow:auto"><div class="ph"><div>Loading tester analysis and statistical model...</div></div></div>';
}

async function loadStatsData() {
  const container = $('stats-container');
  if (!container) return;

  const empId = s.p || (currentUser ? currentUser.id : '');
  if (!empId) {
    container.innerHTML = `
      <div class="stat-card" style="margin-bottom:14px">
        <h2>No Tester Selected</h2>
        <p class="mu">Please sign in with a company tester account to view your test results.</p>
        <div style="margin-top:12px">
          <button id="st-login" class="pr">Sign in now</button>
        </div>
      </div>
    `;
    const btn = $('st-login');
    if (btn) btn.onclick = () => showLoginModal(() => showPage('report'));
    return;
  }

  try {
    const res = await fetch('/analysis?id=' + encodeURIComponent(empId));
    const data = await res.json();
    if (!res.ok || data.status === 'none') {
      container.innerHTML = `
        <div class="stat-card" style="margin-bottom:14px">
          <h2>No Test Session Data Recorded Yet for ${empId}</h2>
          <p class="mu">You haven't completed any test runs with this account yet. Go to the <b>Test</b> tab and begin a session to test Interface A and Interface B.</p>
          <div style="display:flex;gap:8px;margin-top:12px">
            <button id="st-start" class="pr">Begin Test Session</button>
            <button id="st-switch">Switch Account</button>
          </div>
        </div>
      `;
      const btnStart = $('st-start');
      if (btnStart) btnStart.onclick = () => { showPage('test'); setup(); };
      const btnSwitch = $('st-switch');
      if (btnSwitch) btnSwitch.onclick = logoutUser;
      return;
    }

    renderStatsHtml(container, data);
    /* wire download button now that data is available */
    const dlBtn = $('dl-btn');
    if (dlBtn) {
      dlBtn.disabled = false;
      dlBtn.onclick = () => downloadReport(data);
    }
  } catch (e) {
    container.innerHTML = '<div class="ph"><div style="color:#f85149">Failed to load analysis. Ensure backend is running.</div></div>';
  }
}

/* ===== VISUAL REPORT (this tester only) — inline SVG via js/charts.js ===== */
async function loadChartsData() {
  const container = $('charts-container');
  if (!container) return;

  const empId = s.p || (currentUser ? currentUser.id : '');
  if (!empId) {
    container.innerHTML = `
      <div class="stat-card" style="margin-bottom:14px">
        <h2>No Tester Selected</h2>
        <p class="mu">Please sign in with a company tester account to view your charts.</p>
        <div style="margin-top:12px"><button id="ch-login" class="pr">Sign in now</button></div>
      </div>`;
    const btn = $('ch-login');
    if (btn) btn.onclick = () => showLoginModal(() => showPage('report'));
    return;
  }

  try {
    const res = await fetch('/analysis?id=' + encodeURIComponent(empId));
    const data = await res.json();
    if (!res.ok || data.status === 'none') {
      container.innerHTML = `
        <div class="stat-card" style="margin-bottom:14px">
          <h2>No Test Session Data Yet for ${empId}</h2>
          <p class="mu">Complete a test session on both interfaces to see your charts here.</p>
        </div>`;
      return;
    }
    renderChartsHtml(container, data);
  } catch (e) {
    container.innerHTML = '<div class="ph"><div style="color:#f85149">Failed to load chart data. Ensure backend is running.</div></div>';
  }
}

function renderChartsHtml(container, data) {
  const iA = data.interfaces.A, iB = data.interfaces.B;
  const st = data.stats;
  const tlxDims = ['mental','physical','temporal','performance','effort','frustration'];
  const tlxLabels = { mental:'Mental', physical:'Physical', temporal:'Temporal', performance:'Performance', effort:'Effort', frustration:'Frustration' };

  const pairs = (st && st.pairs) || [];
  const tasksA = (iA && iA.tasks) || [];
  const tasksB = (iB && iB.tasks) || [];
  const clicksFor = (rows, task) => { const r = rows.find(t => t.task === task); return r ? r.clicks : null; };
  const taskKeys = pairs.length ? pairs.map(p => p.task) : [...new Set([...tasksA, ...tasksB].map(t => t.task))];
  const taskNames = pairs.length ? pairs.map(p => p.name) : taskKeys.map(k => (tasksA.find(t=>t.task===k)||tasksB.find(t=>t.task===k)||{}).name || k);

  container.innerHTML = `
    <div class="stat-grid" style="margin-bottom:14px">
      ${pairBar({ label: 'SUS Score (0–100, higher better)', valA: iA?.sus?.score, valB: iB?.sus?.score, decimals: 0, higherIsBetter: true })}
      ${pairBar({ label: 'NASA-TLX (0–100, lower better)', valA: iA?.tlx?.raw, valB: iB?.tlx?.raw, decimals: 0, higherIsBetter: false })}
      ${pairBar({ label: 'Mean Task Time (s, lower better)', valA: iA?.meanTime, valB: iB?.meanTime, decimals: 1, unit: 's', higherIsBetter: false })}
      ${pairBar({ label: 'Task Success Rate (%, higher better)', valA: iA?.successRate, valB: iB?.successRate, decimals: 0, unit: '%', higherIsBetter: true })}
    </div>

    ${chartCard('Task Completion Time', 'Seconds per task, Interface A vs B', `
      <div class="chart-scroll">${groupedBarChart({
        categories: taskNames.map(n => n.length > 14 ? n.slice(0,13) + '…' : n),
        seriesA: pairs.length ? pairs.map(p => p.timeA) : taskKeys.map(k => (tasksA.find(t=>t.task===k)||{}).time ?? null),
        seriesB: pairs.length ? pairs.map(p => p.timeB) : taskKeys.map(k => (tasksB.find(t=>t.task===k)||{}).time ?? null),
        unit: 's', decimals: 1
      })}</div>
    `)}

    ${chartCard('Clicks per Task', 'Total click events recorded per task, Interface A vs B', `
      <div class="chart-scroll">${groupedBarChart({
        categories: taskKeys.map((k,i) => taskNames[i].length > 14 ? taskNames[i].slice(0,13) + '…' : taskNames[i]),
        seriesA: taskKeys.map(k => clicksFor(tasksA, k)),
        seriesB: taskKeys.map(k => clicksFor(tasksB, k)),
        decimals: 0
      })}</div>
    `)}

    ${chartCard('NASA-TLX Workload Subscales', 'Your rating of each workload dimension, Interface A vs B (0–100, lower is better)', `
      ${groupedBarChart({
        categories: tlxDims.map(d => tlxLabels[d]),
        seriesA: tlxDims.map(d => iA?.tlx ? iA.tlx[d] : null),
        seriesB: tlxDims.map(d => iB?.tlx ? iB.tlx[d] : null),
        decimals: 0
      })}
    `)}
  `;

  const dlBtn = $('dl-btn');
  if (dlBtn) { dlBtn.disabled = false; dlBtn.onclick = () => downloadReport(data); }
}

function renderStatsHtml(container, data) {
  const id = data.id;
  const iA = data.interfaces.A;
  const iB = data.interfaces.B;
  const stats = data.stats;

  let timeBanner = '';
  let winner = 'Comparable performance';
  if (stats && stats.timeChangePct !== null) {
    if (stats.timeChangePct < 0) {
      winner = 'Interface B (Top Nav) was faster';
      timeBanner = `<span class="badge-ok">${Math.abs(stats.timeChangePct)}% faster on B</span>`;
    } else if (stats.timeChangePct > 0) {
      winner = 'Interface A (Sidebar) was faster';
      timeBanner = `<span class="badge-ac">${stats.timeChangePct}% faster on A</span>`;
    }
  }

  const susA = iA?.sus ? iA.sus.score : '–';
  const susB = iB?.sus ? iB.sus.score : '–';
  const tlxA = iA?.tlx ? iA.tlx.raw : '–';
  const tlxB = iB?.tlx ? iB.tlx.raw : '–';
  const timeA = iA?.meanTime ? iA.meanTime + 's' : '–';
  const timeB = iB?.meanTime ? iB.meanTime + 's' : '–';

  let taskRows = '';
  if (stats && stats.pairs) {
    taskRows = stats.pairs.map(p => {
      const diff = p.diff;
      const diffClass = diff < 0 ? 'badge-ok' : (diff > 0 ? 'badge-err' : 'badge-ac');
      const diffSign = diff > 0 ? '+' : '';
      return `
        <tr>
          <td><b>${p.task}</b>: ${p.name}</td>
          <td>${p.timeA.toFixed(2)}s</td>
          <td>${p.timeB.toFixed(2)}s</td>
          <td><span class="${diffClass}">${diffSign}${diff.toFixed(2)}s</span></td>
        </tr>
      `;
    }).join('');
  }

  let statsSection = '';
  if (stats) {
    const sigBadge = stats.isSignificant ? '<span class="badge-ok">Statistically Significant (p < 0.05)</span>' : '<span class="badge-wrn">Trend / Not Significant (p ≥ 0.05)</span>';
    const summaryList = stats.summary.map(s => `<li>${s}</li>`).join('');

    statsSection = `
      <div class="stat-card" style="margin-top:16px">
        <h2>Statistical Modelling & Hypothesis Testing (Within-Subjects Design)</h2>
        <p class="mu">Within-subjects paired analysis evaluates each tester against themselves across both surfaces, eliminating between-participant noise.</p>
        
        <div class="stat-grid" style="margin:12px 0">
          <div class="stat-box">
            <div class="stat-lbl">Paired t-Statistic</div>
            <div class="stat-val">t(${stats.df}) = ${stats.tStat !== null ? stats.tStat : '–'}</div>
            <div class="mu" style="font-size:11px">p-value: ${stats.pVal !== null ? stats.pVal : '–'}</div>
          </div>
          <div class="stat-box">
            <div class="stat-lbl">Standardized Effect Size (Cohen's d)</div>
            <div class="stat-val">d = ${stats.cohensD !== null ? stats.cohensD : '–'}</div>
            <div class="mu" style="font-size:11px">${stats.effectDesc}</div>
          </div>
          <div class="stat-box">
            <div class="stat-lbl">Significance Level (α = 0.05)</div>
            <div style="margin-top:6px">${sigBadge}</div>
            <div class="mu" style="font-size:11px">Two-tailed paired test</div>
          </div>
        </div>

        <div style="background:var(--bg);padding:12px;border:1px solid var(--bd);border-radius:6px">
          <b style="color:var(--tx)">What this statistical model tells us:</b>
          <ul style="margin:8px 0 0;padding-left:20px;color:var(--tx);font-size:12px;display:flex;flex-direction:column;gap:6px">
            ${summaryList}
            <li><b>Controls & Validity:</b> Counterbalancing (alternating first interface by employee ID) ensured learning and fatigue effects did not bias the comparison.</li>
            <li><b>Usability Benchmark:</b> Industry average SUS score is 68.0. Scores above 80.0 represent top-quartile usability.</li>
          </ul>
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:8px">
      <div>
        <h2 style="margin:0;font-size:16px">A/B Testing Report: Employee ${id}</h2>
        <span class="mu" style="font-size:12px">Age: ${data.age} &bull; Overall Trend: <b>${winner}</b></span>
      </div>
      <div>${timeBanner}</div>
    </div>

    <div class="stat-grid">
      <div class="stat-box">
        <div class="stat-lbl">System Usability (SUS)</div>
        <div class="stat-val">${susB} <span class="mu" style="font-size:12px">vs ${susA}</span></div>
        <div class="mu" style="font-size:11px">Interface B: ${iB?.sus?.grade || '–'} (${iB?.sus?.adjective || '–'})</div>
      </div>
      <div class="stat-box">
        <div class="stat-lbl">Cognitive Workload (NASA-TLX)</div>
        <div class="stat-val">${tlxB} <span class="mu" style="font-size:12px">vs ${tlxA}</span></div>
        <div class="mu" style="font-size:11px">Lower is better (Raw 0–100)</div>
      </div>
      <div class="stat-box">
        <div class="stat-lbl">Mean Task Time</div>
        <div class="stat-val">${timeB} <span class="mu" style="font-size:12px">vs ${timeA}</span></div>
        <div class="mu" style="font-size:11px">Interface B vs Interface A</div>
      </div>
      <div class="stat-box">
        <div class="stat-lbl">Task Success Rate</div>
        <div class="stat-val">${iB?.successRate || '–'}% <span class="mu" style="font-size:12px">vs ${iA?.successRate || '–'}%</span></div>
        <div class="mu" style="font-size:11px">Completed without give-up</div>
      </div>
    </div>

    <div class="stat-card" style="margin-top:14px">
      <h2>Task-by-Task Performance Comparison</h2>
      <table style="width:100%;border-collapse:collapse;margin-top:10px;font-size:12px">
        <thead>
          <tr style="text-align:left;border-bottom:1px solid var(--bd);color:var(--mu)">
            <th style="padding:6px 8px">Task</th>
            <th style="padding:6px 8px">Interface A (Sidebar)</th>
            <th style="padding:6px 8px">Interface B (Top Nav)</th>
            <th style="padding:6px 8px">Difference (B - A)</th>
          </tr>
        </thead>
        <tbody>
          ${taskRows || '<tr><td colspan="4" class="mu" style="padding:10px">No paired task logs.</td></tr>'}
        </tbody>
      </table>
    </div>

    ${statsSection}
  `;
}

function requestsHtml() {
  const empId = s.p || (currentUser ? currentUser.id : '');
  const empName = currentUser ? currentUser.name : '';

  return `
    <div class="pg" style="max-width:680px">
      <h2>Requests & Testing Help</h2>
      <p class="mu">View instructions for testing, or reach out to the company design team with feedback or questions.</p>

      <!-- Testing Help Guide integrated here -->
      <div class="stat-card" style="margin-top:12px">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <b style="color:var(--tx);font-size:13px">PrefUX Testing Instructions (Help)</b>
          <span class="mu" style="font-size:11px">Guide</span>
        </div>
        <div style="margin-top:8px;font-size:12px;color:var(--mu);display:flex;flex-direction:column;gap:6px">
          <div><b>1. Read the Task:</b> Check the instruction goal shown in the top header bar.</div>
          <div><b>2. Begin Task:</b> Click <span style="color:var(--tx)">Start</span> to begin. The app automatically detects when you complete the required step.</div>
          <div><b>3. If Stuck:</b> If you cannot find the item or finish, click <span style="color:var(--tx)">Can't complete</span>.</div>
          <div><b>4. Workload & Usability Forms:</b> After finishing each interface, complete the NASA-TLX workload sliders and the 7-card System Usability Scale (SUS).</div>
          <div><b>5. Results:</b> Open the <b>Report</b> tab to view your speed comparisons, usability grades, and statistical analysis.</div>
        </div>
      </div>

      <!-- Reach out / feedback form -->
      <div class="stat-card" style="margin-top:16px">
        <div style="margin-bottom:10px">
          <b style="color:var(--tx);font-size:13px">Reach Out to Company & UX Team</b>
          <p class="mu" style="font-size:11px;margin:2px 0 0">Submit feedback, report interface glitches, or request follow-ups.</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:12px">
          <div style="display:flex;gap:10px">
            <label style="flex:1">Employee ID
              <input id="req-id" value="${empId}" readonly style="opacity:.8;background:var(--bg)">
            </label>
            <label style="flex:1">Tester Name
              <input value="${empName || 'Tester'}" readonly style="opacity:.8;background:var(--bg)">
            </label>
          </div>

          <label>Category
            <select id="req-cat">
              <option value="Question / Help Request">Question or Testing Help</option>
              <option value="Usability / Navigation Feedback">Usability & Navigation Feedback</option>
              <option value="Interface Bug or Display Issue">Interface Bug or Display Issue</option>
              <option value="Task Instruction Clarity">Task Instruction Clarity</option>
              <option value="Design & Layout Suggestion">Design & Layout Suggestion</option>
              <option value="Other Reach-out">Other Reach-out</option>
            </select>
          </label>

          <label>Interface Tested
            <select id="req-ui">
              <option value="Both">Both Interfaces (A & B)</option>
              <option value="A">Interface A (Sidebar Navigation)</option>
              <option value="B">Interface B (Top Navigation)</option>
            </select>
          </label>

          <label>Your Message / Feedback
            <textarea id="req-msg" rows="4" placeholder="Describe your experience, obstacles encountered, or questions..." style="padding:8px;border-radius:6px;border:1px solid var(--bd);background:var(--bg);color:var(--tx);font:inherit"></textarea>
          </label>

          <label style="flex-direction:row;align-items:center;gap:8px;cursor:pointer">
            <input type="checkbox" id="req-fol" checked style="cursor:pointer;margin:0">
            <span class="mu" style="font-size:12px">I am open to a short follow-up conversation about my feedback.</span>
          </label>

          <p id="req-status" hidden style="margin:0;font-size:12px"></p>

          <div style="display:flex;justify-content:flex-end">
            <button id="req-submit" class="pr">Send Request to Company</button>
          </div>
        </div>
      </div>
    </div>
  `;
}

function initRequestsHandler() {
  const btn = $('req-submit');
  if (!btn) return;

  btn.onclick = async () => {
    const id = ($('req-id')?.value || '').trim() || (currentUser ? currentUser.id : 'ANONYMOUS');
    const category = $('req-cat')?.value || 'General Feedback';
    const ui = $('req-ui')?.value || 'Both';
    const message = ($('req-msg')?.value || '').trim();
    const followup = $('req-fol')?.checked || false;
    const statusBox = $('req-status');

    if (!message) {
      statusBox.textContent = 'Please enter your message or feedback before submitting.';
      statusBox.style.color = '#f85149';
      statusBox.hidden = false;
      return;
    }

    btn.disabled = true;
    try {
      const res = await fetch('/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, category, ui, message, followup })
      });
      if (res.ok) {
        statusBox.textContent = 'Thank you! Your feedback has been successfully submitted to the company UX team.';
        statusBox.style.color = '#3fb950';
        statusBox.hidden = false;
        $('req-msg').value = '';
        btn.disabled = false;
      } else {
        throw new Error();
      }
    } catch(e) {
      statusBox.textContent = 'Failed to send request. Check that the backend server is running.';
      statusBox.style.color = '#f85149';
      statusBox.hidden = false;
      btn.disabled = false;
    }
  };
}

function showPage(n) {
  const T = n === 'test';
  $('frame').hidden = !T;
  $('page').hidden = T;
  document.querySelectorAll('#side button').forEach(b => b.classList.toggle('on', b.dataset.p === n));
  
  if (T) {
    if (!s.tasks || !s.tasks.length) {
      if (!currentUser) showLoginModal(() => setup());
      else if (s.ph === 'setup') setup();
    }
    return;
  }

  if (n === 'report') {
    $('page').innerHTML = renderReport();
    const tabStats = $('rtab-stats');
    const tabCharts = $('rtab-charts');
    const rrBtn = $('rr-btn');

    if (tabStats) tabStats.onclick = () => { reportTab = 'stats'; showPage('report'); };
    if (tabCharts) tabCharts.onclick = () => { reportTab = 'charts'; showPage('report'); };
    if (rrBtn) rrBtn.onclick = () => { showPage('report'); };
    /* dl-btn is wired by loadStatsData / loadChartsData once data arrives */

    if (reportTab === 'stats') {
      loadStatsData();
    } else if (reportTab === 'charts') {
      loadChartsData();
    }
  } else if (n === 'requests') {
    $('page').innerHTML = requestsHtml();
    initRequestsHandler();
  } else if (n === 'account') {
    const user = currentUser || { id: s.p || '–', name: 'Guest Tester', age: s.ag || '–', dept: 'General' };
    $('page').innerHTML = `
      <div class="pg" style="max-width:560px">
        <h2>Tester Account Profile</h2>
        <div class="stat-card" style="margin-top:14px">
          <p>Employee ID: <b>${user.id}</b></p>
          <p>Full Name: <b>${user.name}</b></p>
          <p>Department: <b>${user.dept || 'Engineering'}</b></p>
          <p>Age: <b>${user.age}</b></p>
          <p>Session Progress: <b>${s.tasks && s.tasks.length ? ('Task ' + (s.t + 1) + ' of ' + N()) : 'No active session'}</b></p>
          
          <div style="display:flex;gap:8px;margin-top:16px">
            <button id="acc-logout" class="pr">${currentUser ? 'Sign out' : 'Sign in'}</button>
          </div>
        </div>

        <p class="mu" style="font-size:11px;margin-top:12px">
          Privacy guarantee: Only task completion durations, interaction cadence, cognitive workload (NASA-TLX), and usability ratings (SUS) are recorded. Passwords and typed text are strictly excluded from logging.
        </p>
      </div>
    `;
    const accBtn = $('acc-logout');
    if (accBtn) accBtn.onclick = () => { if (currentUser) logoutUser(); else showLoginModal(); };
  }
}

updateAuthUI();

// Start the app. This file loads last, so every function above is defined by now.
inner();
if (!currentUser) {
  showLoginModal(() => setup());
} else {
  setup();
}
showPage('test');

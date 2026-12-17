/* admin.js: aggregates all tester data (20, 30, or any N users) and computes final cohort analysis for business owners. */
const fs = require('fs');
const { LOG_FILE, TLX_FILE, SUS_FILE, FEEDBACK_FILE, COUNTS_FILE } = require('./paths');
const { parseCsv, getSusGrade, calcPValue } = require('./analytics');
const { listPublicUsers } = require('./users');

function safe(file) {
  try { return fs.existsSync(file) ? parseCsv(fs.readFileSync(file, 'utf8')) : []; }
  catch (e) { return []; }
}

const avg = arr => arr.length ? +(arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(2) : null;

function effectLabel(d) {
  if (d === null) return 'N/A';
  if (d >= 0.8) return 'Large effect (|d| ≥ 0.8)';
  if (d >= 0.5) return 'Medium effect (|d| ≥ 0.5)';
  if (d >= 0.2) return 'Small effect (|d| ≥ 0.2)';
  return 'Negligible effect';
}

/* Paired two-tailed t-test + Cohen's d across matched { a, b } observations */
function pairedTest(pairs) {
  const k = pairs.length;
  if (!k) return { n: 0, meanA: null, meanB: null, meanDiff: null, tStat: null, df: 0, pVal: null, cohensD: null, effectDesc: 'Insufficient data', isSignificant: false };
  const meanA = avg(pairs.map(p => p.a));
  const meanB = avg(pairs.map(p => p.b));
  const diffs = pairs.map(p => p.b - p.a);
  const meanDiff = avg(diffs);
  if (k < 2) {
    return { n: k, meanA, meanB, meanDiff, tStat: null, df: 0, pVal: null, cohensD: null, effectDesc: 'Need ≥ 2 paired testers', isSignificant: false };
  }
  const variance = diffs.reduce((sum, d) => sum + Math.pow(d - meanDiff, 2), 0) / (k - 1);
  const sdDiff = Math.sqrt(variance);
  let tStat = null, pVal = null, cohensD = null;
  if (sdDiff > 0) {
    cohensD = +(Math.abs(meanDiff) / sdDiff).toFixed(3);
    tStat = +(meanDiff / (sdDiff / Math.sqrt(k))).toFixed(3);
    pVal = +calcPValue(tStat, k - 1).toFixed(4);
  }
  return {
    n: k,
    meanA,
    meanB,
    meanDiff,
    tStat,
    df: k - 1,
    pVal,
    cohensD,
    effectDesc: effectLabel(cohensD),
    isSignificant: pVal !== null && pVal < 0.05
  };
}

function buildFinalAnalysis(testers, logRows, tlxRows, susRows) {
  /* Collect per-interface metrics across all recorded data */
  const ifaceSummary = {};
  const tlxDims = ['mental_demand', 'physical_demand', 'temporal_demand', 'performance', 'effort', 'frustration'];

  for (const ui of ['A', 'B']) {
    const uLogs = logRows.filter(r => r.interface === ui);
    const uTlx  = tlxRows.filter(r => r.interface === ui);
    const uSus  = susRows.filter(r => r.interface === ui);

    const doneRows   = uLogs.filter(r => r.action === 'Task_Done');
    const giveupRows = uLogs.filter(r => r.action === 'Task_GiveUp');
    const totalTasks = doneRows.length + giveupRows.length;

    const times = uLogs
      .filter(r => (r.action === 'Task_Done' || r.action === 'Task_GiveUp') && r.elapsed_s && r.elapsed_s !== 'NULL')
      .map(r => parseFloat(r.elapsed_s))
      .filter(v => !isNaN(v));

    const susScores = uSus.map(r => parseFloat(r.sus_score)).filter(v => !isNaN(v));
    const tlxScores = uTlx.map(r => parseFloat(r.raw_tlx)).filter(v => !isNaN(v));
    const clicks    = uLogs.filter(r => r.action === 'Click').length;

    const dimAvgs = {};
    tlxDims.forEach(d => {
      const vals = uTlx.map(r => parseFloat(r[d])).filter(v => !isNaN(v));
      dimAvgs[d] = avg(vals);
    });

    const meanSus = avg(susScores);
    ifaceSummary[ui] = {
      testersCount: new Set([...uLogs.map(r => r.employee_id), ...uTlx.map(r => r.employee_id), ...uSus.map(r => r.employee_id)]).size,
      tasksAttempted: totalTasks,
      tasksCompleted: doneRows.length,
      tasksGiveup: giveupRows.length,
      successRate: totalTasks ? +((doneRows.length / totalTasks) * 100).toFixed(1) : null,
      meanTime: avg(times),
      totalClicks: clicks,
      clicksPerTask: totalTasks ? +(clicks / totalTasks).toFixed(1) : null,
      meanSus,
      susGrade: meanSus !== null ? getSusGrade(meanSus) : null,
      meanTlx: avg(tlxScores),
      tlxDims: dimAvgs
    };
  }

  /* Build within-subjects paired observations per tester (for testers with both A & B) */
  const timePairs = [];
  const susPairs  = [];
  const tlxPairs  = [];

  testers.forEach(t => {
    const id = t.id;
    const tTimes = ui => {
      const rows = logRows.filter(r => r.employee_id === id && r.interface === ui && (r.action === 'Task_Done' || r.action === 'Task_GiveUp') && r.elapsed_s && r.elapsed_s !== 'NULL');
      const vals = rows.map(r => parseFloat(r.elapsed_s)).filter(v => !isNaN(v));
      return avg(vals);
    };
    const mA = tTimes('A'), mB = tTimes('B');
    if (mA !== null && mB !== null) timePairs.push({ id, a: mA, b: mB });
    if (t.A.susScore !== null && t.B.susScore !== null) susPairs.push({ id, a: t.A.susScore, b: t.B.susScore });
    if (t.A.tlxRaw !== null && t.B.tlxRaw !== null)     tlxPairs.push({ id, a: t.A.tlxRaw, b: t.B.tlxRaw });
  });

  const stats = {
    time: pairedTest(timePairs),
    sus:  pairedTest(susPairs),
    tlx:  pairedTest(tlxPairs)
  };

  /* Age group breakdown */
  const ageBuckets = [
    { label: 'Under 30 (< 30)', test: a => a < 30 },
    { label: '30 to 45',        test: a => a >= 30 && a <= 45 },
    { label: 'Over 45 (> 45)',  test: a => a > 45 }
  ];
  const ageGroups = ageBuckets.map(b => {
    const members = testers.filter(t => {
      const n = parseInt(t.age, 10);
      return !isNaN(n) && b.test(n) && (t.A.log || t.B.log || t.A.sus || t.B.sus);
    });
    const ids = new Set(members.map(m => m.id));
    const grpTimes = ui => avg(logRows.filter(r => ids.has(r.employee_id) && r.interface === ui && r.elapsed_s && r.elapsed_s !== 'NULL' && (r.action === 'Task_Done' || r.action === 'Task_GiveUp')).map(r => parseFloat(r.elapsed_s)).filter(v => !isNaN(v)));
    const grpSus   = ui => avg(members.map(m => m[ui].susScore).filter(v => v !== null));
    const grpTlx   = ui => avg(members.map(m => m[ui].tlxRaw).filter(v => v !== null));
    return {
      label: b.label,
      count: members.length,
      timeA: grpTimes('A'), timeB: grpTimes('B'),
      susA:  grpSus('A'),   susB:  grpSus('B'),
      tlxA:  grpTlx('A'),   tlxB:  grpTlx('B')
    };
  });

  /* Final Business Verdict & Scorecard */
  const A = ifaceSummary.A, B = ifaceSummary.B;
  const scorecard = [];
  let pointsA = 0, pointsB = 0;

  if (A.meanSus !== null && B.meanSus !== null) {
    const diff = +(B.meanSus - A.meanSus).toFixed(1);
    const w = diff > 1 ? 'B' : (diff < -1 ? 'A' : 'Tie');
    if (w === 'A') pointsA++; else if (w === 'B') pointsB++;
    scorecard.push({ metric: 'Usability (SUS)', a: A.meanSus + ' (' + A.susGrade.grade + ')', b: B.meanSus + ' (' + B.susGrade.grade + ')', winner: w, note: (diff >= 0 ? '+' : '') + diff + ' pts' });
  }
  if (A.meanTlx !== null && B.meanTlx !== null) {
    const diff = +(B.meanTlx - A.meanTlx).toFixed(1);
    const w = diff < -1 ? 'B' : (diff > 1 ? 'A' : 'Tie'); /* lower TLX is better */
    if (w === 'A') pointsA++; else if (w === 'B') pointsB++;
    scorecard.push({ metric: 'Cognitive Load (NASA-TLX)', a: String(A.meanTlx), b: String(B.meanTlx), winner: w, note: (diff > 0 ? '+' : '') + diff + ' (lower is better)' });
  }
  if (A.meanTime !== null && B.meanTime !== null) {
    const pct = +(((B.meanTime - A.meanTime) / A.meanTime) * 100).toFixed(1);
    const w = pct < -2 ? 'B' : (pct > 2 ? 'A' : 'Tie'); /* lower time is better */
    if (w === 'A') pointsA++; else if (w === 'B') pointsB++;
    scorecard.push({ metric: 'Task Speed (Mean Time)', a: A.meanTime + 's', b: B.meanTime + 's', winner: w, note: (pct < 0 ? Math.abs(pct) + '% faster on B' : (pct > 0 ? pct + '% faster on A' : 'Comparable')) });
  }
  if (A.successRate !== null && B.successRate !== null) {
    const diff = +(B.successRate - A.successRate).toFixed(1);
    const w = diff > 1 ? 'B' : (diff < -1 ? 'A' : 'Tie');
    if (w === 'A') pointsA++; else if (w === 'B') pointsB++;
    scorecard.push({ metric: 'Task Success Rate', a: A.successRate + '%', b: B.successRate + '%', winner: w, note: (diff >= 0 ? '+' : '') + diff + '%' });
  }

  let winner = 'Insufficient Data';
  let winnerLabel = 'Awaiting Test Sessions';
  let confidence = 'No paired sessions completed yet.';
  const insights = [];

  if (scorecard.length > 0) {
    if (pointsB > pointsA) {
      winner = 'B';
      winnerLabel = 'Interface B (Top Navigation) Recommended';
    } else if (pointsA > pointsB) {
      winner = 'A';
      winnerLabel = 'Interface A (Sidebar Navigation) Recommended';
    } else {
      winner = 'Tie';
      winnerLabel = 'Comparable Performance (No Clear Winner)';
    }

    const anySig = stats.time.isSignificant || stats.sus.isSignificant || stats.tlx.isSignificant;
    const maxN = Math.max(stats.time.n, stats.sus.n, stats.tlx.n);
    if (maxN < 2) confidence = 'Preliminary (single session — collect more testers for statistical confidence).';
    else if (anySig) confidence = `Statistically Significant Result (p < 0.05 across ${maxN} paired testers).`;
    else confidence = `Directional Trend across ${maxN} paired testers (p ≥ 0.05 — not yet statistically significant).`;

    if (A.meanSus !== null && B.meanSus !== null) {
      const better = B.meanSus >= A.meanSus ? 'B' : 'A';
      const val = better === 'B' ? B.meanSus : A.meanSus;
      const bench = val >= 68 ? 'exceeds the 68.0 industry average benchmark' : 'is below the 68.0 industry average benchmark';
      insights.push(`Usability (SUS): Interface ${better} achieved a higher mean SUS score (${val} vs ${better === 'B' ? A.meanSus : B.meanSus}), which ${bench}.`);
    }
    if (A.meanTime !== null && B.meanTime !== null) {
      const pct = +(((B.meanTime - A.meanTime) / A.meanTime) * 100).toFixed(1);
      if (pct < 0) insights.push(`Efficiency: Testers completed tasks ${Math.abs(pct)}% faster on Interface B (${B.meanTime}s vs ${A.meanTime}s average).`);
      else if (pct > 0) insights.push(`Efficiency: Testers completed tasks ${pct}% faster on Interface A (${A.meanTime}s vs ${B.meanTime}s average).`);
    }
    if (A.meanTlx !== null && B.meanTlx !== null) {
      const lower = B.meanTlx <= A.meanTlx ? 'B' : 'A';
      insights.push(`Cognitive Workload: Interface ${lower} imposed lower mental demand (NASA-TLX ${lower === 'B' ? B.meanTlx : A.meanTlx} vs ${lower === 'B' ? A.meanTlx : B.meanTlx}).`);
    }
  }

  return {
    winner,
    winnerLabel,
    confidence,
    pointsA,
    pointsB,
    scorecard,
    interfaces: ifaceSummary,
    stats,
    ageGroups,
    insights
  };
}

function getAdminOverview() {
  const logRows = safe(LOG_FILE);
  const tlxRows = safe(TLX_FILE);
  const susRows = safe(SUS_FILE);
  const fbRows  = safe(FEEDBACK_FILE);

  /* Merge 20 registered users + any extra IDs present in logs (supports 20, 30, or any N testers) */
  const baseUsers = listPublicUsers();
  const knownIds = new Set(baseUsers.map(u => u.id));
  const extraIds = new Set();
  [...logRows, ...tlxRows, ...susRows].forEach(r => {
    const id = (r.employee_id || '').trim().toUpperCase();
    if (id && !knownIds.has(id)) extraIds.add(id);
  });

  const allUsers = [
    ...baseUsers,
    ...[...extraIds].sort().map(id => {
      const row = logRows.find(r => r.employee_id === id) || tlxRows.find(r => r.employee_id === id) || susRows.find(r => r.employee_id === id);
      return { id, name: 'External Tester (' + id + ')', age: row?.age || '—', dept: 'Participant' };
    })
  ];

  /* ---- Per-tester summary ---- */
  const testers = allUsers.map(u => {
    const id  = u.id;
    const ul  = logRows.filter(r => r.employee_id === id);
    const ut  = tlxRows.filter(r => r.employee_id === id);
    const us  = susRows.filter(r => r.employee_id === id);

    const hasLog = iface => ul.some(r => r.interface === iface);
    const hasTlx = iface => ut.some(r => r.interface === iface);
    const hasSus = iface => us.some(r => r.interface === iface);

    const getScore = (rows, iface, col) => {
      const r = rows.find(x => x.interface === iface);
      return r && r[col] && r[col] !== 'NULL' ? parseFloat(r[col]) : null;
    };

    /* Completion: none | started | partial (1 iface fully done) | complete (both) */
    const aDone = hasSus('A') && hasTlx('A');
    const bDone = hasSus('B') && hasTlx('B');
    let status = 'none';
    if (aDone && bDone) status = 'complete';
    else if (aDone || bDone) status = 'partial';
    else if (ul.length) status = 'started';

    /* Last active timestamp */
    const times = ul.map(r => (r.date ? r.date + ' ' : '') + (r.timestamp || '')).filter(Boolean).sort();
    const lastActive = times.length ? times[times.length - 1] : null;

    /* Which interface they started first (determined by parity rule: odd=A, even=B) */
    const num = parseInt(id.replace(/\D/g, ''), 10);
    const firstIface = (!isNaN(num) && num % 2 !== 0) ? 'A' : 'B';

    return {
      id,
      name: u.name,
      dept: u.dept,
      age: u.age,
      status,
      firstIface,
      A: {
        log: hasLog('A'), tlx: hasTlx('A'), sus: hasSus('A'),
        susScore: getScore(us, 'A', 'sus_score'),
        tlxRaw:   getScore(ut, 'A', 'raw_tlx')
      },
      B: {
        log: hasLog('B'), tlx: hasTlx('B'), sus: hasSus('B'),
        susScore: getScore(us, 'B', 'sus_score'),
        tlxRaw:   getScore(ut, 'B', 'raw_tlx')
      },
      tasksDone:  ul.filter(r => r.action === 'Task_Done').length,
      tasksGiveup: ul.filter(r => r.action === 'Task_GiveUp').length,
      clickCount: ul.filter(r => r.action === 'Click').length,
      lastActive
    };
  });

  /* ---- Task-level aggregates across all testers ---- */
  const taskMap = {};
  logRows.filter(r => r.action === 'Task_Done' || r.action === 'Task_GiveUp').forEach(r => {
    const key = (r.task_name || r.task || 'Unknown').trim();
    if (!taskMap[key]) taskMap[key] = { name: key, doneA: 0, doneB: 0, giveupA: 0, giveupB: 0, timesA: [], timesB: [] };
    const t = taskMap[key];
    const iface = (r.interface || '').toUpperCase();
    const done  = r.action === 'Task_Done';
    if (iface === 'A') { done ? t.doneA++ : t.giveupA++; }
    else               { done ? t.doneB++ : t.giveupB++; }
    if (r.elapsed_s && r.elapsed_s !== 'NULL') {
      const v = parseFloat(r.elapsed_s);
      if (!isNaN(v)) { iface === 'A' ? t.timesA.push(v) : t.timesB.push(v); }
    }
  });
  const tasks = Object.values(taskMap).map(t => ({
    name: t.name,
    doneA: t.doneA, giveupA: t.giveupA,
    doneB: t.doneB, giveupB: t.giveupB,
    successA: (t.doneA + t.giveupA) > 0 ? +((t.doneA / (t.doneA + t.giveupA)) * 100).toFixed(0) : null,
    successB: (t.doneB + t.giveupB) > 0 ? +((t.doneB / (t.doneB + t.giveupB)) * 100).toFixed(0) : null,
    avgTimeA: avg(t.timesA),
    avgTimeB: avg(t.timesB)
  })).sort((a, b) => a.name.localeCompare(b.name));

  /* ---- Feedback inbox ---- */
  const feedback = fbRows.map(r => ({
    date: r.date || '',
    time: r.timestamp || '',
    id: r.employee_id || '',
    category: r.category || '',
    ui: r.interface || '',
    message: r.message || '',
    followup: r.wants_followup || r.followup || ''
  })).reverse(); /* newest first */

  /* ---- Overall summary ---- */
  const summary = {
    total:    testers.length,
    complete: testers.filter(t => t.status === 'complete').length,
    partial:  testers.filter(t => t.status === 'partial').length,
    started:  testers.filter(t => t.status === 'started').length,
    none:     testers.filter(t => t.status === 'none').length,
    totalSessions: logRows.filter(r => r.action === 'Session_End').length,
    totalFeedback: fbRows.length,
    totalClicks:   logRows.filter(r => r.action === 'Click').length
  };

  /* ---- Task counts from task_counts.json ---- */
  let taskCounts = {};
  try { taskCounts = fs.existsSync(COUNTS_FILE) ? JSON.parse(fs.readFileSync(COUNTS_FILE, 'utf8')) : {}; } catch(e) {}

  /* ---- Final cohort product analysis for business owners ---- */
  const finalAnalysis = buildFinalAnalysis(testers, logRows, tlxRows, susRows);

  return { summary, testers, tasks, feedback, taskCounts, finalAnalysis };
}

module.exports = { getAdminOverview };

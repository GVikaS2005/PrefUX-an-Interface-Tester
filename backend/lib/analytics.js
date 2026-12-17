// analytics.js: processes user test runs and computes statistical modeling for within-subjects A/B comparison.
const fs = require('fs');
const path = require('path');
const { LOG_FILE, TLX_FILE, SUS_FILE } = require('./paths');

function parseCsv(content) {
  const lines = content.trim().split('\n');
  if (lines.length < 2) return [];
  const header = parseCsvLine(lines[0]);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const l = lines[i].trim();
    if (!l) continue;
    const vals = parseCsvLine(l);
    const obj = {};
    for (let c = 0; c < header.length; c++) {
      obj[header[c]] = vals[c] !== undefined ? vals[c] : '';
    }
    rows.push(obj);
  }
  return rows;
}

function parseCsvLine(line) {
  const res = [];
  let inQuote = false;
  let cur = '';
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQuote && line[i + 1] === '"') { cur += '"'; i++; }
      else { inQuote = !inQuote; }
    } else if (c === ',' && !inQuote) {
      res.push(cur);
      cur = '';
    } else {
      cur += c;
    }
  }
  res.push(cur);
  return res;
}

function getSusGrade(score) {
  if (score >= 85) return { grade: 'A+', adjective: 'Best Imaginable (Exceptional)', percentile: 'Top 5%' };
  if (score >= 80) return { grade: 'A', adjective: 'Excellent', percentile: 'Top 10%' };
  if (score >= 70) return { grade: 'B', adjective: 'Good', percentile: 'Top 25%' };
  if (score >= 68) return { grade: 'C+', adjective: 'Above Average', percentile: '50th Percentile (Industry Benchmark)' };
  if (score >= 60) return { grade: 'C', adjective: 'OK / Marginal', percentile: 'Below Average' };
  if (score >= 50) return { grade: 'D', adjective: 'Poor', percentile: 'Bottom 20%' };
  return { grade: 'F', adjective: 'Unacceptable', percentile: 'Bottom 10%' };
}

// Student's t distribution two-tailed p-value approximation
function calcPValue(t, df) {
  if (df <= 0 || isNaN(t)) return null;
  const x = df / (df + t * t);
  // Approximation using continued fraction / series
  let a = df / 2;
  let b = 0.5;
  // Simple numerical approximation for small df
  const absT = Math.abs(t);
  if (df === 1) return 1 - (2 / Math.PI) * Math.atan(absT);
  if (df === 2) return 1 - absT / Math.sqrt(2 + absT * absT);
  if (df === 3) {
    const s = 1 / Math.sqrt(1 + absT * absT / 3);
    return 1 - (2 / Math.PI) * (Math.atan(absT / Math.sqrt(3)) + absT * s * s / Math.sqrt(3));
  }
  // Standard normal approximation for df >= 4
  const z = absT * (1 - 1 / (4 * df)) / Math.sqrt(1 + absT * absT / (2 * df));
  const p = 2 * (1 - normalCdf(z));
  return Math.min(1, Math.max(0, p));
}

function normalCdf(x) {
  const t = 1 / (1 + 0.2316419 * Math.abs(x));
  const d = 0.3989422804014327 * Math.exp(-x * x / 2);
  let p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  return x > 0 ? 1 - p : p;
}

function getUserAnalysis(empId) {
  const id = String(empId || '').trim().toUpperCase();

  // 1. Read live logs for this employee
  const logRows = fs.existsSync(LOG_FILE) ? parseCsv(fs.readFileSync(LOG_FILE, 'utf8')).filter(r => r.employee_id === id) : [];
  const tlxRows = fs.existsSync(TLX_FILE) ? parseCsv(fs.readFileSync(TLX_FILE, 'utf8')).filter(r => r.employee_id === id) : [];
  const susRows = fs.existsSync(SUS_FILE) ? parseCsv(fs.readFileSync(SUS_FILE, 'utf8')).filter(r => r.employee_id === id) : [];

  if (!logRows.length && !tlxRows.length && !susRows.length) {
    return { status: 'none', id };
  }

  const age = logRows[0]?.age || tlxRows[0]?.age || susRows[0]?.age || '–';

  // Process Interface Data
  const interfaces = { A: null, B: null };

  for (const ui of ['A', 'B']) {
    const uiLogs = logRows.filter(r => r.interface === ui);
    const uiTlx = tlxRows.find(r => r.interface === ui);
    const uiSus = susRows.find(r => r.interface === ui);

    // Extract individual tasks
    const tasks = [];
    const doneRows = uiLogs.filter(r => r.action === 'Task_Done' || r.action === 'Task_GiveUp');
    
    doneRows.forEach(dr => {
      const taskNum = dr.task;
      const taskName = dr.task_name;
      const time = dr.elapsed_s && dr.elapsed_s !== 'NULL' ? parseFloat(dr.elapsed_s) : null;
      const result = dr.result; // 'Completed' or 'Gave_up'
      
      // Count clicks for this task
      const clicks = uiLogs.filter(r => r.task === taskNum && r.action === 'Click').length;
      tasks.push({ task: taskNum, name: taskName, time, result, clicks });
    });

    const validTimes = tasks.map(t => t.time).filter(t => t !== null && !isNaN(t));
    const meanTime = validTimes.length ? (validTimes.reduce((a, b) => a + b, 0) / validTimes.length) : null;
    const totalTime = validTimes.length ? validTimes.reduce((a, b) => a + b, 0) : null;
    const successCount = tasks.filter(t => t.result === 'Completed').length;
    const totalClicks = tasks.reduce((a, b) => a + b.clicks, 0);

    let tlxData = null;
    if (uiTlx) {
      tlxData = {
        mental: parseFloat(uiTlx.mental_demand),
        physical: parseFloat(uiTlx.physical_demand),
        temporal: parseFloat(uiTlx.temporal_demand),
        performance: parseFloat(uiTlx.performance),
        effort: parseFloat(uiTlx.effort),
        frustration: parseFloat(uiTlx.frustration),
        raw: parseFloat(uiTlx.raw_tlx)
      };
    }

    let susData = null;
    if (uiSus) {
      const score = parseFloat(uiSus.sus_score);
      const grade = getSusGrade(score);
      susData = {
        score,
        grade: grade.grade,
        adjective: grade.adjective,
        percentile: grade.percentile,
        answers: [1,2,3,4,5,6,7].map(k => parseInt(uiSus['q' + k], 10))
      };
    }

    interfaces[ui] = {
      tasks,
      meanTime: meanTime ? +meanTime.toFixed(2) : null,
      totalTime: totalTime ? +totalTime.toFixed(2) : null,
      successRate: tasks.length ? +((successCount / tasks.length) * 100).toFixed(1) : null,
      totalClicks,
      tlx: tlxData,
      sus: susData
    };
  }

  // Compute Statistical Modelling (Within-Subjects Comparison)
  let stats = null;
  const iA = interfaces.A;
  const iB = interfaces.B;

  if (iA && iB && iA.tasks.length && iB.tasks.length) {
    // Match tasks across A and B by task number / name
    const pairs = [];
    iA.tasks.forEach(tA => {
      const tB = iB.tasks.find(x => x.name === tA.name || x.task === tA.task);
      if (tB && tA.time !== null && tB.time !== null) {
        pairs.push({
          name: tA.name,
          task: tA.task,
          timeA: tA.time,
          timeB: tB.time,
          diff: tB.time - tA.time // Negative diff = B is faster
        });
      }
    });

    const k = pairs.length;
    let cohensD = null;
    let tStat = null;
    let pVal = null;
    let meanDiff = null;

    if (k > 1) {
      meanDiff = pairs.reduce((sum, p) => sum + p.diff, 0) / k;
      const variance = pairs.reduce((sum, p) => sum + Math.pow(p.diff - meanDiff, 2), 0) / (k - 1);
      const sdDiff = Math.sqrt(variance);

      if (sdDiff > 0) {
        cohensD = Math.abs(meanDiff) / sdDiff;
        const seDiff = sdDiff / Math.sqrt(k);
        tStat = meanDiff / seDiff;
        pVal = calcPValue(tStat, k - 1);
      }
    }

    const timeChangePct = iA.meanTime ? +(((iB.meanTime - iA.meanTime) / iA.meanTime) * 100).toFixed(1) : null;
    const tlxDiff = (iA.tlx && iB.tlx) ? +(iB.tlx.raw - iA.tlx.raw).toFixed(1) : null;
    const susDiff = (iA.sus && iB.sus) ? +(iB.sus.score - iA.sus.score).toFixed(1) : null;

    // Effect size description
    let effectDesc = 'Negligible effect';
    if (cohensD >= 0.8) effectDesc = 'Large effect (|d| ≥ 0.8)';
    else if (cohensD >= 0.5) effectDesc = 'Medium effect (|d| ≥ 0.5)';
    else if (cohensD >= 0.2) effectDesc = 'Small effect (|d| ≥ 0.2)';

    // Plain English summary
    const summary = [];
    if (timeChangePct !== null) {
      if (timeChangePct < 0) {
        summary.push(`Task Completion Speed: Interface B was ${Math.abs(timeChangePct)}% faster on average than Interface A (saved ${Math.abs(meanDiff || 0).toFixed(1)} seconds per task).`);
      } else {
        summary.push(`Task Completion Speed: Interface A was ${timeChangePct}% faster on average than Interface B.`);
      }
    }

    if (tlxDiff !== null) {
      if (tlxDiff < 0) {
        summary.push(`Cognitive Workload (NASA-TLX): Interface B reduced cognitive workload by ${Math.abs(tlxDiff)} points (${iA.tlx.raw} → ${iB.tlx.raw}).`);
      } else {
        summary.push(`Cognitive Workload (NASA-TLX): Interface A had lower cognitive workload by ${tlxDiff} points (${iA.tlx.raw} vs ${iB.tlx.raw}).`);
      }
    }

    if (susDiff !== null) {
      if (susDiff > 0) {
        summary.push(`Perceived Usability (SUS): Interface B improved usability score by +${susDiff} points (${iA.sus.score} [${iA.sus.grade}] → ${iB.sus.score} [${iB.sus.grade}]).`);
      } else {
        summary.push(`Perceived Usability (SUS): Interface A scored higher in usability by +${Math.abs(susDiff)} points.`);
      }
    }

    stats = {
      pairs,
      meanDiff: meanDiff ? +meanDiff.toFixed(2) : null,
      cohensD: cohensD ? +cohensD.toFixed(3) : null,
      effectDesc,
      tStat: tStat ? +tStat.toFixed(3) : null,
      df: k - 1,
      pVal: pVal !== null ? +pVal.toFixed(4) : null,
      isSignificant: pVal !== null && pVal < 0.05,
      timeChangePct,
      tlxDiff,
      susDiff,
      summary
    };
  }

  return {
    status: 'ok',
    id,
    age,
    interfaces,
    stats
  };
}

module.exports = { getUserAnalysis, parseCsv, parseCsvLine, getSusGrade, calcPValue };

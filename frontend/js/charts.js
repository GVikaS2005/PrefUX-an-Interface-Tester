/* charts.js: small, dependency-free SVG chart builders shared by admin.html and report-pages.js.
   No chart library, no Python, no external service — just inline SVG built from data the app
   already computes (GET /api/admin/overview and GET /analysis?id=...), so these charts are always
   as live as the page that renders them: reload the tab, reload the data, that's it. */

const CHART_COLORS = { A: '#58a6ff', B: '#2ea043', axis: '#30363d', text: '#8b949e', label: '#e6edf3' };

function escChart(s) { return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

/* ---- Grouped vertical bar chart: N categories, 2 series (A vs B) ----
   opts: { title, categories:[str], seriesA:[num|null], seriesB:[num|null],
           labelA, labelB, unit, higherIsBetter (affects nothing visually, just here for future use),
           height, decimals } */
function groupedBarChart(opts) {
  const cats = opts.categories || [];
  const a = opts.seriesA || [];
  const b = opts.seriesB || [];
  const unit = opts.unit || '';
  const decimals = opts.decimals != null ? opts.decimals : 1;
  const n = cats.length;
  if (!n) return `<div class="mu" style="padding:16px;text-align:center">Not enough data yet to chart this.</div>`;

  const W = Math.max(520, n * 110);
  const H = opts.height || 220;
  const padL = 40, padR = 16, padT = 16, padB = 46;
  const plotW = W - padL - padR, plotH = H - padT - padB;

  const vals = [...a, ...b].filter(v => v != null && !isNaN(v));
  const maxV = vals.length ? Math.max(...vals) : 1;
  const niceMax = maxV <= 0 ? 1 : maxV * 1.15;
  const scaleY = v => plotH - (v / niceMax) * plotH;

  const groupW = plotW / n;
  const barW = Math.min(34, groupW * 0.32);
  const gap = 6;

  const fmt = v => v == null || isNaN(v) ? '–' : (+v).toFixed(decimals);

  let bars = '';
  let xLabels = '';
  cats.forEach((cat, i) => {
    const gx = padL + i * groupW + groupW / 2;
    const av = a[i], bv = b[i];
    if (av != null && !isNaN(av)) {
      const x = gx - barW - gap / 2, h = plotH - scaleY(av), y = padT + scaleY(av);
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" fill="${CHART_COLORS.A}" rx="2"></rect>`;
      bars += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" font-size="10" fill="${CHART_COLORS.label}" text-anchor="middle">${fmt(av)}${unit}</text>`;
    }
    if (bv != null && !isNaN(bv)) {
      const x = gx + gap / 2, h = plotH - scaleY(bv), y = padT + scaleY(bv);
      bars += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW}" height="${h.toFixed(1)}" fill="${CHART_COLORS.B}" rx="2"></rect>`;
      bars += `<text x="${(x + barW / 2).toFixed(1)}" y="${(y - 5).toFixed(1)}" font-size="10" fill="${CHART_COLORS.label}" text-anchor="middle">${fmt(bv)}${unit}</text>`;
    }
    xLabels += `<text x="${gx.toFixed(1)}" y="${H - padB + 16}" font-size="11" fill="${CHART_COLORS.text}" text-anchor="middle">${escChart(cat)}</text>`;
  });

  /* y-axis gridlines (0, 50%, 100% of niceMax) */
  let grid = '';
  [0, 0.5, 1].forEach(f => {
    const y = padT + plotH - f * plotH;
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="${CHART_COLORS.axis}" stroke-width="1"></line>`;
    grid += `<text x="${padL - 6}" y="${(y + 3).toFixed(1)}" font-size="10" fill="${CHART_COLORS.text}" text-anchor="end">${(f * niceMax).toFixed(decimals)}</text>`;
  });

  const legend = `
    <g transform="translate(${padL}, ${H - 14})">
      <rect x="0" y="-9" width="10" height="10" fill="${CHART_COLORS.A}" rx="2"></rect>
      <text x="14" y="0" font-size="11" fill="${CHART_COLORS.text}">${escChart(opts.labelA || 'Interface A')}</text>
      <rect x="130" y="-9" width="10" height="10" fill="${CHART_COLORS.B}" rx="2"></rect>
      <text x="144" y="0" font-size="11" fill="${CHART_COLORS.text}">${escChart(opts.labelB || 'Interface B')}</text>
    </g>`;

  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" preserveAspectRatio="xMidYMid meet">
    ${grid}${bars}${xLabels}${legend}
  </svg>`;
}

/* ---- Compact single-metric A/B comparison: one title, two horizontal bars, value labels ----
   opts: { label, valA, valB, unit, decimals, higherIsBetter } */
function pairBar(opts) {
  const decimals = opts.decimals != null ? opts.decimals : 1;
  const unit = opts.unit || '';
  const a = opts.valA, b = opts.valB;
  const vals = [a, b].filter(v => v != null && !isNaN(v));
  const maxV = vals.length ? Math.max(...vals) : 1;
  const niceMax = maxV <= 0 ? 1 : maxV * 1.1;
  const W = 220, H = 70, padL = 4, barH = 14, gap = 10;
  const fmt = v => v == null || isNaN(v) ? '–' : (+v).toFixed(decimals);
  const bw = v => (v == null || isNaN(v)) ? 0 : (v / niceMax) * (W - padL - 46);

  let better = '';
  if (a != null && b != null && !isNaN(a) && !isNaN(b) && a !== b) {
    const bBetter = opts.higherIsBetter ? b > a : b < a;
    better = bBetter ? 'B' : 'A';
  }

  return `
    <div class="stat-box" style="padding:10px 12px">
      <div class="stat-lbl" style="margin-bottom:6px">${escChart(opts.label)}</div>
      <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:${H}px;display:block">
        <text x="0" y="12" font-size="10" fill="${CHART_COLORS.text}">A</text>
        <rect x="${padL + 14}" y="4" width="${bw(a).toFixed(1)}" height="${barH}" fill="${CHART_COLORS.A}" rx="2" opacity="${better === 'B' ? 0.55 : 1}"></rect>
        <text x="${padL + 20 + bw(a)}" y="15" font-size="11" fill="${CHART_COLORS.label}">${fmt(a)}${unit}${better === 'A' ? ' ▲' : ''}</text>
        <text x="0" y="${16 + barH + 12}" font-size="10" fill="${CHART_COLORS.text}">B</text>
        <rect x="${padL + 14}" y="${barH + 12}" width="${bw(b).toFixed(1)}" height="${barH}" fill="${CHART_COLORS.B}" rx="2" opacity="${better === 'A' ? 0.55 : 1}"></rect>
        <text x="${padL + 20 + bw(b)}" y="${barH + 23}" font-size="11" fill="${CHART_COLORS.label}">${fmt(b)}${unit}${better === 'B' ? ' ▲' : ''}</text>
      </svg>
    </div>`;
}

/* ---- Card wrapper so both pages get consistent spacing ---- */
function chartCard(title, subtitle, innerHtml) {
  return `
    <div class="stat-card" style="margin-bottom:14px">
      <h2 style="margin-bottom:2px">${escChart(title)}</h2>
      ${subtitle ? `<p class="mu" style="font-size:11px;margin-bottom:10px">${escChart(subtitle)}</p>` : ''}
      ${innerHtml}
    </div>`;
}

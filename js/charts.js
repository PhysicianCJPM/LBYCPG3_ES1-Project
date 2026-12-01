(function (root) {
  'use strict';

  /**
   * Prepare HiDPI-aware HTML5 Canvas 2D rendering context.
   */
  function setupCanvas(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(Math.round(rect.width), 280);
    const height = Math.max(Math.round(rect.height), 220);

    canvas.width = width * dpr;
    canvas.height = height * dpr;

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function drawEmptyState(ctx, width, height, message) {
    ctx.fillStyle = '#64748b';
    ctx.font = '13px Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(message, width / 2, height / 2);
  }

  /**
   * Chart 1: Term-by-Term GPA Trend (Line + Data Points + DL Threshold Guide)
   */
  function renderTermTrendChart(canvas, termSummaries) {
    if (!canvas) return;
    const { ctx, width, height } = setupCanvas(canvas);
    const validTerms = termSummaries.filter((t) => t.totalUnits > 0);

    if (validTerms.length === 0) {
      drawEmptyState(ctx, width, height, 'Add academic courses to display GPA trend');
      return;
    }

    const pad = { top: 24, right: 20, bottom: 36, left: 38 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    // Horizontal grid lines (0.0 to 4.0)
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#64748b';
    ctx.font = '11px Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';

    for (let g = 0; g <= 4; g += 1) {
      const y = pad.top + plotH - (g / 4) * plotH;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + plotW, y);
      ctx.stroke();
      ctx.fillText(g.toFixed(1), pad.left - 6, y);
    }

    // 1st Honors Dean's Lister reference line (3.4)
    const dlY = pad.top + plotH - (3.4 / 4) * plotH;
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = '#0f766e';
    ctx.beginPath();
    ctx.moveTo(pad.left, dlY);
    ctx.lineTo(pad.left + plotW, dlY);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#0f766e';
    ctx.font = '10px Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('1st DL (3.4)', pad.left + plotW, dlY + 12);

    // Compute coordinates with horizontal inset so outer labels never clip
    const insetX = validTerms.length > 1 ? 26 : 0;
    const usableW = Math.max(plotW - insetX * 2, 10);
    const points = validTerms.map((t, idx) => {
      const x =
        validTerms.length === 1
          ? pad.left + plotW / 2
          : pad.left + insetX + (idx / (validTerms.length - 1)) * usableW;
      const y = pad.top + plotH - (t.gpa / 4) * plotH;
      return { x, y, term: t.term, gpa: t.gpa };
    });

    // Trend polyline
    ctx.strokeStyle = '#006837';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    points.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();

    // Points + labels
    points.forEach((pt) => {
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#006837';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffffff';
      ctx.stroke();

      ctx.fillStyle = '#1a2421';
      ctx.font = 'bold 11px Segoe UI, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(pt.gpa.toFixed(2), pt.x, pt.y - 12);

      // Compact X-axis label (last token or shortened)
      const shortLabel = pt.term.length > 10 ? pt.term.slice(-7) : pt.term;
      ctx.fillStyle = '#475569';
      ctx.font = '11px Segoe UI, Arial, sans-serif';
      ctx.fillText(shortLabel, pt.x, height - 14);
    });
  }

  /**
   * Chart 2: Grade Distribution Bar Chart across DLSU 4.0 Scale
   */
  function renderGradeDistributionChart(canvas, courses) {
    if (!canvas) return;
    const { ctx, width, height } = setupCanvas(canvas);
    const academic = courses.filter((c) => Number(c.units) > 0);

    if (academic.length === 0) {
      drawEmptyState(ctx, width, height, 'Add academic courses to display grade counts');
      return;
    }

    const buckets = [4.0, 3.5, 3.0, 2.5, 2.0, 1.5, 1.0, 0.0];
    const counts = buckets.map(
      (b) => academic.filter((c) => Number(c.grade) === b).length
    );
    const maxCount = Math.max(...counts, 1);

    const pad = { top: 24, right: 14, bottom: 36, left: 32 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    // Baseline
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad.left, pad.top + plotH);
    ctx.lineTo(pad.left + plotW, pad.top + plotH);
    ctx.stroke();

    const step = plotW / buckets.length;
    const barW = Math.min(step * 0.62, 28);

    buckets.forEach((gradeVal, idx) => {
      const count = counts[idx];
      const barH = (count / maxCount) * plotH;
      const x = pad.left + idx * step + (step - barW) / 2;
      const y = pad.top + plotH - barH;

      // Color by grade tier
      if (gradeVal >= 3.5) ctx.fillStyle = '#006837';
      else if (gradeVal >= 2.5) ctx.fillStyle = '#2563eb';
      else if (gradeVal >= 1.0) ctx.fillStyle = '#d97706';
      else ctx.fillStyle = '#dc2626';

      if (count > 0) {
        ctx.fillRect(x, y, barW, barH);
        ctx.fillStyle = '#1a2421';
        ctx.font = 'bold 11px Segoe UI, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(count), x + barW / 2, y - 6);
      }

      ctx.fillStyle = '#475569';
      ctx.font = '11px Segoe UI, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(gradeVal.toFixed(1), x + barW / 2, height - 14);
    });
  }

  const api = {
    renderTermTrendChart,
    renderGradeDistributionChart
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  root.AnimoTrackCharts = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);

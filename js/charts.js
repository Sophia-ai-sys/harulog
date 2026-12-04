(function () {
  window.HaruLog = window.HaruLog || {};
  const U = () => window.HaruLog.utils;

  function buildSleepChartSvg(days, targetHours) {
    // days: [{ dateKey, label, durationMin }]
    const W = 460;
    const H = 164;
    const padL = 34;
    const padR = 14;
    const padT = 18;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxHours = Math.max(10, targetHours + 2, ...days.map((d) => (d.durationMin || 0) / 60));
    const yScale = (h) => padT + plotH - (Math.min(h, maxHours) / maxHours) * plotH;
    const xStep = days.length > 1 ? plotW / (days.length - 1) : 0;
    const xScale = (i) => (days.length === 1 ? padL + plotW / 2 : padL + i * xStep);

    const gridHours = [0, 4, 8, Math.round(maxHours)];
    const gridLines = gridHours
      .map((h) => {
        const y = yScale(h).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#F1F3F5" stroke-width="1"/>
          <text x="${padL - 8}" y="${Number(y) + 3.5}" text-anchor="end" font-size="10" fill="#9CA3AF" class="tabular">${h}h</text>
        `;
      })
      .join('');

    const targetY = yScale(targetHours).toFixed(1);
    const targetLine = `
      <line x1="${padL}" y1="${targetY}" x2="${W - padR}" y2="${targetY}" stroke="#C7D2FE" stroke-width="1.2" stroke-dasharray="4 3"/>
      <text x="${padL + 4}" y="${Number(targetY) - 5}" text-anchor="start" font-size="9.5" fill="#6366F1">목표 ${targetHours}h</text>
    `;

    // Build path segments for contiguous recorded days
    const points = days.map((d, i) => ({
      x: xScale(i),
      y: d.durationMin != null ? yScale(d.durationMin / 60) : null,
      d,
      i,
    }));

    let linePath = '';
    let areaPath = '';
    const validPts = points.filter((p) => p.y !== null);

    if (validPts.length >= 2) {
      linePath = validPts
        .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');
      const baseY = (padT + plotH).toFixed(1);
      areaPath = `${linePath} L ${validPts[validPts.length - 1].x.toFixed(1)} ${baseY} L ${validPts[0].x.toFixed(1)} ${baseY} Z`;
    }

    const labelStep = days.length > 10 ? Math.ceil(days.length / 6) : 1;
    const xLabels = days
      .map((d, i) => {
        if (i % labelStep !== 0 && i !== days.length - 1) return '';
        return `<text x="${xScale(i).toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#9CA3AF" class="tabular">${U().escapeHtml(d.label)}</text>`;
      })
      .join('');

    const dots = validPts
      .map((p) => {
        const hrs = (p.d.durationMin / 60).toFixed(1);
        const showVal = days.length <= 7;
        return `
          <g>
            <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${days.length > 14 ? 3 : 4}" fill="#FFFFFF" stroke="#4F46E5" stroke-width="2">
              <title>${p.d.dateKey}: ${U().formatDuration(p.d.durationMin)}</title>
            </circle>
            ${showVal ? `<text x="${p.x.toFixed(1)}" y="${(p.y - 9).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="500" fill="#4F46E5" class="tabular">${hrs}h</text>` : ''}
          </g>
        `;
      })
      .join('');

    const emptyNotice =
      validPts.length === 0
        ? `<text x="${padL + plotW / 2}" y="${padT + plotH / 2}" text-anchor="middle" font-size="12" fill="#9CA3AF">기록된 수면 데이터가 아직 없습니다</text>`
        : '';

    return `
      <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="수면 시간 추이 차트">
        <defs>
          <linearGradient id="sleepAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4F46E5" stop-opacity="0.14"/>
            <stop offset="100%" stop-color="#4F46E5" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${gridLines}
        ${targetLine}
        ${areaPath ? `<path d="${areaPath}" fill="url(#sleepAreaGrad)"/>` : ''}
        ${linePath ? `<path d="${linePath}" fill="none" stroke="#4F46E5" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
        ${dots}
        ${xLabels}
        ${emptyNotice}
      </svg>
    `;
  }

  function buildBarChartSvg(days, colorHex, emptyText, ariaLabel) {
    const W = 460;
    const H = 156;
    const padL = 34;
    const padR = 14;
    const padT = 18;
    const padB = 28;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const maxMin = Math.max(60, ...days.map((d) => d.totalMin || 0));
    const roundedMax = Math.ceil(maxMin / 30) * 30;
    const yScale = (m) => padT + plotH - (m / roundedMax) * plotH;

    const gridVals = [0, Math.round(roundedMax / 2), roundedMax];
    const gridLines = gridVals
      .map((v) => {
        const y = yScale(v).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}" stroke="#F1F3F5" stroke-width="1"/>
          <text x="${padL - 8}" y="${Number(y) + 3.5}" text-anchor="end" font-size="10" fill="#9CA3AF" class="tabular">${v}m</text>
        `;
      })
      .join('');

    const slotW = plotW / Math.max(1, days.length);
    const barW = Math.min(26, Math.max(6, slotW * 0.52));
    const labelStep = days.length > 10 ? Math.ceil(days.length / 6) : 1;
    const hasAny = days.some((d) => d.totalMin > 0);

    const bars = days
      .map((d, i) => {
        const cx = padL + slotW * i + slotW / 2;
        const val = d.totalMin || 0;
        const y = yScale(val);
        const h = padT + plotH - y;
        const showLabel = i % labelStep === 0 || i === days.length - 1;
        const showVal = days.length <= 7 && val > 0;
        return `
          <g>
            ${
              val > 0
                ? `<rect x="${(cx - barW / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(3, h).toFixed(1)}" rx="4" fill="${colorHex}" fill-opacity="0.85"><title>${d.dateKey}: ${val}분</title></rect>`
                : `<rect x="${(cx - barW / 2).toFixed(1)}" y="${(padT + plotH - 2).toFixed(1)}" width="${barW.toFixed(1)}" height="2" rx="1" fill="#F1F3F5"/>`
            }
            ${showVal ? `<text x="${cx.toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="500" fill="${colorHex}" class="tabular">${val}</text>` : ''}
            ${showLabel ? `<text x="${cx.toFixed(1)}" y="${H - 8}" text-anchor="middle" font-size="10" fill="#9CA3AF" class="tabular">${U().escapeHtml(d.label)}</text>` : ''}
          </g>
        `;
      })
      .join('');

    const emptyNotice = !hasAny
      ? `<text x="${padL + plotW / 2}" y="${padT + plotH / 2}" text-anchor="middle" font-size="12" fill="#9CA3AF">${U().escapeHtml(emptyText)}</text>`
      : '';

    return `
      <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="${U().escapeHtml(ariaLabel)}">
        ${gridLines}
        ${bars}
        ${emptyNotice}
      </svg>
    `;
  }

  function buildExerciseChartSvg(days) {
    return buildBarChartSvg(days, '#EA580C', '기록된 운동 데이터가 아직 없습니다', '운동 시간 막대 차트');
  }

  function buildReadingChartSvg(days) {
    return buildBarChartSvg(days, '#0D9488', '기록된 독서 데이터가 아직 없습니다', '독서 시간 막대 차트');
  }

  function buildMealWindowHtml(avgFirstMin, avgLastMin, avgMealsPerDay) {
    if (avgFirstMin == null || avgLastMin == null) {
      return `<div class="chart-empty-inline">기록된 식단 데이터가 아직 없습니다</div>`;
    }
    // Timeline spans 05:00 (300m) to 24:00 (1440m)
    const minT = 300;
    const maxT = 1440;
    const clamp = (v) => Math.max(minT, Math.min(maxT, v));
    const leftPct = ((clamp(avgFirstMin) - minT) / (maxT - minT)) * 100;
    const rightPct = ((clamp(avgLastMin) - minT) / (maxT - minT)) * 100;
    const widthPct = Math.max(4, rightPct - leftPct);

    const firstStr = U().minutesToHM(avgFirstMin);
    const lastStr = U().minutesToHM(avgLastMin);

    return `
      <div class="meal-window-wrap">
        <div class="meal-window-summary">
          <div>
            <span class="mw-label">평균 첫 식사</span>
            <strong class="tabular">${firstStr}</strong>
          </div>
          <div class="mw-center">
            <span class="mw-label">일평균 기록</span>
            <strong class="tabular">${avgMealsPerDay.toFixed(1)}회</strong>
          </div>
          <div class="mw-right">
            <span class="mw-label">평균 마지막 식사</span>
            <strong class="tabular">${lastStr}</strong>
          </div>
        </div>
        <div class="mw-track">
          <div class="mw-bar" style="left:${leftPct.toFixed(1)}%; width:${widthPct.toFixed(1)}%;"></div>
        </div>
        <div class="mw-ticks tabular">
          <span>06:00</span>
          <span>12:00</span>
          <span>18:00</span>
          <span>24:00</span>
        </div>
      </div>
    `;
  }

  window.HaruLog.charts = {
    buildSleepChartSvg,
    buildExerciseChartSvg,
    buildReadingChartSvg,
    buildMealWindowHtml,
  };
})();

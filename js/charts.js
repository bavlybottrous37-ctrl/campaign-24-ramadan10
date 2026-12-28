/* ============================================================
   رسوم بيانية SVG نقية بدون أي مكتبات خارجية (تعمل أوفلاين ١٠٠٪)
   ============================================================ */

window.Charts = {
  /**
   * Donut ring chart for phase / task completion
   */
  donut(segments, centerTop, centerBottom, size = 156) {
    const stroke = 18;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const total = segments.reduce((s, seg) => s + Math.max(0, seg.value), 0) || 1;
    let offset = 0;

    const arcs = segments.map((seg) => {
      const val = Math.max(0, seg.value);
      const frac = val / total;
      const dash = frac * c;
      const arc = `<circle
        cx="${size / 2}" cy="${size / 2}" r="${r}"
        fill="none"
        stroke="${seg.color}"
        stroke-width="${stroke}"
        stroke-dasharray="${dash.toFixed(2)} ${c.toFixed(2)}"
        stroke-dashoffset="${(-offset).toFixed(2)}"
        stroke-linecap="butt"
        transform="rotate(-90 ${size / 2} ${size / 2})"
      ><title>${window.Utils.esc(seg.label)}: ${val}</title></circle>`;
      offset += dash;
      return arc;
    }).join('');

    return `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${window.Utils.esc(centerBottom)}">
        <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--surface-hover)" stroke-width="${stroke}" />
        ${arcs}
        <text x="50%" y="48%" text-anchor="middle" dominant-baseline="middle" fill="var(--text)" font-size="24" font-weight="800" font-family="Cairo, sans-serif">${window.Utils.esc(centerTop)}</text>
        <text x="50%" y="64%" text-anchor="middle" dominant-baseline="middle" fill="var(--text-muted)" font-size="11.5" font-weight="600" font-family="Cairo, sans-serif">${window.Utils.esc(centerBottom)}</text>
      </svg>
    `;
  },

  /**
   * Horizontal comparison bars for ad platforms (FB / IG / TikTok)
   */
  channelBars(channels) {
    const maxRev = Math.max(...channels.map((c) => Math.max(c.revenue, c.spend)), 1);
    const colors = {
      'فيسبوك': '#1877f2',
      'إنستجرام': '#e1306c',
      'تيكتوك': '#475569'
    };

    return `
      <div class="stack-sm">
        ${channels.map((ch) => {
          const spendPct = Math.round((ch.spend / maxRev) * 100);
          const revPct = Math.round((ch.revenue / maxRev) * 100);
          const roas = ch.spend > 0 ? (ch.revenue / ch.spend).toFixed(1) : '0.0';
          return `
            <div style="padding:10px 12px;border:1px solid var(--border);border-radius:11px;background:var(--surface-2)">
              <div class="row-between mb-12" style="margin-bottom:6px">
                <div class="row" style="gap:8px">
                  <span class="legend-dot" style="background:${colors[ch.name] || '#059669'}"></span>
                  <strong style="font-size:13px">${window.Utils.esc(ch.name)}</strong>
                </div>
                <span class="badge badge-emerald">ROAS ${roas}x</span>
              </div>
              <div class="fs-11 text-muted row-between" style="margin-bottom:3px">
                <span>الإيرادات: <strong style="color:var(--text)">${window.Utils.fmtMoney(ch.revenue)}</strong></span>
                <span>${ch.orders} مبيعة • ${ch.leads} عميل</span>
              </div>
              <div class="progress-track" style="height:7px;margin-bottom:7px">
                <div class="progress-fill" style="width:${revPct}%;background:${colors[ch.name] || '#059669'}"></div>
              </div>
              <div class="fs-11 text-muted row-between" style="margin-bottom:3px">
                <span>الإنفاق الإعلاني: ${window.Utils.fmtMoney(ch.spend)}</span>
                <span>${spendPct}% من الأعلى</span>
              </div>
              <div class="progress-track" style="height:5px">
                <div class="progress-fill" style="width:${spendPct}%;background:#94a3b8"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  /**
   * Compact SVG vertical bar chart comparing Spend vs Revenue across channels
   */
  groupedSvgBars(channels) {
    const w = 440;
    const h = 210;
    const padL = 42;
    const padB = 34;
    const padT = 18;
    const innerW = w - padL - 18;
    const innerH = h - padB - padT;
    const maxVal = Math.max(...channels.map((c) => Math.max(c.revenue, c.spend)), 1000);
    const groupW = innerW / Math.max(channels.length, 1);

    const gridLines = [0, 0.25, 0.5, 0.75, 1].map((t) => {
      const y = padT + innerH * (1 - t);
      const val = Math.round((maxVal * t) / 1000);
      return `
        <line x1="${padL}" y1="${y}" x2="${w - 12}" y2="${y}" stroke="var(--border)" stroke-dasharray="3 3" />
        <text x="${padL - 6}" y="${y + 4}" text-anchor="end" fill="var(--text-muted)" font-size="10" font-family="Cairo, sans-serif">${val}k</text>
      `;
    }).join('');

    const bars = channels.map((ch, i) => {
      const cx = padL + i * groupW + groupW / 2;
      const bw = 28;
      const revH = (ch.revenue / maxVal) * innerH;
      const spdH = (ch.spend / maxVal) * innerH;
      return `
        <rect x="${cx - bw - 3}" y="${padT + innerH - revH}" width="${bw}" height="${Math.max(revH, 2)}" rx="5" fill="#059669">
          <title>${window.Utils.esc(ch.name)} — الإيرادات: ${window.Utils.fmtMoney(ch.revenue)}</title>
        </rect>
        <rect x="${cx + 3}" y="${padT + innerH - spdH}" width="${bw}" height="${Math.max(spdH, 2)}" rx="5" fill="#94a3b8">
          <title>${window.Utils.esc(ch.name)} — الإنفاق: ${window.Utils.fmtMoney(ch.spend)}</title>
        </rect>
        <text x="${cx}" y="${h - 12}" text-anchor="middle" fill="var(--text-secondary)" font-size="11.5" font-weight="700" font-family="Cairo, sans-serif">${window.Utils.esc(ch.name)}</text>
      `;
    }).join('');

    return `
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;max-height:220px" role="img" aria-label="مقارنة الإنفاق والإيرادات حسب المنصة">
        ${gridLines}
        ${bars}
      </svg>
      <div class="row" style="justify-content:center;font-size:12px;gap:18px;margin-top:4px">
        <span class="row" style="gap:6px"><span class="legend-dot" style="background:#059669"></span>الإيرادات (ج.م)</span>
        <span class="row" style="gap:6px"><span class="legend-dot" style="background:#94a3b8"></span>الإنفاق الإعلاني (ج.م)</span>
      </div>
    `;
  }
};

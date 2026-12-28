/* ============================================================
   لوحة التحكم الرئيسية — نظرة شاملة على تشغيل حملة ٢٤ يوم
   ============================================================ */

window.Views = window.Views || {};

window.Views.dashboard = {
  title: 'لوحة التحكم',
  subtitle: 'متابعة حية لتشغيل حملة ٢٤ يوم — العاشر من رمضان',

  render(container, st) {
    const k = window.Utils.computeKPIs(st);
    const curPhase = window.Utils.getPhaseByDay(st.meta.currentDay);
    const upcomingTasks = st.tasks.filter((t) => t.status !== 'مكتمل').slice(0, 6);
    const designsInRange = k.totalDesigns >= 12 && k.totalDesigns <= 18;

    container.innerHTML = `
      <div class="stack">
        <!-- Hero Banner -->
        <section class="hero-banner">
          <div style="position:relative;z-index:1;max-width:650px">
            <div class="hero-eyebrow">
              <span>●</span>
              <span>خطة تشغيل ٢٤ يوم • ${window.Utils.esc(curPhase.short)}: ${window.Utils.esc(curPhase.name)}</span>
            </div>
            <h2 class="hero-title">${window.Utils.esc(st.meta.clientName)}</h2>
            <div class="hero-meta">
              <span>📍 ${window.Utils.esc(st.meta.city)}</span>
              <span>👤 المسؤول: ${window.Utils.esc(st.meta.managerName)}</span>
              <span>📅 البداية: ${window.Utils.esc(st.meta.startDate)}</span>
              <span>💼 تكلفة التشغيل: <strong>${window.Utils.fmtMoney(k.fixedFee)}</strong> (خارج الإعلانات)</span>
            </div>
          </div>

          <div class="hero-day-control" style="position:relative;z-index:1">
            <div class="hero-day-label">
              <span>يوم التشغيل الحالي</span>
              <strong>اليوم <span class="bidi-num" dir="ltr">${st.meta.currentDay} / 24</span></strong>
            </div>
            <div class="day-stepper">
              <button class="day-step-btn" data-day-step="-1" title="اليوم السابق">−</button>
              <input type="range" min="1" max="24" value="${st.meta.currentDay}" id="heroDaySlider" aria-label="يوم التشغيل الحالي" />
              <button class="day-step-btn" data-day-step="1" title="اليوم التالي">+</button>
            </div>
            <div style="font-size:11px;color:#a7f3d0;margin-top:8px;display:flex;justify-content:space-between">
              <span>متبقي ${Math.max(0, 24 - st.meta.currentDay)} يوم</span>
              <span>تقدم المهام: ${k.taskPct}%</span>
            </div>
          </div>
        </section>

        <!-- 6 Live KPI Cards -->
        <section class="grid grid-kpi">
          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">إنجاز خطة ٢٤ يوم</span>
              <div class="kpi-icon emerald">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
              </div>
            </div>
            <div class="kpi-value">${k.taskPct}%</div>
            <div class="progress-track"><div class="progress-fill" style="width:${k.taskPct}%"></div></div>
            <div class="kpi-foot"><span>${k.doneTasks} من ${k.totalTasks} مهمة مكتملة</span><button class="btn-ghost btn-xs" data-nav="plan">عرض الخطة ←</button></div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">الفيديوهات (٨ + الافتتاح)</span>
              <div class="kpi-icon indigo">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/></svg>
              </div>
            </div>
            <div class="kpi-value"><span class="bidi-num" dir="ltr">${k.videosShot} / ${Math.max(9, k.totalVideos)}</span></div>
            <div class="progress-track"><div class="progress-fill indigo" style="width:${Math.min(100, Math.round((k.videosShot / 9) * 100))}%"></div></div>
            <div class="kpi-foot"><span>${k.videosReady} جاهز للنشر</span><button class="btn-ghost btn-xs" data-nav="production">الإنتاج ←</button></div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">التصاميم (هدف ١٢–١٨)</span>
              <div class="kpi-icon amber">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
              </div>
            </div>
            <div class="kpi-value">${k.totalDesigns} <span style="font-size:13px;font-weight:600;color:var(--text-muted)">تصميم</span></div>
            <div class="progress-track"><div class="progress-fill amber" style="width:${Math.min(100, Math.round((k.totalDesigns / 18) * 100))}%"></div></div>
            <div class="kpi-foot"><span>${designsInRange ? 'داخل النطاق المستهدف ✓' : k.totalDesigns < 12 ? `ينقص ${12 - k.totalDesigns} عن الحد الأدنى` : 'فوق النطاق'}</span><span>${k.designsReady} جاهز</span></div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">عملاء الـ CRM لإعادة التسويق</span>
              <div class="kpi-icon sky">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
              </div>
            </div>
            <div class="kpi-value">${k.totalCustomers}</div>
            <div class="kpi-foot"><span>${k.crmBuyers} عميل اشترى • ${window.Utils.fmtMoney(k.crmRevenue)}</span><button class="btn-ghost btn-xs" data-nav="crm">فتح الـ CRM ←</button></div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">التكلفة الثابتة (خارج الإعلانات)</span>
              <div class="kpi-icon violet">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/></svg>
              </div>
            </div>
            <div class="kpi-value">${window.Utils.fmtMoney(k.fixedFee)}</div>
            <div class="progress-track"><div class="progress-fill" style="width:${Math.min(100, Math.round((k.totalPaid / Math.max(k.fixedFee, 1)) * 100))}%"></div></div>
            <div class="kpi-foot"><span>مسدد: ${window.Utils.fmtMoney(k.totalPaid)}</span><span>متبقي: ${window.Utils.fmtMoney(k.remainingFee)}</span></div>
          </div>

          <div class="kpi-card">
            <div class="kpi-top">
              <span class="kpi-label">أداء الإعلانات الممولة</span>
              <div class="kpi-icon rose">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M3 11l18-5v12L3 14v-3z"/></svg>
              </div>
            </div>
            <div class="kpi-value">${window.Utils.fmtMoney(k.adRevenue)}</div>
            <div class="kpi-foot"><span>إنفاق منفصل: ${window.Utils.fmtMoney(k.adSpend)}</span><span class="badge badge-emerald">ROAS ${k.roas.toFixed(1)}x</span></div>
          </div>
        </section>

        <!-- 24-Day Visual Timeline -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">الجدول الزمني لتشغيل الـ ٢٤ يوم</h3>
              <p class="card-desc">اضغط على أي أسبوع للانتقال مباشرة لمهامه التفصيلية</p>
            </div>
            <button class="btn btn-secondary btn-sm" data-nav="results">عرض ملخص النتائج (٢٢–٢٤)</button>
          </div>
          <div class="phase-timeline">
            ${k.phaseStats.map((p) => `
              <div class="phase-block ${p.color} ${curPhase.id === p.id ? 'current' : ''}" data-open-phase="${p.id}">
                <div class="row-between">
                  <span class="phase-days">${p.short} • ${p.dayLabel}</span>
                  ${curPhase.id === p.id ? '<span class="badge badge-emerald">المرحلة الحالية</span>' : ''}
                </div>
                <div class="phase-name">${window.Utils.esc(p.name)}</div>
                <div class="phase-summary">${window.Utils.esc(p.summary)}</div>
                <div class="progress-track" style="height:6px;margin-top:4px">
                  <div class="progress-fill" style="width:${p.pct}%;background:${p.hex}"></div>
                </div>
                <div class="phase-pct">
                  <span>${p.done}/${p.total} مهام</span>
                  <span style="color:${p.hex}">${p.pct}%</span>
                </div>
              </div>
            `).join('')}
          </div>
        </section>

        <!-- Charts Row -->
        <section class="grid grid-split">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">أداء منصات الإعلانات الممولة (العاشر من رمضان)</h3>
                <p class="card-desc">مقارنة الإيرادات مقابل الإنفاق الإعلاني لكل منصة</p>
              </div>
              <button class="btn btn-secondary btn-sm" data-nav="ads">إدارة الحملات</button>
            </div>
            ${window.Charts.groupedSvgBars(k.channels)}
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">توزيع إنجاز المهام حسب المرحلة</h3>
                <p class="card-desc">موقف التنفيذ الفعلي داخل خطة ٢٤ يوم</p>
              </div>
            </div>
            <div class="chart-box">
              ${window.Charts.donut(
                [
                  { label: 'مكتمل', value: k.doneTasks, color: '#059669' },
                  { label: 'قيد التنفيذ', value: st.tasks.filter((t) => t.status === 'قيد التنفيذ').length, color: '#0284c7' },
                  { label: 'لم يبدأ', value: st.tasks.filter((t) => t.status === 'لم يبدأ').length, color: '#cbd5e1' }
                ],
                `${k.taskPct}%`,
                'مكتمل'
              )}
              <div class="chart-legend">
                <div class="legend-row"><span class="row" style="gap:6px"><span class="legend-dot" style="background:#059669"></span>مكتمل</span><strong>${k.doneTasks}</strong></div>
                <div class="legend-row"><span class="row" style="gap:6px"><span class="legend-dot" style="background:#0284c7"></span>قيد التنفيذ</span><strong>${st.tasks.filter((t) => t.status === 'قيد التنفيذ').length}</strong></div>
                <div class="legend-row"><span class="row" style="gap:6px"><span class="legend-dot" style="background:#cbd5e1"></span>لم يبدأ</span><strong>${st.tasks.filter((t) => t.status === 'لم يبدأ').length}</strong></div>
                <div class="divider" style="margin:6px 0"></div>
                <div class="legend-row"><span class="text-muted">جاهزية المرحلة القادمة</span><strong class="text-indigo">${k.npPct}%</strong></div>
              </div>
            </div>
          </div>
        </section>

        <!-- Next Priorities + Quick Actions -->
        <section class="grid grid-split">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">أقرب المهام المطلوب إنجازها</h3>
                <p class="card-desc">اضغط على المربع لتحديث الحالة مباشرة</p>
              </div>
              <button class="btn btn-secondary btn-sm" data-nav="plan">كل المهام</button>
            </div>
            ${upcomingTasks.length ? `
              <div class="stack-sm">
                ${upcomingTasks.map((t) => `
                  <div class="task-row">
                    <button class="task-check" data-toggle-task="${t.id}" aria-label="إتمام المهمة"></button>
                    <div class="task-body">
                      <div class="task-title">${window.Utils.esc(t.title)}</div>
                      <div class="task-meta">
                        <span class="badge badge-neutral">يوم ${t.day}</span>
                        <span>${window.Utils.esc(t.owner)}</span>
                        ${window.Utils.statusBadge(t.status)}
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : `<div class="empty-state"><strong>أحسنت! جميع مهام الخطة مكتملة 🎉</strong><span>يمكنك الآن فتح شاشة العرض النهائي للمسؤولين.</span></div>`}
          </div>

          <div class="card">
            <div class="card-header">
              <h3 class="card-title">وصول سريع وتذكيرات أساسية</h3>
            </div>
            <div class="stack-sm">
              <div class="callout emerald">
                <div>
                  <strong>التقارير الأسبوعية ومتابعة المبيعات</strong>
                  <span>يتم تسليم تقرير أسبوعي بالعمل والاستهداف ومتابعة المبيعات مع المسؤول والتطوير المستمر.</span>
                  <div style="margin-top:6px"><button class="btn btn-primary btn-xs" data-nav="reports">فتح التقارير الأسبوعية</button></div>
                </div>
              </div>
              <div class="callout sky">
                <div>
                  <strong>فصل التكلفة عن الإعلانات الممولة</strong>
                  <span>تكلفة التشغيل الثابتة ${window.Utils.fmtMoney(k.fixedFee)} مستقلة تماماً عن ميزانية الإعلانات الممولة (${window.Utils.fmtMoney(k.adSpend)} مصروف فعلي).</span>
                  <div style="margin-top:6px"><button class="btn btn-secondary btn-xs" data-nav="budget">مراجعة التكلفة والميزانية</button></div>
                </div>
              </div>
              <div class="callout amber">
                <div>
                  <strong>الخطة القادمة: ويبسايت + الشحن للجمهورية</strong>
                  <span>تقدم الجاهزية حالياً: ${k.npDone} من ${k.npTotal} خطوة (${k.npPct}%).</span>
                  <div style="margin-top:6px"><button class="btn btn-secondary btn-xs" data-nav="nextphase">استعراض خارطة الطريق</button></div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;

    // Bind events
    const slider = container.querySelector('#heroDaySlider');
    slider?.addEventListener('input', (e) => {
      window.Store.update((s) => { s.meta.currentDay = Number(e.target.value); });
    });
    container.querySelectorAll('[data-day-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const delta = Number(btn.dataset.dayStep);
        window.Store.update((s) => {
          s.meta.currentDay = Math.max(1, Math.min(24, s.meta.currentDay + delta));
        });
      });
    });
    container.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => window.App.navigate(el.dataset.nav));
    });
    container.querySelectorAll('[data-open-phase]').forEach((el) => {
      el.addEventListener('click', () => {
        window.Views.plan._phaseFilter = el.dataset.openPhase;
        window.App.navigate('plan');
      });
    });
    container.querySelectorAll('[data-toggle-task]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.Store.update((s) => {
          const task = s.tasks.find((x) => x.id === btn.dataset.toggleTask);
          if (task) task.status = task.status === 'مكتمل' ? 'قيد التنفيذ' : 'مكتمل';
        });
        window.App.toast('تم تحديث حالة المهمة');
      });
    });
  }
};

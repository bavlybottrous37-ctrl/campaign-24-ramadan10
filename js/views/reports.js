/* ============================================================
   التقارير الأسبوعية ومتابعة المبيعات مع المسؤول والتطوير المستمر
   ============================================================ */

window.Views = window.Views || {};

window.Views.reports = {
  title: 'التقارير الأسبوعية ومتابعة المبيعات',
  subtitle: 'تسليم تقرير أسبوعي بالعمل والاستهداف ومتابعة المبيعات وتحديث جميع التقارير على فترات متقاربة',
  _selectedId: 'r2',

  render(container, st) {
    const selected = st.reports.find((r) => r.id === this._selectedId) || st.reports[0];
    if (!selected) { container.innerHTML = ''; return; }
    this._selectedId = selected.id;
    const k = window.Utils.computeKPIs(st);

    container.innerHTML = `
      <div class="stack">
        <!-- Report selector tabs -->
        <section class="card no-print">
          <div class="row-between">
            <div class="tabs">
              ${st.reports.map((r) => `
                <button class="tab-btn ${r.id === selected.id ? 'active' : ''}" data-sel-report="${r.id}">
                  <span>${r.week === 'final' ? 'ختامي (٢٢–٢٤)' : r.period}</span>
                  ${window.Utils.statusBadge(r.status)}
                </button>
              `).join('')}
            </div>
            <div class="row">
              <button class="btn btn-secondary btn-sm" id="autoSyncReportBtn">تحديث تلقائي من بيانات المنصة</button>
              <button class="btn btn-primary btn-sm" onclick="window.print()">طباعة التقرير / PDF</button>
            </div>
          </div>
        </section>

        <!-- Printable Report Document -->
        <section class="card" id="printableReport">
          <div class="row-between mb-16" style="border-bottom:2px solid var(--border);padding-bottom:14px">
            <div>
              <span class="badge badge-indigo">${window.Utils.esc(selected.period)}</span>
              <h2 style="margin:6px 0 2px;font-size:20px;font-weight:800">${window.Utils.esc(selected.title)}</h2>
              <div class="fs-12 text-muted">${window.Utils.esc(st.meta.clientName)} • ${window.Utils.esc(st.meta.city)} • المسؤول: ${window.Utils.esc(selected.manager || st.meta.managerName)}</div>
            </div>
            <div style="text-align:left">
              ${window.Utils.statusBadge(selected.status)}
              <div class="fs-11 text-muted" style="margin-top:4px">${selected.deliveredDate ? `تاريخ التسليم: ${selected.deliveredDate}` : 'لم يُسلّم بعد'}</div>
            </div>
          </div>

          <!-- Live Snapshot Strip -->
          <div class="grid grid-4 mb-16">
            <div style="padding:12px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border)">
              <div class="fs-11 text-muted">تقدم المهام الكلي</div>
              <div class="fw-800" style="font-size:18px">${k.taskPct}% (${k.doneTasks}/${k.totalTasks})</div>
            </div>
            <div style="padding:12px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border)">
              <div class="fs-11 text-muted">الفيديوهات / التصاميم</div>
              <div class="fw-800" style="font-size:18px">${k.videosShot} فيديو • ${k.totalDesigns} تصميم</div>
            </div>
            <div style="padding:12px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border)">
              <div class="fs-11 text-muted">عملاء الـ CRM</div>
              <div class="fw-800" style="font-size:18px">${k.totalCustomers} عميل</div>
            </div>
            <div style="padding:12px;border-radius:11px;background:var(--surface-2);border:1px solid var(--border)">
              <div class="fs-11 text-muted">إنفاق الإعلانات / ROAS</div>
              <div class="fw-800 text-emerald" style="font-size:18px">${window.Utils.fmtMoney(k.adSpend)} (${k.roas.toFixed(1)}x)</div>
            </div>
          </div>

          <!-- Editable Report Form -->
          <form id="reportForm" class="form-grid">
            <div class="form-field">
              <label>حالة التقرير</label>
              <select class="select" name="status">
                ${['مسودة', 'تمت المراجعة مع المسؤول', 'تم التسليم'].map((s) => `<option value="${s}" ${s === selected.status ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label>تاريخ التسليم / المراجعة</label>
              <input class="input" type="date" name="deliveredDate" value="${window.Utils.esc(selected.deliveredDate || '')}" />
            </div>
            <div class="form-field">
              <label>المسؤول المستلم للتقرير</label>
              <input class="input" name="manager" value="${window.Utils.esc(selected.manager || st.meta.managerName)}" />
            </div>
            <div class="form-field">
              <label>عدد الطلبات / المبيعات خلال الفترة</label>
              <input class="input" type="number" min="0" name="salesOrders" value="${selected.salesOrders || 0}" />
            </div>
            <div class="form-field">
              <label>إجمالي المبيعات (ج.م)</label>
              <input class="input" type="number" min="0" name="salesRevenue" value="${selected.salesRevenue || 0}" />
            </div>
            <div class="form-field">
              <label>نسبة إغلاق المبيعات</label>
              <input class="input" name="closeRate" value="${window.Utils.esc(selected.closeRate || '')}" placeholder="مثال: 28%" />
            </div>

            <div class="form-field full">
              <label>ملخص العمل المنجز خلال الفترة</label>
              <textarea class="textarea" name="workSummary">${window.Utils.esc(selected.workSummary || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>ملخص الاستهداف والإعلانات (العاشر من رمضان)</label>
              <textarea class="textarea" name="targetingSummary">${window.Utils.esc(selected.targetingSummary || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>متابعة المبيعات مع المسؤول وأبرز اعتراضات العملاء</label>
              <textarea class="textarea" name="objections">${window.Utils.esc(selected.objections || '')}</textarea>
            </div>
            <div class="form-field full">
              <label>قرارات التطوير والتحسين للفترة القادمة</label>
              <textarea class="textarea" name="improvements">${window.Utils.esc(selected.improvements || '')}</textarea>
            </div>

            <div class="form-field full no-print">
              <button class="btn btn-primary" type="submit">حفظ تحديثات التقرير</button>
            </div>
          </form>
        </section>

        <!-- Iterative Changelog -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">سجل التطوير وتحديث التقارير على فترات متقاربة</h3>
              <p class="card-desc">وثّق كل تعديل أو توصية تمت مع المسؤول بعد كل متابعة دورية</p>
            </div>
          </div>
          <form id="changelogForm" class="filter-bar mb-16 no-print">
            <input class="input" name="note" required placeholder="مثال: تحديث سعر باقة العائلة بعد اجتماع المتابعة وتعديل رد الواتساب..." style="flex:1;min-width:240px" />
            <button class="btn btn-indigo btn-sm" type="submit">+ إضافة تحديث للسجل</button>
          </form>
          ${(selected.changelog || []).length ? `
            <div class="stack-sm">
              ${selected.changelog.map((c, idx) => `
                <div class="row-between" style="padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2)">
                  <div class="row" style="gap:10px">
                    <span class="badge badge-indigo">${window.Utils.esc(c.date)}</span>
                    <span style="font-size:13px">${window.Utils.esc(c.note)}</span>
                  </div>
                  <button class="btn btn-danger-ghost btn-xs no-print" data-del-cl="${idx}">حذف</button>
                </div>
              `).join('')}
            </div>
          ` : `<div class="fs-12 text-muted">لا توجد تحديثات دورية مضافة لهذا التقرير بعد.</div>`}
        </section>
      </div>
    `;

    container.querySelectorAll('[data-sel-report]').forEach((b) => {
      b.addEventListener('click', () => { this._selectedId = b.dataset.selReport; this.render(container, st); });
    });

    container.querySelector('#reportForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.Store.update((s) => {
        const rep = s.reports.find((r) => r.id === selected.id);
        if (!rep) return;
        rep.status = fd.get('status');
        rep.deliveredDate = fd.get('deliveredDate');
        rep.manager = fd.get('manager').trim();
        rep.salesOrders = Number(fd.get('salesOrders')) || 0;
        rep.salesRevenue = Number(fd.get('salesRevenue')) || 0;
        rep.closeRate = fd.get('closeRate').trim();
        rep.workSummary = fd.get('workSummary').trim();
        rep.targetingSummary = fd.get('targetingSummary').trim();
        rep.objections = fd.get('objections').trim();
        rep.improvements = fd.get('improvements').trim();
      });
      window.App.toast('تم حفظ تحديثات التقرير الأسبوعي');
    });

    container.querySelector('#autoSyncReportBtn')?.addEventListener('click', () => {
      const kp = window.Utils.computeKPIs(window.Store.get());
      const activeZones = st.targeting.zones.filter((z) => z.checked).map((z) => z.name).join('، ');
      window.Store.update((s) => {
        const rep = s.reports.find((r) => r.id === selected.id);
        if (!rep) return;
        rep.salesOrders = kp.adOrders;
        rep.salesRevenue = kp.adRevenue;
        rep.closeRate = kp.adLeads > 0 ? Math.round((kp.adOrders / kp.adLeads) * 100) + '%' : '—';
        rep.workSummary = `نسبة إنجاز خطة ٢٤ يوم وصلت إلى ${kp.taskPct}% (${kp.doneTasks} من ${kp.totalTasks} مهمة). تم تصوير ${kp.videosShot} فيديو (${kp.videosReady} جاهز للنشر)، وتنفيذ ${kp.totalDesigns} تصميم (هدف ١٢–١٨)، وتسجيل ${kp.totalCustomers} عميل في نظام الـ CRM بمبيعات مباشرة ${window.Utils.fmtMoney(kp.crmRevenue)}.`;
        rep.targetingSummary = `استهداف ${st.targeting.city} (${st.targeting.radiusKm} كم — العمر ${st.targeting.ageMin}–${st.targeting.ageMax}) في مناطق: ${activeZones}. إجمالي الوصول ${window.Utils.fmtNum(kp.adReach)}، العملاء المحتملين ${kp.adLeads} (CPL ${window.Utils.fmtMoney(kp.cpl)})، وإنفاق إعلاني ${window.Utils.fmtMoney(kp.adSpend)} بعائد ROAS ${kp.roas.toFixed(1)}x.`;
        rep.changelog = rep.changelog || [];
        rep.changelog.unshift({
          date: new Date().toISOString().slice(0, 10),
          note: 'تحديث تلقائي لجميع الأرقام والملخصات من بيانات المنصة الحالية.'
        });
      });
      window.App.toast('تم تحديث التقرير تلقائياً من البيانات الحية');
    });

    container.querySelector('#changelogForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const note = new FormData(e.target).get('note').trim();
      if (!note) return;
      window.Store.update((s) => {
        const rep = s.reports.find((r) => r.id === selected.id);
        if (!rep) return;
        rep.changelog = rep.changelog || [];
        rep.changelog.unshift({ date: new Date().toISOString().slice(0, 10), note });
      });
      window.App.toast('تمت إضافة التحديث إلى السجل');
    });

    container.querySelectorAll('[data-del-cl]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.delCl);
        window.Store.update((s) => {
          const rep = s.reports.find((r) => r.id === selected.id);
          if (rep && rep.changelog) rep.changelog.splice(idx, 1);
        });
      });
    });
  }
};

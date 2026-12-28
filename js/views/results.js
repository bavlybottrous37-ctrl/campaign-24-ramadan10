/* ============================================================
   تجميع النتائج والعرض النهائي على المسؤولين — آخر ٣ أيام (٢٢–٢٤)
   ============================================================ */

window.Views = window.Views || {};

window.Views.results = {
  title: 'العرض النهائي للنتائج (الأيام ٢٢–٢٤)',
  subtitle: 'تجميع كامل نتائج الـ ٢٤ يوم وعرضها بشكل تنفيذي على المسؤولين',

  render(container, st) {
    const k = window.Utils.computeKPIs(st);
    const res = st.resultsPresentation;

    container.innerHTML = `
      <div class="stack">
        <!-- Executive Presentation Cover -->
        <section class="exec-cover">
          <div style="max-width:680px">
            <span class="hero-eyebrow">العرض الختامي • الأيام ٢٢–٢٤</span>
            <h2 style="margin:6px 0;font-size:26px;font-weight:800">تقرير نتائج حملة ٢٤ يوم — ${window.Utils.esc(st.meta.clientName)}</h2>
            <p style="margin:0;color:#cbd5e1;font-size:14px">تغطية كاملة لنتائج التأسيس، الإنتاج (٨ فيديوهات + الافتتاح)، الـ ١٢–١٨ تصميم، نظام الـ CRM، والإعلانات الممولة في العاشر من رمضان.</p>
          </div>
          <div class="row no-print">
            <button class="btn btn-secondary btn-sm" id="editSummaryBtn">تعديل الملخص والتوصيات</button>
            <button class="btn btn-primary btn-sm" onclick="window.print()">طباعة / تصدير PDF للعرض</button>
          </div>
        </section>

        <!-- Headline Stats -->
        <section class="exec-stat-row">
          <div class="exec-stat">
            <div class="exec-stat-val">${k.taskPct}%</div>
            <div class="exec-stat-lbl">إنجاز خطة ٢٤ يوم (${k.doneTasks}/${k.totalTasks})</div>
          </div>
          <div class="exec-stat">
            <div class="exec-stat-val" style="color:var(--indigo)">${k.videosShot}</div>
            <div class="exec-stat-lbl">فيديوهات مصورة (٨ + الافتتاح)</div>
          </div>
          <div class="exec-stat">
            <div class="exec-stat-val" style="color:var(--amber)">${k.totalDesigns}</div>
            <div class="exec-stat-lbl">تصميم عروض (هدف ١٢–١٨)</div>
          </div>
          <div class="exec-stat">
            <div class="exec-stat-val" style="color:var(--sky)">${k.totalCustomers}</div>
            <div class="exec-stat-lbl">عملاء مسجلون بالـ CRM</div>
          </div>
          <div class="exec-stat">
            <div class="exec-stat-val">${window.Utils.fmtNum(k.adReach)}</div>
            <div class="exec-stat-lbl">إجمالي الوصول الإعلاني</div>
          </div>
          <div class="exec-stat">
            <div class="exec-stat-val">${window.Utils.fmtMoney(k.adRevenue)}</div>
            <div class="exec-stat-lbl">إيرادات الإعلانات (ROAS ${k.roas.toFixed(1)}x)</div>
          </div>
        </section>

        <!-- Executive Summary -->
        <section class="card">
          <h3 class="card-title" style="margin-bottom:8px">الملخص التنفيذي</h3>
          <p style="margin:0;font-size:14.5px;line-height:1.8;color:var(--text-secondary)">${window.Utils.esc(res.executiveSummary)}</p>
        </section>

        <!-- Investment vs Return + Channel Chart -->
        <section class="grid grid-2">
          <div class="card">
            <h3 class="card-title mb-12" style="margin-bottom:14px">الملخص المالي والعائد على الاستثمار</h3>
            <div class="stack-sm">
              <div class="row-between" style="padding:10px 12px;border-radius:10px;background:var(--surface-2)">
                <span>التكلفة التشغيلية الثابتة (خارج الإعلانات)</span>
                <strong>${window.Utils.fmtMoney(k.fixedFee)}</strong>
              </div>
              <div class="row-between" style="padding:10px 12px;border-radius:10px;background:var(--surface-2)">
                <span>ميزانية الإعلانات الممولة المنفقة (منفصلة)</span>
                <strong>${window.Utils.fmtMoney(k.adSpend)}</strong>
              </div>
              <div class="row-between" style="padding:10px 12px;border-radius:10px;background:var(--indigo-soft)">
                <strong>إجمالي الاستثمار الكلي للحملة</strong>
                <strong class="text-indigo">${window.Utils.fmtMoney(k.totalInvestment)}</strong>
              </div>
              <div class="row-between" style="padding:10px 12px;border-radius:10px;background:var(--primary-soft)">
                <strong>إجمالي إيرادات الإعلانات المسجلة (${k.adOrders} طلب)</strong>
                <strong class="text-emerald">${window.Utils.fmtMoney(k.adRevenue)}</strong>
              </div>
              <div class="row-between" style="padding:10px 12px;border:1px solid var(--border);border-radius:10px">
                <span>متوسط تكلفة العميل المحتمل (CPL) / البيعة (CPA)</span>
                <strong>${window.Utils.fmtMoney(k.cpl)} / ${window.Utils.fmtMoney(k.cpa)}</strong>
              </div>
              <div class="row-between" style="padding:10px 12px;border:1px solid var(--border);border-radius:10px">
                <span>صافي العائد التقديري على إجمالي الاستثمار (ROI)</span>
                <span class="badge ${k.netRoi >= 0 ? 'badge-emerald' : 'badge-rose'}">${k.netRoi.toFixed(0)}%</span>
              </div>
            </div>
          </div>

          <div class="card">
            <h3 class="card-title mb-12" style="margin-bottom:14px">نتائج المنصات الإعلانية (العاشر من رمضان)</h3>
            ${window.Charts.groupedSvgBars(k.channels)}
          </div>
        </section>

        <!-- Key Wins & Recommendations -->
        <section class="grid grid-2">
          <div class="card">
            <h3 class="card-title mb-12" style="margin-bottom:12px">أبرز النجاحات والمكاسب</h3>
            <ul style="margin:0;padding-right:18px;display:flex;flex-direction:column;gap:8px;color:var(--text-secondary)">
              ${(res.keyWins || []).map((w) => `<li>${window.Utils.esc(w)}</li>`).join('')}
            </ul>
          </div>
          <div class="card">
            <h3 class="card-title mb-12" style="margin-bottom:12px">التوصيات والخطوة القادمة</h3>
            <ul style="margin:0;padding-right:18px;display:flex;flex-direction:column;gap:8px;color:var(--text-secondary)">
              ${(res.recommendations || []).map((rec) => `<li>${window.Utils.esc(rec)}</li>`).join('')}
            </ul>
            <div class="mt-16 no-print">
              <button class="btn btn-indigo btn-sm" id="goNextPhaseBtn">عرض خطة الويبسايت والشحن للجمهورية ←</button>
            </div>
          </div>
        </section>
      </div>
    `;

    container.querySelector('#goNextPhaseBtn')?.addEventListener('click', () => window.App.navigate('nextphase'));
    container.querySelector('#editSummaryBtn')?.addEventListener('click', () => this.openEditModal(res));
  },

  openEditModal(res) {
    window.App.openModal('تعديل الملخص التنفيذي والتوصيات', `
      <form id="resForm" class="stack-sm">
        <div class="form-field">
          <label>الملخص التنفيذي</label>
          <textarea class="textarea" name="executiveSummary" style="min-height:110px">${window.Utils.esc(res.executiveSummary)}</textarea>
        </div>
        <div class="form-field">
          <label>أبرز النجاحات (كل نقطة في سطر)</label>
          <textarea class="textarea" name="keyWins" style="min-height:100px">${window.Utils.esc((res.keyWins || []).join('\n'))}</textarea>
        </div>
        <div class="form-field">
          <label>التوصيات والخطوة القادمة (كل نقطة في سطر)</label>
          <textarea class="textarea" name="recommendations" style="min-height:100px">${window.Utils.esc((res.recommendations || []).join('\n'))}</textarea>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" onclick="window.App.closeModal()">إلغاء</button>
          <button type="submit" class="btn btn-primary">حفظ التعديلات</button>
        </div>
      </form>
    `);
    document.getElementById('resForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.Store.update((s) => {
        s.resultsPresentation.executiveSummary = fd.get('executiveSummary').trim();
        s.resultsPresentation.keyWins = fd.get('keyWins').split('\n').map((x) => x.trim()).filter(Boolean);
        s.resultsPresentation.recommendations = fd.get('recommendations').split('\n').map((x) => x.trim()).filter(Boolean);
      });
      window.App.closeModal();
      window.App.toast('تم تحديث العرض النهائي');
    });
  }
};

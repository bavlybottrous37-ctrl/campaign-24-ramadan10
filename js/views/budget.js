/* ============================================================
   التكلفة والميزانية — فصل تكلفة التشغيل (٢٥,٠٠٠ ج.م) عن الإعلانات الممولة
   ============================================================ */

window.Views = window.Views || {};

window.Views.budget = {
  title: 'التكلفة والميزانية',
  subtitle: 'تكلفة التشغيل الثابتة (٢٥,٠٠٠ ج.م) خارج الإعلانات الممولة + تتبع الدفعات والعائد',

  render(container, st) {
    const k = window.Utils.computeKPIs(st);
    const breakdownSum = st.costBreakdown.reduce((s, i) => s + (Number(i.amount) || 0), 0);
    const paidPct = Math.min(100, Math.round((k.totalPaid / Math.max(k.fixedFee, 1)) * 100));

    container.innerHTML = `
      <div class="stack">
        <!-- Summary Cards -->
        <section class="grid grid-4">
          <div class="kpi-card" style="border-top:3px solid var(--indigo)">
            <span class="kpi-label">تكلفة التشغيل الثابتة (خارج الإعلانات)</span>
            <div class="kpi-value text-indigo">${window.Utils.fmtMoney(k.fixedFee)}</div>
            <div class="kpi-foot"><span>ثابتة لمدة ٢٤ يوم</span></div>
          </div>
          <div class="kpi-card" style="border-top:3px solid var(--primary)">
            <span class="kpi-label">المسدد / المتبقي من التكلفة</span>
            <div class="kpi-value text-emerald">${window.Utils.fmtMoney(k.totalPaid)}</div>
            <div class="progress-track"><div class="progress-fill" style="width:${paidPct}%"></div></div>
            <div class="kpi-foot"><span>متبقي: ${window.Utils.fmtMoney(k.remainingFee)}</span><span>${paidPct}%</span></div>
          </div>
          <div class="kpi-card" style="border-top:3px solid var(--sky)">
            <span class="kpi-label">إنفاق الإعلانات الممولة (منفصل)</span>
            <div class="kpi-value">${window.Utils.fmtMoney(k.adSpend)}</div>
            <div class="kpi-foot"><span>السقف المخطط: ${window.Utils.fmtMoney(st.meta.paidAdCap || k.adBudget)}</span></div>
          </div>
          <div class="kpi-card" style="border-top:3px solid var(--amber)">
            <span class="kpi-label">إجمالي الاستثمار مقابل الإيراد</span>
            <div class="kpi-value">${window.Utils.fmtMoney(k.totalInvestment)}</div>
            <div class="kpi-foot"><span>إيرادات الإعلانات: ${window.Utils.fmtMoney(k.adRevenue)}</span><span class="badge ${k.netRoi >= 0 ? 'badge-emerald' : 'badge-rose'}">ROI ${k.netRoi.toFixed(0)}%</span></div>
          </div>
        </section>

        <section class="grid grid-2">
          <!-- Fixed Fee Breakdown -->
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">توزيع التكلفة التشغيلية (${window.Utils.fmtMoney(k.fixedFee)})</h3>
                <p class="card-desc">قابلة للتعديل حسب الاتفاق الفعلي مع المسؤول</p>
              </div>
              <button class="btn btn-secondary btn-sm" id="addBreakdownBtn">+ إضافة بند</button>
            </div>
            <div class="stack-sm">
              ${st.costBreakdown.map((item) => {
                const pct = breakdownSum ? Math.round((item.amount / breakdownSum) * 100) : 0;
                return `
                  <div style="padding:10px 12px;border:1px solid var(--border);border-radius:11px;background:var(--surface-2)">
                    <div class="row-between" style="margin-bottom:6px">
                      <span class="fw-700" style="font-size:13px">${window.Utils.esc(item.label)}</span>
                      <div class="row" style="gap:6px">
                        <strong>${window.Utils.fmtMoney(item.amount)}</strong>
                        <button class="btn btn-danger-ghost btn-xs" data-del-cb="${item.id}">×</button>
                      </div>
                    </div>
                    <div class="progress-track" style="height:6px"><div class="progress-fill indigo" style="width:${pct}%"></div></div>
                    <div class="fs-11 text-muted" style="margin-top:3px">${pct}% من إجمالي البنود</div>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="divider"></div>
            <div class="row-between">
              <strong>مجموع البنود:</strong>
              <strong class="${breakdownSum === k.fixedFee ? 'text-emerald' : 'text-amber'}">${window.Utils.fmtMoney(breakdownSum)}</strong>
            </div>
          </div>

          <!-- Payments Log -->
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">سجل الدفعات المسددة</h3>
                <p class="card-desc">متابعة التحصيل الفعلي للتكلفة التشغيلية الثابتة</p>
              </div>
            </div>
            <form id="payForm" class="form-grid mb-16" style="background:var(--surface-2);padding:12px;border-radius:12px;border:1px solid var(--border)">
              <div class="form-field"><label>المبلغ (ج.م) *</label><input class="input" type="number" name="amount" min="1" required placeholder="5000" /></div>
              <div class="form-field">
                <label>طريقة الدفع</label>
                <select class="select" name="method">
                  <option value="إنستاباي">إنستاباي</option>
                  <option value="تحويل بنكي">تحويل بنكي</option>
                  <option value="فودافون كاش">فودافون كاش</option>
                  <option value="نقدي">نقدي</option>
                </select>
              </div>
              <div class="form-field"><label>التاريخ</label><input class="input" type="date" name="date" value="${new Date().toISOString().slice(0, 10)}" /></div>
              <div class="form-field"><label>بيان الدفعة</label><input class="input" name="note" placeholder="دفعة الأسبوع الثالث..." /></div>
              <div class="form-field full"><button class="btn btn-primary btn-sm" type="submit">+ تسجيل الدفعة</button></div>
            </form>

            ${st.payments.length ? `
              <div class="stack-sm">
                ${st.payments.map((p) => `
                  <div class="row-between" style="padding:10px 12px;border:1px solid var(--border);border-radius:10px">
                    <div>
                      <strong class="text-emerald">${window.Utils.fmtMoney(p.amount)}</strong>
                      <span class="badge badge-neutral" style="margin-right:6px">${window.Utils.esc(p.method)}</span>
                      <div class="fs-12 text-muted">${window.Utils.esc(p.note || '')}</div>
                    </div>
                    <div class="row" style="gap:8px">
                      <span class="fs-11 text-muted">${window.Utils.esc(p.date)}</span>
                      <button class="btn btn-danger-ghost btn-xs" data-del-pay="${p.id}">حذف</button>
                    </div>
                  </div>
                `).join('')}
              </div>
            ` : `<div class="empty-state"><strong>لم تُسجل دفعات بعد</strong></div>`}
          </div>
        </section>

        <!-- Contract Fee & Ad Cap Quick Edit -->
        <section class="card">
          <div class="card-header">
            <h3 class="card-title">تحديث سقف التكلفة وميزانية الإعلانات الممولة</h3>
          </div>
          <form id="capForm" class="filter-bar">
            <div class="form-field">
              <label>التكلفة التشغيلية الثابتة (ج.م)</label>
              <input class="input" type="number" name="fixedFee" min="0" value="${k.fixedFee}" />
            </div>
            <div class="form-field">
              <label>سقف ميزانية الإعلانات الممولة المستهدف (ج.م)</label>
              <input class="input" type="number" name="paidAdCap" min="0" value="${st.meta.paidAdCap || 15000}" />
            </div>
            <button class="btn btn-primary btn-sm" type="submit" style="margin-top:20px">حفظ القيم</button>
          </form>
        </section>
      </div>
    `;

    container.querySelector('#payForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.Store.update((s) => {
        s.payments.unshift({
          id: window.Utils.uid('pay'),
          date: fd.get('date'),
          amount: Number(fd.get('amount')) || 0,
          method: fd.get('method'),
          note: fd.get('note').trim()
        });
      });
      window.App.toast('تم تسجيل الدفعة بنجاح');
    });
    container.querySelectorAll('[data-del-pay]').forEach((b) => {
      b.addEventListener('click', () => {
        window.Store.update((s) => { s.payments = s.payments.filter((p) => p.id !== b.dataset.delPay); });
      });
    });
    container.querySelectorAll('[data-del-cb]').forEach((b) => {
      b.addEventListener('click', () => {
        window.Store.update((s) => { s.costBreakdown = s.costBreakdown.filter((i) => i.id !== b.dataset.delCb); });
      });
    });
    container.querySelector('#addBreakdownBtn')?.addEventListener('click', () => {
      window.App.openModal('إضافة بند تكلفة تشغيلية', `
        <form id="cbForm" class="stack-sm">
          <div class="form-field"><label>اسم البند *</label><input class="input" name="label" required /></div>
          <div class="form-field"><label>القيمة (ج.م) *</label><input class="input" type="number" min="0" name="amount" required /></div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" onclick="window.App.closeModal()">إلغاء</button>
            <button type="submit" class="btn btn-primary">إضافة</button>
          </div>
        </form>
      `);
      document.getElementById('cbForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        window.Store.update((s) => {
          s.costBreakdown.push({ id: window.Utils.uid('cb'), label: fd.get('label').trim(), amount: Number(fd.get('amount')) || 0 });
        });
        window.App.closeModal();
      });
    });
    container.querySelector('#capForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.Store.update((s) => {
        s.meta.fixedFee = Number(fd.get('fixedFee')) || 25000;
        s.meta.paidAdCap = Number(fd.get('paidAdCap')) || 0;
      });
      window.App.toast('تم تحديث القيم المالية');
    });
  }
};

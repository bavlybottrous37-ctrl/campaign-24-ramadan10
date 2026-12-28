/* ============================================================
   نظام الـ CRM وإعادة التسويق — عملاء العاشر من رمضان
   ============================================================ */

window.Views = window.Views || {};

window.Views.crm = {
  title: 'نظام الـ CRM وإعادة التسويق',
  subtitle: 'تجميع وتصنيف عملاء العاشر من رمضان لإعادة الاستهداف ورفع المبيعات',
  _search: '',
  _segment: 'all',
  _stage: 'all',
  _source: 'all',

  render(container, st) {
    const k = window.Utils.computeKPIs(st);
    const filtered = st.customers.filter((c) => {
      if (this._segment !== 'all' && c.segment !== this._segment) return false;
      if (this._stage !== 'all' && c.stage !== this._stage) return false;
      if (this._source !== 'all' && c.source !== this._source) return false;
      if (this._search.trim()) {
        const q = this._search.trim().toLowerCase();
        if (!(c.name + ' ' + c.phone + ' ' + (c.area || '') + ' ' + (c.notes || '')).toLowerCase().includes(q)) return false;
      }
      return true;
    });

    const offerMap = {};
    st.offers.forEach((o) => { offerMap[o.id] = o.name; });

    container.innerHTML = `
      <div class="stack">
        <!-- KPI Summary -->
        <section class="grid grid-4">
          <div class="kpi-card">
            <span class="kpi-label">إجمالي العملاء في النظام</span>
            <div class="kpi-value">${st.customers.length}</div>
            <div class="kpi-foot"><span>متوسط قيمة المشتري: ${k.crmBuyers ? window.Utils.fmtMoney(k.crmRevenue / k.crmBuyers) : '٠ ج.م'}</span></div>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">جاهزون لإعادة التسويق</span>
            <div class="kpi-value text-indigo">${st.customers.filter((c) => ['جاهز للشراء', 'تارك الاستفسار', 'مهتم بالافتتاح'].includes(c.segment)).length}</div>
            <div class="kpi-foot"><span>شرائح ساخنة للتحويل السريع</span></div>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">العملاء المشترون / المكررون</span>
            <div class="kpi-value text-emerald">${k.crmBuyers}</div>
            <div class="kpi-foot"><span>نسبة الإغلاق: ${st.customers.length ? Math.round((k.crmBuyers / st.customers.length) * 100) : 0}%</span></div>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">إجمالي مبيعات الـ CRM</span>
            <div class="kpi-value">${window.Utils.fmtMoney(k.crmRevenue)}</div>
            <div class="kpi-foot"><span>مسجلة مباشرة على العملاء</span></div>
          </div>
        </section>

        <!-- Remarketing Segment Pills -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">شرائح إعادة التسويق (Remarketing Segments)</h3>
              <p class="card-desc">اضغط على أي شريحة لتصفية القائمة وإرسال رسائل واتساب أو تصدير أرقام الجمهور المخصص (Custom Audience)</p>
            </div>
            <div class="row">
              <button class="btn btn-secondary btn-sm" id="copyPhonesBtn">نسخ الأرقام الظاهرة</button>
              <button class="btn btn-secondary btn-sm" id="exportCsvBtn">تصدير Excel (CSV)</button>
              <button class="btn btn-primary btn-sm" id="addCustomerBtn">+ إضافة عميل</button>
            </div>
          </div>
          <div class="row" style="gap:8px">
            <button class="btn btn-xs ${this._segment === 'all' ? 'btn-indigo' : 'btn-secondary'}" data-seg="all">الكل (${st.customers.length})</button>
            ${window.CRM_SEGMENTS.map((seg) => {
              const cnt = st.customers.filter((c) => c.segment === seg).length;
              return `<button class="btn btn-xs ${this._segment === seg ? 'btn-indigo' : 'btn-secondary'}" data-seg="${seg}">${seg} (${cnt})</button>`;
            }).join('')}
          </div>
        </section>

        <!-- Filters & Table -->
        <section class="card">
          <div class="filter-bar mb-16">
            <input type="search" class="input search-input" id="crmSearch" placeholder="ابحث بالاسم، الهاتف، أو المنطقة..." value="${window.Utils.esc(this._search)}" />
            <select class="select" id="crmStageFilter">
              <option value="all" ${this._stage === 'all' ? 'selected' : ''}>كل المراحل</option>
              ${window.CRM_STAGES.map((s) => `<option value="${s}" ${s === this._stage ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
            <select class="select" id="crmSourceFilter">
              <option value="all" ${this._source === 'all' ? 'selected' : ''}>كل المصادر</option>
              ${window.CRM_SOURCES.map((s) => `<option value="${s}" ${s === this._source ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
            <span class="text-muted fs-12">${filtered.length} عميل</span>
          </div>

          ${filtered.length ? `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>العميل</th>
                    <th>الهاتف</th>
                    <th>المنطقة (العاشر)</th>
                    <th>المصدر</th>
                    <th>المرحلة</th>
                    <th>شريحة إعادة التسويق</th>
                    <th>المبيعات</th>
                    <th>المتابعة القادمة</th>
                    <th>إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map((c) => {
                    const offerTxt = offerMap[c.offerId] || 'عرض الافتتاح بالعاشر من رمضان';
                    const tpl = (window.WHATSAPP_TEMPLATES[c.segment] || window.WHATSAPP_TEMPLATES['جاهز للشراء'])
                      .replace('{name}', c.name.split(' ')[0] || c.name)
                      .replace('{offer}', offerTxt);
                    const waUrl = window.Utils.buildWhatsAppUrl(c.phone, tpl);
                    return `
                      <tr>
                        <td>
                          <div class="fw-700">${window.Utils.esc(c.name)}</div>
                          ${c.notes ? `<div class="fs-11 text-muted" style="max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${window.Utils.esc(c.notes)}">${window.Utils.esc(c.notes)}</div>` : ''}
                        </td>
                        <td class="nowrap" dir="ltr" style="text-align:right;font-weight:600">${window.Utils.esc(c.phone)}</td>
                        <td class="fs-12">${window.Utils.esc(c.area || '—')}</td>
                        <td>${window.Utils.platformBadge(c.source)}</td>
                        <td>
                          <select class="select" style="padding:3px 6px;font-size:11.5px" data-crm-stage="${c.id}">
                            ${window.CRM_STAGES.map((s) => `<option value="${s}" ${s === c.stage ? 'selected' : ''}>${s}</option>`).join('')}
                          </select>
                        </td>
                        <td><span class="badge badge-indigo">${window.Utils.esc(c.segment || '—')}</span></td>
                        <td class="nowrap fw-700 ${c.saleValue > 0 ? 'text-emerald' : 'text-muted'}">${c.saleValue > 0 ? window.Utils.fmtMoney(c.saleValue) : '—'}</td>
                        <td class="nowrap fs-12">${window.Utils.esc(c.nextFollowUp || '—')}</td>
                        <td class="nowrap">
                          <div class="row" style="gap:4px;flex-wrap:nowrap">
                            <a class="btn btn-whatsapp btn-xs" href="${waUrl}" target="_blank" rel="noopener" title="إرسال رسالة إعادة تسويق على واتساب">واتساب</a>
                            <button class="btn btn-ghost btn-xs" data-edit-c="${c.id}">تعديل</button>
                            <button class="btn btn-danger-ghost btn-xs" data-del-c="${c.id}">حذف</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : `<div class="empty-state"><strong>لا يوجد عملاء مطابقون</strong><span>أضف عملاء جدد أو غيّر معايير التصفية.</span></div>`}
        </section>

        <!-- Ready Remarketing Message Templates -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">قوالب رسائل إعادة التسويق الجاهزة</h3>
              <p class="card-desc">تُستخدم تلقائياً عند الضغط على زر «واتساب» بجانب أي عميل حسب شريحته</p>
            </div>
          </div>
          <div class="grid grid-2">
            ${Object.entries(window.WHATSAPP_TEMPLATES).map(([seg, tpl]) => `
              <div style="padding:12px 14px;border:1px solid var(--border);border-radius:11px;background:var(--surface-2)">
                <div class="row-between" style="margin-bottom:6px">
                  <span class="badge badge-indigo">${seg}</span>
                  <button class="btn btn-ghost btn-xs" data-copy-tpl="${window.Utils.esc(tpl)}">نسخ النص</button>
                </div>
                <div class="fs-12 text-muted">${window.Utils.esc(tpl)}</div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    `;

    this.bindEvents(container, st, filtered);
  },

  bindEvents(container, st, filtered) {
    container.querySelector('#addCustomerBtn')?.addEventListener('click', () => this.openCustomerModal());
    container.querySelectorAll('[data-seg]').forEach((b) => {
      b.addEventListener('click', () => { this._segment = b.dataset.seg; this.render(container, st); });
    });
    container.querySelector('#crmSearch')?.addEventListener('input', (e) => {
      this._search = e.target.value;
      const pos = e.target.selectionStart;
      this.render(container, st);
      const inp = container.querySelector('#crmSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    container.querySelector('#crmStageFilter')?.addEventListener('change', (e) => {
      this._stage = e.target.value; this.render(container, st);
    });
    container.querySelector('#crmSourceFilter')?.addEventListener('change', (e) => {
      this._source = e.target.value; this.render(container, st);
    });
    container.querySelectorAll('[data-crm-stage]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        window.Store.update((s) => {
          const c = s.customers.find((x) => x.id === sel.dataset.crmStage);
          if (c) c.stage = e.target.value;
        });
        window.App.toast('تم تحديث مرحلة العميل');
      });
    });
    container.querySelectorAll('[data-edit-c]').forEach((btn) => {
      btn.addEventListener('click', () => this.openCustomerModal(st.customers.find((x) => x.id === btn.dataset.editC)));
    });
    container.querySelectorAll('[data-del-c]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!confirm('حذف بيانات هذا العميل؟')) return;
        window.Store.update((s) => { s.customers = s.customers.filter((x) => x.id !== btn.dataset.delC); });
        window.App.toast('تم حذف العميل');
      });
    });
    container.querySelector('#copyPhonesBtn')?.addEventListener('click', () => {
      const phones = filtered.map((c) => window.Utils.normalizeEgyptPhone(c.phone)).join('\n');
      if (!phones) { window.App.toast('لا توجد أرقام لنسخها', 'error'); return; }
      navigator.clipboard?.writeText(phones).then(() => window.App.toast(`تم نسخ ${filtered.length} رقم جاهز لإعادة الاستهداف`));
    });
    container.querySelector('#exportCsvBtn')?.addEventListener('click', () => {
      window.Utils.exportCsv(
        'crm-10th-of-ramadan.csv',
        ['الاسم', 'الهاتف', 'المنطقة', 'المصدر', 'المرحلة', 'شريحة إعادة التسويق', 'قيمة المبيعات', 'آخر تواصل', 'المتابعة القادمة', 'ملاحظات'],
        filtered.map((c) => [c.name, c.phone, c.area, c.source, c.stage, c.segment, c.saleValue || 0, c.lastContact, c.nextFollowUp, c.notes])
      );
      window.App.toast('تم تصدير ملف CSV متوافق مع Excel');
    });
    container.querySelectorAll('[data-copy-tpl]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(btn.dataset.copyTpl).then(() => window.App.toast('تم نسخ قالب الرسالة'));
      });
    });
  },

  openCustomerModal(existing = null) {
    const offers = window.Store.get().offers;
    const today = new Date().toISOString().slice(0, 10);
    const c = existing || {
      name: '', phone: '', area: window.AREAS_10TH[0], source: 'فيسبوك',
      stage: 'عميل جديد', segment: 'جاهز للشراء', offerId: offers[0]?.id || '',
      saleValue: 0, lastContact: today, nextFollowUp: today, notes: ''
    };
    window.App.openModal(existing ? 'تعديل بيانات العميل' : 'إضافة عميل جديد للـ CRM', `
      <form id="crmForm" class="form-grid">
        <div class="form-field">
          <label>اسم العميل *</label>
          <input class="input" name="name" required value="${window.Utils.esc(c.name)}" />
        </div>
        <div class="form-field">
          <label>رقم الهاتف / واتساب *</label>
          <input class="input" name="phone" required dir="ltr" placeholder="010xxxxxxxx" value="${window.Utils.esc(c.phone)}" />
        </div>
        <div class="form-field">
          <label>المنطقة داخل العاشر من رمضان</label>
          <select class="select" name="area">
            ${window.AREAS_10TH.map((a) => `<option value="${a}" ${a === c.area ? 'selected' : ''}>${a}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>مصدر العميل</label>
          <select class="select" name="source">
            ${window.CRM_SOURCES.map((s) => `<option value="${s}" ${s === c.source ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>المرحلة</label>
          <select class="select" name="stage">
            ${window.CRM_STAGES.map((s) => `<option value="${s}" ${s === c.stage ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>شريحة إعادة التسويق</label>
          <select class="select" name="segment">
            ${window.CRM_SEGMENTS.map((s) => `<option value="${s}" ${s === c.segment ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>العرض المهتم به</label>
          <select class="select" name="offerId">
            <option value="">عام</option>
            ${offers.map((o) => `<option value="${o.id}" ${o.id === c.offerId ? 'selected' : ''}>${window.Utils.esc(o.name)}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>قيمة المبيعات (ج.م)</label>
          <input class="input" name="saleValue" type="number" min="0" value="${c.saleValue || 0}" />
        </div>
        <div class="form-field">
          <label>آخر تواصل</label>
          <input class="input" name="lastContact" type="date" value="${window.Utils.esc(c.lastContact || today)}" />
        </div>
        <div class="form-field">
          <label>موعد المتابعة القادمة</label>
          <input class="input" name="nextFollowUp" type="date" value="${window.Utils.esc(c.nextFollowUp || today)}" />
        </div>
        <div class="form-field full">
          <label>ملاحظات</label>
          <textarea class="textarea" name="notes" placeholder="أي تفاصيل مهمة للمتابعة وإعادة البيع...">${window.Utils.esc(c.notes || '')}</textarea>
        </div>
        <div class="form-field full modal-footer">
          <button type="button" class="btn btn-secondary" onclick="window.App.closeModal()">إلغاء</button>
          <button type="submit" class="btn btn-primary">حفظ العميل</button>
        </div>
      </form>
    `);
    document.getElementById('crmForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      data.saleValue = Number(data.saleValue) || 0;
      window.Store.update((s) => {
        if (existing) Object.assign(s.customers.find((x) => x.id === existing.id), data);
        else s.customers.unshift({ id: window.Utils.uid('c'), ...data });
      });
      window.App.closeModal();
      window.App.toast(existing ? 'تم تحديث بيانات العميل' : 'تمت إضافة العميل للـ CRM');
    });
  }
};

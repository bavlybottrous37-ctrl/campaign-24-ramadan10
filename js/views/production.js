/* ============================================================
   الإنتاج والمحتوى — ٨ فيديوهات + فيديو الافتتاح | عروض الريلز | ١٢–١٨ تصميم
   ============================================================ */

window.Views = window.Views || {};

window.Views.production = {
  title: 'الفيديوهات والعروض والتصاميم',
  subtitle: 'مخرجات الأسبوع الثاني: ٨ فيديوهات + فيديو الافتتاح، عروض الريلز، و١٢ إلى ١٨ تصميم',
  _tab: 'videos', // 'videos' | 'offers' | 'designs'

  render(container, st) {
    const k = window.Utils.computeKPIs(st);
    const designsCount = st.designs.length;
    const minT = 12, maxT = 18;
    const pctBar = Math.min(100, Math.round((designsCount / maxT) * 100));

    container.innerHTML = `
      <div class="stack">
        <!-- Summary Header -->
        <section class="grid grid-3">
          <div class="kpi-card">
            <div class="kpi-top"><span class="kpi-label">الفيديوهات (٨ ريلز + الافتتاح)</span><span class="badge badge-indigo">${k.videosReady} جاهز</span></div>
            <div class="kpi-value"><span class="bidi-num" dir="ltr">${k.videosShot} / ${Math.max(9, st.videos.length)}</span> <span class="fs-12 text-muted fw-700">تم تصويره</span></div>
            <div class="progress-track"><div class="progress-fill indigo" style="width:${Math.min(100, Math.round((k.videosShot / 9) * 100))}%"></div></div>
          </div>
          <div class="kpi-card">
            <div class="kpi-top"><span class="kpi-label">عروض الريلز النشطة والجاهزة</span><span class="badge badge-emerald">مربوطة بالـ CRM</span></div>
            <div class="kpi-value">${st.offers.length} <span class="fs-12 text-muted fw-700">عروض</span></div>
            <div class="kpi-foot"><span>إجمالي الاستخدامات المسجلة: ${st.offers.reduce((s, o) => s + (Number(o.redemptions) || 0), 0)}</span></div>
          </div>
          <div class="kpi-card">
            <div class="kpi-top"><span class="kpi-label">التصاميم (النطاق ١٢ إلى ١٨)</span><span class="badge ${designsCount >= 12 && designsCount <= 18 ? 'badge-emerald' : 'badge-amber'}">${designsCount >= 12 && designsCount <= 18 ? 'داخل الهدف ✓' : designsCount < 12 ? 'أقل من ١٢' : 'أعلى من ١٨'}</span></div>
            <div class="kpi-value">${designsCount} <span class="fs-12 text-muted fw-700">تصميم</span></div>
            <div class="progress-track"><div class="progress-fill" style="width:${pctBar}%"></div></div>
          </div>
        </section>

        <section class="card">
          <div class="row-between mb-16">
            <div class="tabs">
              <button class="tab-btn ${this._tab === 'videos' ? 'active' : ''}" data-tab="videos">الفيديوهات (${st.videos.length})</button>
              <button class="tab-btn ${this._tab === 'offers' ? 'active' : ''}" data-tab="offers">عروض الريلز (${st.offers.length})</button>
              <button class="tab-btn ${this._tab === 'designs' ? 'active' : ''}" data-tab="designs">التصاميم (${st.designs.length} / ١٢–١٨)</button>
            </div>

            <div class="row">
              ${this._tab === 'videos' ? `<button class="btn btn-primary btn-sm" id="addVideoBtn">+ إضافة فيديو</button>` : ''}
              ${this._tab === 'offers' ? `<button class="btn btn-primary btn-sm" id="addOfferBtn">+ إضافة عرض للريلز</button>` : ''}
              ${this._tab === 'designs' ? `<button class="btn btn-primary btn-sm" id="addDesignBtn">+ إضافة تصميم</button>` : ''}
            </div>
          </div>

          ${this._tab === 'videos' ? this.renderVideos(st) : ''}
          ${this._tab === 'offers' ? this.renderOffers(st) : ''}
          ${this._tab === 'designs' ? this.renderDesigns(st, designsCount, minT, maxT, pctBar) : ''}
        </section>
      </div>
    `;

    this.bindEvents(container, st);
  },

  renderVideos(st) {
    const offerName = (id) => (st.offers.find((o) => o.id === id)?.name || 'بدون عرض مرتبط');
    if (!st.videos.length) {
      return `<div class="empty-state"><strong>لا توجد فيديوهات بعد</strong><span>أضف فيديو الافتتاح و٨ فيديوهات ريلز.</span></div>`;
    }
    return `
      <div class="video-grid">
        ${st.videos.map((v) => `
          <div class="video-card ${v.type === 'افتتاح' ? 'opening' : ''}">
            <div class="row-between">
              <span class="badge ${v.type === 'افتتاح' ? 'badge-amber' : 'badge-indigo'}">${v.type === 'افتتاح' ? '★ فيديو الافتتاح' : 'فيديو ريلز'}</span>
              ${window.Utils.platformBadge(v.platform)}
            </div>
            <div class="fw-800" style="font-size:14.5px;line-height:1.35">${window.Utils.esc(v.title)}</div>
            ${v.hook ? `<div style="font-size:12px;background:var(--surface-2);padding:8px 10px;border-radius:9px;border-right:3px solid var(--primary)"><strong>الهوك:</strong> ${window.Utils.esc(v.hook)}</div>` : ''}
            <div class="fs-12 text-muted">🎁 ${window.Utils.esc(offerName(v.offerId))}</div>
            <div class="fs-12 text-muted">🎬 يوم التصوير: ${v.shootDay || 10}</div>
            ${v.notes ? `<div class="fs-11 text-muted">${window.Utils.esc(v.notes)}</div>` : ''}
            <div class="row-between" style="margin-top:auto;padding-top:8px;border-top:1px solid var(--border)">
              <select class="select" style="padding:4px 8px;font-size:12px" data-video-status="${v.id}">
                ${window.VIDEO_STATUSES.map((s) => `<option value="${s}" ${s === v.status ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
              <div class="row" style="gap:2px">
                <button class="btn btn-ghost btn-xs" data-edit-video="${v.id}">تعديل</button>
                <button class="btn btn-danger-ghost btn-xs" data-del-video="${v.id}">حذف</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  renderOffers(st) {
    if (!st.offers.length) {
      return `<div class="empty-state"><strong>لا توجد عروض للريلز حالياً</strong><span>أضف عروضاً مناسبة للريلز لربطها بالفيديوهات والتصاميم والـ CRM.</span></div>`;
    }
    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>العرض</th>
              <th>الكود</th>
              <th>السعر قبل / بعد</th>
              <th>الخصم</th>
              <th>المدة</th>
              <th>الـ CTA</th>
              <th>الاستخدامات</th>
              <th>الحالة</th>
              <th>إجراء</th>
            </tr>
          </thead>
          <tbody>
            ${st.offers.map((o) => `
              <tr>
                <td class="fw-700">${window.Utils.esc(o.name)}</td>
                <td><span class="badge badge-indigo">${window.Utils.esc(o.code || '—')}</span></td>
                <td class="nowrap">
                  <span class="text-muted" style="text-decoration:line-through;font-size:11.5px">${window.Utils.fmtMoney(o.priceBefore)}</span>
                  <strong class="text-emerald" style="margin-right:4px">${window.Utils.fmtMoney(o.priceAfter)}</strong>
                </td>
                <td><span class="badge badge-emerald">${window.Utils.esc(o.discount || '—')}</span></td>
                <td class="fs-12">${window.Utils.esc(o.duration || '—')}</td>
                <td class="fs-12 text-muted" style="max-width:180px">${window.Utils.esc(o.cta || '—')}</td>
                <td class="fw-800">${o.redemptions || 0}</td>
                <td>${window.Utils.statusBadge(o.status)}</td>
                <td class="nowrap">
                  <button class="btn btn-ghost btn-xs" data-edit-offer="${o.id}">تعديل</button>
                  <button class="btn btn-danger-ghost btn-xs" data-del-offer="${o.id}">حذف</button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  renderDesigns(st, count, minT, maxT, pctBar) {
    const offerName = (id) => (st.offers.find((o) => o.id === id)?.name || 'عام');
    const zoneStart = Math.round((minT / maxT) * 100);
    return `
      <div class="stack">
        <div style="padding:14px 16px;background:var(--surface-2);border:1px solid var(--border);border-radius:12px">
          <div class="row-between">
            <strong style="font-size:13.5px">مؤشر هدف التصاميم المطلوبة (١٢ إلى ١٨ تصميم بالعروض المجهزة)</strong>
            <span class="badge ${count >= 12 && count <= 18 ? 'badge-emerald' : 'badge-amber'}">${count} من ١٢–١٨</span>
          </div>
          <div class="range-meter">
            <div class="range-meter-zone" style="right:${zoneStart}%;left:0%"></div>
            <div class="range-meter-fill" style="width:${pctBar}%"></div>
          </div>
          <div class="range-ticks">
            <span>٠</span>
            <span>٦</span>
            <span style="color:var(--primary)">١٢ (الحد الأدنى)</span>
            <span style="color:var(--primary)">١٨ (الحد الأعلى للخطة)</span>
          </div>
        </div>

        ${st.designs.length ? `
          <div class="video-grid">
            ${st.designs.map((d, idx) => `
              <div class="design-card">
                <div class="design-swatch" style="background:linear-gradient(135deg, ${window.Utils.esc(d.color || '#059669')}, #0f172a)">
                  <span>تصميم #${idx + 1}</span>
                  <span style="background:rgba(255,255,255,0.2);padding:2px 8px;border-radius:99px;font-size:11px">${window.Utils.esc(d.type)}</span>
                </div>
                <div class="design-body">
                  <div class="fw-800" style="font-size:13.5px">${window.Utils.esc(d.title)}</div>
                  <div class="fs-12 text-muted">🎁 ${window.Utils.esc(offerName(d.offerId))}</div>
                  <div class="row" style="gap:6px">
                    ${window.Utils.platformBadge(d.platform)}
                    <span class="badge badge-neutral">نشر يوم ${d.publishDay || 15}</span>
                  </div>
                  <div class="row-between" style="margin-top:auto;padding-top:8px;border-top:1px solid var(--border)">
                    <select class="select" style="padding:4px 8px;font-size:12px" data-design-status="${d.id}">
                      ${window.DESIGN_STATUSES.map((s) => `<option value="${s}" ${s === d.status ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                    <div class="row" style="gap:2px">
                      <button class="btn btn-ghost btn-xs" data-edit-design="${d.id}">تعديل</button>
                      <button class="btn btn-danger-ghost btn-xs" data-del-design="${d.id}">حذف</button>
                    </div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : `<div class="empty-state"><strong>لا توجد تصاميم مضافة</strong><span>أضف من ١٢ إلى ١٨ تصميم جاهز للنشر والمتابعة.</span></div>`}
      </div>
    `;
  },

  bindEvents(container, st) {
    container.querySelectorAll('[data-tab]').forEach((b) => {
      b.addEventListener('click', () => { this._tab = b.dataset.tab; this.render(container, st); });
    });

    container.querySelector('#addVideoBtn')?.addEventListener('click', () => this.openVideoModal());
    container.querySelector('#addOfferBtn')?.addEventListener('click', () => this.openOfferModal());
    container.querySelector('#addDesignBtn')?.addEventListener('click', () => this.openDesignModal());

    container.querySelectorAll('[data-video-status]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        window.Store.update((s) => {
          const v = s.videos.find((x) => x.id === sel.dataset.videoStatus);
          if (v) v.status = e.target.value;
        });
        window.App.toast('تم تحديث حالة الفيديو');
      });
    });
    container.querySelectorAll('[data-edit-video]').forEach((btn) => {
      btn.addEventListener('click', () => this.openVideoModal(st.videos.find((x) => x.id === btn.dataset.editVideo)));
    });
    container.querySelectorAll('[data-del-video]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!confirm('حذف هذا الفيديو؟')) return;
        window.Store.update((s) => { s.videos = s.videos.filter((x) => x.id !== btn.dataset.delVideo); });
        window.App.toast('تم حذف الفيديو');
      });
    });

    container.querySelectorAll('[data-edit-offer]').forEach((btn) => {
      btn.addEventListener('click', () => this.openOfferModal(st.offers.find((x) => x.id === btn.dataset.editOffer)));
    });
    container.querySelectorAll('[data-del-offer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!confirm('حذف هذا العرض؟')) return;
        window.Store.update((s) => { s.offers = s.offers.filter((x) => x.id !== btn.dataset.delOffer); });
        window.App.toast('تم حذف العرض');
      });
    });

    container.querySelectorAll('[data-design-status]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        window.Store.update((s) => {
          const d = s.designs.find((x) => x.id === sel.dataset.designStatus);
          if (d) d.status = e.target.value;
        });
        window.App.toast('تم تحديث حالة التصميم');
      });
    });
    container.querySelectorAll('[data-edit-design]').forEach((btn) => {
      btn.addEventListener('click', () => this.openDesignModal(st.designs.find((x) => x.id === btn.dataset.editDesign)));
    });
    container.querySelectorAll('[data-del-design]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!confirm('حذف هذا التصميم؟')) return;
        window.Store.update((s) => { s.designs = s.designs.filter((x) => x.id !== btn.dataset.delDesign); });
        window.App.toast('تم حذف التصميم');
      });
    });
  },

  openVideoModal(existing = null) {
    const offers = window.Store.get().offers;
    const v = existing || { type: 'ريلز', title: '', offerId: offers[0]?.id || '', platform: 'الجميع', shootDay: 10, status: 'فكرة', hook: '', notes: '' };
    window.App.openModal(existing ? 'تعديل الفيديو' : 'إضافة فيديو جديد', `
      <form id="videoForm" class="form-grid">
        <div class="form-field full">
          <label>عنوان الفيديو *</label>
          <input class="input" name="title" required value="${window.Utils.esc(v.title)}" />
        </div>
        <div class="form-field">
          <label>النوع</label>
          <select class="select" name="type">
            <option value="ريلز" ${v.type === 'ريلز' ? 'selected' : ''}>فيديو ريلز</option>
            <option value="افتتاح" ${v.type === 'افتتاح' ? 'selected' : ''}>فيديو الافتتاح الرسمي</option>
          </select>
        </div>
        <div class="form-field">
          <label>المنصة الأساسية</label>
          <select class="select" name="platform">
            ${['الجميع', 'فيسبوك', 'إنستجرام', 'تيكتوك'].map((p) => `<option value="${p}" ${p === v.platform ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>العرض المرتبط</label>
          <select class="select" name="offerId">
            <option value="">بدون عرض</option>
            ${offers.map((o) => `<option value="${o.id}" ${o.id === v.offerId ? 'selected' : ''}>${window.Utils.esc(o.name)}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>الحالة</label>
          <select class="select" name="status">
            ${window.VIDEO_STATUSES.map((s) => `<option value="${s}" ${s === v.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>يوم التصوير</label>
          <input class="input" name="shootDay" type="number" min="1" max="24" value="${v.shootDay || 10}" />
        </div>
        <div class="form-field full">
          <label>الهوك (أول ٣ ثوانٍ)</label>
          <input class="input" name="hook" value="${window.Utils.esc(v.hook || '')}" placeholder="جملة جذب الانتباه في بداية الريلز..." />
        </div>
        <div class="form-field full">
          <label>ملاحظات التصوير والمونتاج</label>
          <textarea class="textarea" name="notes">${window.Utils.esc(v.notes || '')}</textarea>
        </div>
        <div class="form-field full modal-footer">
          <button type="button" class="btn btn-secondary" onclick="window.App.closeModal()">إلغاء</button>
          <button type="submit" class="btn btn-primary">حفظ الفيديو</button>
        </div>
      </form>
    `);
    document.getElementById('videoForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      data.shootDay = Number(data.shootDay) || 10;
      window.Store.update((s) => {
        if (existing) Object.assign(s.videos.find((x) => x.id === existing.id), data);
        else s.videos.push({ id: window.Utils.uid('v'), ...data });
      });
      window.App.closeModal();
      window.App.toast('تم حفظ الفيديو');
    });
  },

  openOfferModal(existing = null) {
    const o = existing || { name: '', code: '', priceBefore: 0, priceAfter: 0, discount: '', duration: '', cta: '', redemptions: 0, status: 'نشط' };
    window.App.openModal(existing ? 'تعديل عرض الريلز' : 'إضافة عرض جديد للريلز', `
      <form id="offerForm" class="form-grid">
        <div class="form-field full">
          <label>اسم العرض *</label>
          <input class="input" name="name" required value="${window.Utils.esc(o.name)}" />
        </div>
        <div class="form-field">
          <label>كود التتبع</label>
          <input class="input" name="code" value="${window.Utils.esc(o.code || '')}" placeholder="OPEN25" />
        </div>
        <div class="form-field">
          <label>نسبة/قيمة الخصم</label>
          <input class="input" name="discount" value="${window.Utils.esc(o.discount || '')}" placeholder="25%" />
        </div>
        <div class="form-field">
          <label>السعر قبل (ج.م)</label>
          <input class="input" name="priceBefore" type="number" min="0" value="${o.priceBefore || 0}" />
        </div>
        <div class="form-field">
          <label>السعر بعد (ج.م)</label>
          <input class="input" name="priceAfter" type="number" min="0" value="${o.priceAfter || 0}" />
        </div>
        <div class="form-field">
          <label>مدة العرض</label>
          <input class="input" name="duration" value="${window.Utils.esc(o.duration || '')}" />
        </div>
        <div class="form-field">
          <label>عدد الاستخدامات / المبيعات</label>
          <input class="input" name="redemptions" type="number" min="0" value="${o.redemptions || 0}" />
        </div>
        <div class="form-field">
          <label>الحالة</label>
          <select class="select" name="status">
            ${['نشط', 'جاهز', 'مسودة', 'مغلق'].map((s) => `<option value="${s}" ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-field full">
          <label>الدعوة لاتخاذ إجراء (CTA)</label>
          <input class="input" name="cta" value="${window.Utils.esc(o.cta || '')}" placeholder="ابعت كلمة عرض في الرسائل..." />
        </div>
        <div class="form-field full modal-footer">
          <button type="button" class="btn btn-secondary" onclick="window.App.closeModal()">إلغاء</button>
          <button type="submit" class="btn btn-primary">حفظ العرض</button>
        </div>
      </form>
    `);
    document.getElementById('offerForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      data.priceBefore = Number(data.priceBefore) || 0;
      data.priceAfter = Number(data.priceAfter) || 0;
      data.redemptions = Number(data.redemptions) || 0;
      window.Store.update((s) => {
        if (existing) Object.assign(s.offers.find((x) => x.id === existing.id), data);
        else s.offers.push({ id: window.Utils.uid('o'), ...data });
      });
      window.App.closeModal();
      window.App.toast('تم حفظ العرض');
    });
  },

  openDesignModal(existing = null) {
    const offers = window.Store.get().offers;
    const d = existing || { title: '', type: 'بوست عرض', offerId: offers[0]?.id || '', platform: 'فيسبوك', publishDay: 15, status: 'مخطط', color: '#059669' };
    window.App.openModal(existing ? 'تعديل التصميم' : 'إضافة تصميم جديد', `
      <form id="designForm" class="form-grid">
        <div class="form-field full">
          <label>عنوان التصميم *</label>
          <input class="input" name="title" required value="${window.Utils.esc(d.title)}" />
        </div>
        <div class="form-field">
          <label>نوع التصميم</label>
          <select class="select" name="type">
            ${['بوست عرض', 'ستوري', 'كاروسيل', 'بنر إعلان'].map((t) => `<option value="${t}" ${t === d.type ? 'selected' : ''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>المنصة</label>
          <select class="select" name="platform">
            ${['الجميع', 'فيسبوك', 'إنستجرام', 'تيكتوك', 'واتساب'].map((p) => `<option value="${p}" ${p === d.platform ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>العرض المرتبط</label>
          <select class="select" name="offerId">
            <option value="">عام</option>
            ${offers.map((o) => `<option value="${o.id}" ${o.id === d.offerId ? 'selected' : ''}>${window.Utils.esc(o.name)}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>يوم النشر</label>
          <input class="input" name="publishDay" type="number" min="1" max="24" value="${d.publishDay || 15}" />
        </div>
        <div class="form-field">
          <label>الحالة</label>
          <select class="select" name="status">
            ${window.DESIGN_STATUSES.map((s) => `<option value="${s}" ${s === d.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>لون البطاقة</label>
          <input class="input" type="color" name="color" value="${window.Utils.esc(d.color || '#059669')}" style="height:38px;padding:3px" />
        </div>
        <div class="form-field full modal-footer">
          <button type="button" class="btn btn-secondary" onclick="window.App.closeModal()">إلغاء</button>
          <button type="submit" class="btn btn-primary">حفظ التصميم</button>
        </div>
      </form>
    `);
    document.getElementById('designForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      data.publishDay = Number(data.publishDay) || 15;
      window.Store.update((s) => {
        if (existing) Object.assign(s.designs.find((x) => x.id === existing.id), data);
        else s.designs.push({ id: window.Utils.uid('d'), ...data });
      });
      window.App.closeModal();
      window.App.toast('تم حفظ التصميم');
    });
  }
};

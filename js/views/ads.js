/* ============================================================
   الإعلانات الممولة — الأسبوع الثالث (فيسبوك / تيكتوك / إنستجرام)
   استهداف عملاء العاشر من رمضان وتحديثها بشكل دوري
   ============================================================ */

window.Views = window.Views || {};

window.Views.ads = {
  title: 'الإعلانات الممولة — الأسبوع الثالث',
  subtitle: 'إدارة وتحديث حملات فيسبوك وتيكتوك وإنستجرام لاستهداف عملاء العاشر من رمضان',

  render(container, st) {
    const k = window.Utils.computeKPIs(st);
    const t = st.targeting;

    container.innerHTML = `
      <div class="stack">
        <!-- Strict separation callout -->
        <div class="callout amber">
          <div>
            <strong>ملاحظة مالية مهمة: الميزانية الإعلانية منفصلة تماماً عن تكلفة التشغيل (${window.Utils.fmtMoney(k.fixedFee)})</strong>
            <span>الإنفاق الإعلاني الفعلي المسجل هنا يُدفع مباشرة للمنصات (فيسبوك / إنستجرام / تيكتوك) ويُحسب عائده بشكل مستقل.</span>
          </div>
        </div>

        <!-- Paid Ads KPIs -->
        <section class="grid grid-kpi">
          <div class="kpi-card">
            <span class="kpi-label">إجمالي الإنفاق / الميزانية</span>
            <div class="kpi-value">${window.Utils.fmtMoney(k.adSpend)}</div>
            <div class="progress-track"><div class="progress-fill sky" style="width:${k.adBudget ? Math.min(100, Math.round((k.adSpend / k.adBudget) * 100)) : 0}%"></div></div>
            <div class="kpi-foot"><span>المخصص: ${window.Utils.fmtMoney(k.adBudget)}</span></div>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">الوصول والنقرات</span>
            <div class="kpi-value">${window.Utils.fmtNum(k.adReach)}</div>
            <div class="kpi-foot"><span>${window.Utils.fmtNum(k.adClicks)} نقرة</span><span class="badge badge-sky">CTR ${k.ctr.toFixed(1)}%</span></div>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">العملاء المحتملين (Leads)</span>
            <div class="kpi-value">${k.adLeads}</div>
            <div class="kpi-foot"><span>CPL: ${window.Utils.fmtMoney(k.cpl)}</span></div>
          </div>
          <div class="kpi-card">
            <span class="kpi-label">المبيعات والإيرادات</span>
            <div class="kpi-value text-emerald">${window.Utils.fmtMoney(k.adRevenue)}</div>
            <div class="kpi-foot"><span>${k.adOrders} طلب • CPA ${window.Utils.fmtMoney(k.cpa)}</span><span class="badge badge-emerald">${k.roas.toFixed(1)}x</span></div>
          </div>
        </section>

        <!-- Campaigns Table -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">الحملات النشطة عبر المنصات الثلاث</h3>
              <p class="card-desc">قم بتحديث الأرقام دورياً لحساب تكلفة العميل (CPL) وتكلفة البيعة (CPA) والعائد (ROAS) تلقائياً</p>
            </div>
            <button class="btn btn-primary btn-sm" id="addCampaignBtn">+ إضافة حملة إعلانية</button>
          </div>
          ${st.campaigns.length ? `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>المنصة</th>
                    <th>اسم الحملة والهدف</th>
                    <th>الإنفاق / الميزانية</th>
                    <th>الوصول / CTR</th>
                    <th>العملاء (CPL)</th>
                    <th>المبيعات (CPA)</th>
                    <th>الإيرادات (ROAS)</th>
                    <th>آخر تحديث</th>
                    <th>الحالة</th>
                    <th>إجراء</th>
                  </tr>
                </thead>
                <tbody>
                  ${st.campaigns.map((c) => {
                    const cpl = c.leads > 0 ? c.spend / c.leads : 0;
                    const cpa = c.orders > 0 ? c.spend / c.orders : 0;
                    const ctr = c.reach > 0 ? (c.clicks / c.reach) * 100 : 0;
                    const roas = c.spend > 0 ? c.revenue / c.spend : 0;
                    return `
                      <tr>
                        <td>${window.Utils.platformBadge(c.platform)}</td>
                        <td>
                          <div class="fw-700">${window.Utils.esc(c.name)}</div>
                          <div class="fs-11 text-muted">${window.Utils.esc(c.objective)}</div>
                        </td>
                        <td class="nowrap">
                          <strong>${window.Utils.fmtMoney(c.spend)}</strong>
                          <div class="fs-11 text-muted">من ${window.Utils.fmtMoney(c.budget)}</div>
                        </td>
                        <td class="nowrap">
                          ${window.Utils.fmtNum(c.reach)}
                          <div class="fs-11 text-muted">CTR ${ctr.toFixed(1)}%</div>
                        </td>
                        <td class="nowrap">
                          <strong>${c.leads}</strong>
                          <div class="fs-11 text-muted">${window.Utils.fmtMoney(cpl)}</div>
                        </td>
                        <td class="nowrap">
                          <strong>${c.orders}</strong>
                          <div class="fs-11 text-muted">${window.Utils.fmtMoney(cpa)}</div>
                        </td>
                        <td class="nowrap">
                          <strong class="text-emerald">${window.Utils.fmtMoney(c.revenue)}</strong>
                          <div class="fs-11 fw-700">${roas.toFixed(1)}x</div>
                        </td>
                        <td class="nowrap fs-12 text-muted">${window.Utils.esc(c.lastUpdated || '—')}</td>
                        <td>${window.Utils.statusBadge(c.status)}</td>
                        <td class="nowrap">
                          <button class="btn btn-ghost btn-xs" data-edit-ad="${c.id}">تحديث</button>
                          <button class="btn btn-danger-ghost btn-xs" data-del-ad="${c.id}">حذف</button>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          ` : `<div class="empty-state"><strong>لا توجد حملات مسجلة</strong><span>أضف حملات فيسبوك وتيكتوك وإنستجرام لبدء المتابعة.</span></div>`}
        </section>

        <!-- Channel Comparison + 10th of Ramadan Targeting Card -->
        <section class="grid grid-split">
          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">مقارنة أداء فيسبوك وتيكتوك وإنستجرام</h3>
                <p class="card-desc">تحليل مباشر لتوجيه الميزانية نحو المنصة الأعلى عائداً</p>
              </div>
            </div>
            ${window.Charts.channelBars(k.channels)}
          </div>

          <div class="card">
            <div class="card-header">
              <div>
                <h3 class="card-title">إعدادات استهداف العاشر من رمضان</h3>
                <p class="card-desc">📍 النطاق الجغرافي: ${window.Utils.esc(t.city)} (${t.radiusKm} كم) • العمر ${t.ageMin}–${t.ageMax}</p>
              </div>
              <button class="btn btn-secondary btn-xs" id="editTargetingBtn">تعديل</button>
            </div>
            <div class="stack-sm">
              ${t.zones.map((z, idx) => `
                <label class="check-item" style="cursor:pointer">
                  <input type="checkbox" ${z.checked ? 'checked' : ''} data-zone-idx="${idx}" style="accent-color:var(--primary);width:16px;height:16px" />
                  <span>${window.Utils.esc(z.name)}</span>
                </label>
              `).join('')}
            </div>
            <div class="divider"></div>
            <div class="fs-12 fw-700 mb-12" style="margin-bottom:6px">أوقات الذروة: <span class="text-emerald">${window.Utils.esc(t.peakHours)}</span></div>
            <div class="tag-list">
              ${(t.interests || []).map((i, idx) => `
                <span class="tag-chip">${window.Utils.esc(i)}<button data-del-int="${idx}" title="حذف">×</button></span>
              `).join('')}
            </div>
            <form id="addInterestForm" class="row mt-12" style="gap:6px">
              <input class="input" id="interestInput" placeholder="أضف اهتماماً أو شريحة جديدة..." style="flex:1;padding:6px 10px" />
              <button class="btn btn-secondary btn-sm" type="submit">إضافة</button>
            </form>
          </div>
        </section>

        <!-- Periodic Optimization Log -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">سجل التحديثات والتحسينات الدورية للإعلانات</h3>
              <p class="card-desc">توثيق كل تعديل دوري (إيقاف إعلان ضعيف، زيادة ميزانية، تغيير هوك، تضييق استهداف)</p>
            </div>
          </div>
          <form id="adLogForm" class="filter-bar mb-16">
            <select class="select" name="platform">
              <option value="فيسبوك">فيسبوك</option>
              <option value="إنستجرام">إنستجرام</option>
              <option value="تيكتوك">تيكتوك</option>
              <option value="الجميع">كل المنصات</option>
            </select>
            <input class="input" name="action" required placeholder="مثال: رفع ميزانية ريلز الافتتاح +٢٥٪ بعد انخفاض CPL..." style="flex:1;min-width:240px" />
            <button class="btn btn-primary btn-sm" type="submit">تسجيل التحديث</button>
          </form>
          <div class="stack-sm">
            ${st.adLogs.length ? st.adLogs.map((l) => `
              <div class="row-between" style="padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2)">
                <div class="row" style="gap:10px">
                  ${window.Utils.platformBadge(l.platform)}
                  <span style="font-size:13px">${window.Utils.esc(l.action)}</span>
                </div>
                <div class="row" style="gap:8px">
                  <span class="fs-11 text-muted nowrap">${window.Utils.esc(l.date)}</span>
                  <button class="btn btn-danger-ghost btn-xs" data-del-log="${l.id}">حذف</button>
                </div>
              </div>
            `).join('') : `<div class="fs-12 text-muted">لا توجد تحديثات مسجلة بعد.</div>`}
          </div>
        </section>
      </div>
    `;

    this.bindEvents(container, st);
  },

  bindEvents(container, st) {
    container.querySelector('#addCampaignBtn')?.addEventListener('click', () => this.openCampaignModal());
    container.querySelectorAll('[data-edit-ad]').forEach((b) => {
      b.addEventListener('click', () => this.openCampaignModal(st.campaigns.find((x) => x.id === b.dataset.editAd)));
    });
    container.querySelectorAll('[data-del-ad]').forEach((b) => {
      b.addEventListener('click', () => {
        if (!confirm('حذف هذه الحملة؟')) return;
        window.Store.update((s) => { s.campaigns = s.campaigns.filter((x) => x.id !== b.dataset.delAd); });
        window.App.toast('تم حذف الحملة');
      });
    });
    container.querySelectorAll('[data-zone-idx]').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const idx = Number(chk.dataset.zoneIdx);
        window.Store.update((s) => { s.targeting.zones[idx].checked = e.target.checked; });
      });
    });
    container.querySelectorAll('[data-del-int]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.delInt);
        window.Store.update((s) => { s.targeting.interests.splice(idx, 1); });
      });
    });
    container.querySelector('#addInterestForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const inp = container.querySelector('#interestInput');
      const val = inp.value.trim();
      if (!val) return;
      window.Store.update((s) => { s.targeting.interests.push(val); });
      window.App.toast('تمت إضافة الاهتمام');
    });
    container.querySelector('#editTargetingBtn')?.addEventListener('click', () => this.openTargetingModal());
    container.querySelector('#adLogForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.Store.update((s) => {
        s.adLogs.unshift({
          id: window.Utils.uid('log'),
          date: new Date().toISOString().slice(0, 10),
          platform: fd.get('platform'),
          action: fd.get('action').trim()
        });
      });
      window.App.toast('تم تسجيل التحديث الدوري للإعلانات');
    });
    container.querySelectorAll('[data-del-log]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.Store.update((s) => { s.adLogs = s.adLogs.filter((l) => l.id !== btn.dataset.delLog); });
      });
    });
  },

  openCampaignModal(existing = null) {
    const today = new Date().toISOString().slice(0, 10);
    const c = existing || {
      platform: 'فيسبوك', name: '', objective: 'رسائل',
      budget: 2000, spend: 0, reach: 0, clicks: 0, leads: 0, orders: 0, revenue: 0,
      lastUpdated: today, status: 'نشط', notes: ''
    };
    window.App.openModal(existing ? 'تحديث بيانات الحملة الإعلانية' : 'إضافة حملة إعلانية جديدة', `
      <form id="adForm" class="form-grid">
        <div class="form-field full">
          <label>اسم الحملة *</label>
          <input class="input" name="name" required value="${window.Utils.esc(c.name)}" />
        </div>
        <div class="form-field">
          <label>المنصة</label>
          <select class="select" name="platform">
            ${['فيسبوك', 'إنستجرام', 'تيكتوك'].map((p) => `<option value="${p}" ${p === c.platform ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>الهدف</label>
          <select class="select" name="objective">
            ${['رسائل', 'مبيعات', 'تفاعل ومشاهدات', 'إعادة تسويق', 'زيارات'].map((o) => `<option value="${o}" ${o === c.objective ? 'selected' : ''}>${o}</option>`).join('')}
          </select>
        </div>
        <div class="form-field"><label>الميزانية المحددة (ج.م)</label><input class="input" type="number" min="0" name="budget" value="${c.budget}" /></div>
        <div class="form-field"><label>المصروف الفعلي (ج.م)</label><input class="input" type="number" min="0" name="spend" value="${c.spend}" /></div>
        <div class="form-field"><label>الوصول (Reach)</label><input class="input" type="number" min="0" name="reach" value="${c.reach}" /></div>
        <div class="form-field"><label>النقرات (Clicks)</label><input class="input" type="number" min="0" name="clicks" value="${c.clicks}" /></div>
        <div class="form-field"><label>العملاء / الرسائل (Leads)</label><input class="input" type="number" min="0" name="leads" value="${c.leads}" /></div>
        <div class="form-field"><label>عدد المبيعات / الطلبات</label><input class="input" type="number" min="0" name="orders" value="${c.orders}" /></div>
        <div class="form-field"><label>إجمالي الإيرادات (ج.م)</label><input class="input" type="number" min="0" name="revenue" value="${c.revenue}" /></div>
        <div class="form-field">
          <label>الحالة</label>
          <select class="select" name="status">
            ${['نشط', 'متوقف مؤقتاً', 'مكتمل', 'مسودة'].map((s) => `<option value="${s}" ${s === c.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-field full">
          <label>ملاحظات الأداء والتحسين</label>
          <textarea class="textarea" name="notes">${window.Utils.esc(c.notes || '')}</textarea>
        </div>
        <div class="form-field full modal-footer">
          <button type="button" class="btn btn-secondary" onclick="window.App.closeModal()">إلغاء</button>
          <button type="submit" class="btn btn-primary">حفظ الحملة</button>
        </div>
      </form>
    `);
    document.getElementById('adForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = Object.fromEntries(fd.entries());
      ['budget', 'spend', 'reach', 'clicks', 'leads', 'orders', 'revenue'].forEach((f) => { data[f] = Number(data[f]) || 0; });
      data.lastUpdated = today;
      window.Store.update((s) => {
        if (existing) Object.assign(s.campaigns.find((x) => x.id === existing.id), data);
        else s.campaigns.push({ id: window.Utils.uid('ad'), ...data });
      });
      window.App.closeModal();
      window.App.toast('تم حفظ بيانات الحملة وتحديث المؤشرات');
    });
  },

  openTargetingModal() {
    const t = window.Store.get().targeting;
    window.App.openModal('تعديل إعدادات استهداف العاشر من رمضان', `
      <form id="targForm" class="form-grid">
        <div class="form-field"><label>المدينة</label><input class="input" name="city" value="${window.Utils.esc(t.city)}" /></div>
        <div class="form-field"><label>نطاق الاستهداف (كم)</label><input class="input" type="number" name="radiusKm" value="${t.radiusKm}" /></div>
        <div class="form-field"><label>العمر من</label><input class="input" type="number" name="ageMin" value="${t.ageMin}" /></div>
        <div class="form-field"><label>العمر إلى</label><input class="input" type="number" name="ageMax" value="${t.ageMax}" /></div>
        <div class="form-field full"><label>أوقات الذروة</label><input class="input" name="peakHours" value="${window.Utils.esc(t.peakHours)}" /></div>
        <div class="form-field full modal-footer">
          <button type="button" class="btn btn-secondary" onclick="window.App.closeModal()">إلغاء</button>
          <button type="submit" class="btn btn-primary">حفظ الاستهداف</button>
        </div>
      </form>
    `);
    document.getElementById('targForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.Store.update((s) => {
        s.targeting.city = fd.get('city').trim();
        s.targeting.radiusKm = Number(fd.get('radiusKm')) || 12;
        s.targeting.ageMin = Number(fd.get('ageMin')) || 18;
        s.targeting.ageMax = Number(fd.get('ageMax')) || 50;
        s.targeting.peakHours = fd.get('peakHours').trim();
      });
      window.App.closeModal();
      window.App.toast('تم تحديث إعدادات الاستهداف');
    });
  }
};

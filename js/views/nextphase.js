/* ============================================================
   الخطة القادمة — ويبسايت + الترويج له + الشحن لجميع محافظات الجمهورية
   ============================================================ */

window.Views = window.Views || {};

window.Views.nextphase = {
  title: 'الخطة القادمة: الويبسايت والشحن للجمهورية',
  subtitle: 'خارطة طريق التوسع بعد إتمام حملة الـ ٢٤ يوم في العاشر من رمضان',

  render(container, st) {
    const np = st.nextPhase;
    const k = window.Utils.computeKPIs(st);

    container.innerHTML = `
      <div class="stack">
        <!-- Overview Header -->
        <section class="hero-banner" style="background:linear-gradient(135deg, #0f172a 0%, #312e81 55%, #0e7490 100%)">
          <div style="position:relative;z-index:1;max-width:650px">
            <span class="hero-eyebrow">المرحلة الثانية — التوسع</span>
            <h2 class="hero-title">إطلاق الويبسايت والترويج له والشحن للجمهورية</h2>
            <div class="hero-meta">
              <span>⏱ المدة المقترحة: <strong>${window.Utils.esc(np.targetDuration)}</strong></span>
              <span>💰 ميزانية تقديرية: <strong>${window.Utils.fmtMoney(np.estimatedBudget)}</strong></span>
              <span>📦 نطاقات الشحن المفعّلة: <strong>${np.shippingZones.filter((z) => z.active).length} / ${np.shippingZones.length}</strong></span>
            </div>
          </div>
          <div class="hero-day-control" style="position:relative;z-index:1;text-align:center">
            <div class="fs-12" style="color:#cbd5e1;margin-bottom:4px">جاهزية المرحلة القادمة</div>
            <div style="font-size:32px;font-weight:800;color:#6ee7b7">${k.npPct}%</div>
            <div class="progress-track" style="background:rgba(255,255,255,0.16);margin-top:6px"><div class="progress-fill" style="width:${k.npPct}%"></div></div>
            <div class="fs-11" style="color:#e2e8f0;margin-top:6px">${k.npDone} من ${k.npTotal} خطوة مكتملة</div>
          </div>
        </section>

        <!-- 3 Tracks -->
        <section class="grid grid-3">
          ${np.tracks.map((tr) => {
            const done = tr.items.filter((i) => i.done).length;
            const pct = tr.items.length ? Math.round((done / tr.items.length) * 100) : 0;
            return `
              <div class="card" style="display:flex;flex-direction:column;gap:12px">
                <div>
                  <div class="row-between">
                    <span class="badge badge-${tr.color}">${done}/${tr.items.length} خطوة</span>
                    <span class="fw-800 fs-12">${pct}%</span>
                  </div>
                  <h3 class="card-title" style="margin-top:8px">${window.Utils.esc(tr.title)}</h3>
                  <p class="card-desc">${window.Utils.esc(tr.desc)}</p>
                  <div class="progress-track" style="height:6px;margin-top:8px">
                    <div class="progress-fill ${tr.color === 'emerald' ? '' : tr.color}" style="width:${pct}%"></div>
                  </div>
                </div>
                <div class="stack-sm">
                  ${tr.items.map((item) => `
                    <label class="check-item ${item.done ? 'done' : ''}" style="cursor:pointer">
                      <input type="checkbox" ${item.done ? 'checked' : ''} data-np-track="${tr.id}" data-np-item="${item.id}" style="accent-color:var(--primary);width:16px;height:16px;flex-shrink:0" />
                      <span>${window.Utils.esc(item.text)}</span>
                    </label>
                  `).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </section>

        <!-- Nationwide Shipping Matrix -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">مصفوفة الشحن والتوسع لجميع محافظات الجمهورية</h3>
              <p class="card-desc">حدد أولويات التوسع وتكلفة الشحن ومدة التوصيل المتوقعة لكل منطقة</p>
            </div>
            <button class="btn btn-primary btn-sm" id="addZoneBtn">+ إضافة منطقة شحن</button>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>مفعّل</th>
                  <th>المحافظة / المنطقة</th>
                  <th>سعر الشحن المقترح</th>
                  <th>مدة التوصيل (SLA)</th>
                  <th>أولوية التوسع</th>
                  <th>إجراء</th>
                </tr>
              </thead>
              <tbody>
                ${np.shippingZones.map((z) => `
                  <tr>
                    <td><input type="checkbox" ${z.active ? 'checked' : ''} data-sz-toggle="${z.id}" style="accent-color:var(--primary);width:17px;height:17px;cursor:pointer" /></td>
                    <td class="fw-700">${window.Utils.esc(z.region)}</td>
                    <td class="nowrap">${window.Utils.fmtMoney(z.fee)}</td>
                    <td class="nowrap fs-12">${window.Utils.esc(z.sla)}</td>
                    <td><span class="badge ${z.active ? 'badge-emerald' : 'badge-neutral'}">${window.Utils.esc(z.priority)}</span></td>
                    <td class="nowrap">
                      <button class="btn btn-ghost btn-xs" data-edit-sz="${z.id}">تعديل</button>
                      <button class="btn btn-danger-ghost btn-xs" data-del-sz="${z.id}">حذف</button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>

        <!-- Phase 2 Budget Quick Settings -->
        <section class="card">
          <form id="npSettingsForm" class="filter-bar">
            <div class="form-field">
              <label>الميزانية التقديرية للمرحلة القادمة (ج.م)</label>
              <input class="input" type="number" name="estimatedBudget" min="0" value="${np.estimatedBudget}" />
            </div>
            <div class="form-field">
              <label>المدة المقترحة للتنفيذ</label>
              <input class="input" name="targetDuration" value="${window.Utils.esc(np.targetDuration)}" />
            </div>
            <button class="btn btn-primary btn-sm" type="submit" style="margin-top:20px">حفظ الإعدادات</button>
          </form>
        </section>
      </div>
    `;

    container.querySelectorAll('[data-np-item]').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        window.Store.update((s) => {
          const tr = s.nextPhase.tracks.find((t) => t.id === chk.dataset.npTrack);
          const it = tr?.items.find((i) => i.id === chk.dataset.npItem);
          if (it) it.done = e.target.checked;
        });
      });
    });

    container.querySelectorAll('[data-sz-toggle]').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        window.Store.update((s) => {
          const z = s.nextPhase.shippingZones.find((x) => x.id === chk.dataset.szToggle);
          if (z) z.active = e.target.checked;
        });
      });
    });

    container.querySelector('#addZoneBtn')?.addEventListener('click', () => this.openZoneModal());
    container.querySelectorAll('[data-edit-sz]').forEach((b) => {
      b.addEventListener('click', () => this.openZoneModal(np.shippingZones.find((x) => x.id === b.dataset.editSz)));
    });
    container.querySelectorAll('[data-del-sz]').forEach((b) => {
      b.addEventListener('click', () => {
        window.Store.update((s) => {
          s.nextPhase.shippingZones = s.nextPhase.shippingZones.filter((x) => x.id !== b.dataset.delSz);
        });
      });
    });

    container.querySelector('#npSettingsForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      window.Store.update((s) => {
        s.nextPhase.estimatedBudget = Number(fd.get('estimatedBudget')) || 0;
        s.nextPhase.targetDuration = fd.get('targetDuration').trim();
      });
      window.App.toast('تم حفظ إعدادات المرحلة القادمة');
    });
  },

  openZoneModal(existing = null) {
    const z = existing || { region: '', fee: 60, sla: '٢–٣ أيام عمل', priority: 'الأولوية ٢', active: false };
    window.App.openModal(existing ? 'تعديل منطقة الشحن' : 'إضافة منطقة شحن جديدة', `
      <form id="szForm" class="form-grid">
        <div class="form-field full"><label>المحافظة / المنطقة *</label><input class="input" name="region" required value="${window.Utils.esc(z.region)}" /></div>
        <div class="form-field"><label>سعر الشحن (ج.م)</label><input class="input" type="number" name="fee" min="0" value="${z.fee}" /></div>
        <div class="form-field"><label>مدة التوصيل</label><input class="input" name="sla" value="${window.Utils.esc(z.sla)}" /></div>
        <div class="form-field full"><label>الأولوية</label><input class="input" name="priority" value="${window.Utils.esc(z.priority)}" /></div>
        <div class="form-field full modal-footer">
          <button type="button" class="btn btn-secondary" onclick="window.App.closeModal()">إلغاء</button>
          <button type="submit" class="btn btn-primary">حفظ</button>
        </div>
      </form>
    `);
    document.getElementById('szForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const data = {
        region: fd.get('region').trim(),
        fee: Number(fd.get('fee')) || 0,
        sla: fd.get('sla').trim(),
        priority: fd.get('priority').trim(),
        active: existing ? existing.active : false
      };
      window.Store.update((s) => {
        if (existing) Object.assign(s.nextPhase.shippingZones.find((x) => x.id === existing.id), data);
        else s.nextPhase.shippingZones.push({ id: window.Utils.uid('sz'), ...data });
      });
      window.App.closeModal();
      window.App.toast('تم حفظ منطقة الشحن');
    });
  }
};

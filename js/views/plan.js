/* ============================================================
   خطة ٢٤ يوم — شريط الأيام + عرض القائمة / كانبان + CRUD المهام
   ============================================================ */

window.Views = window.Views || {};

window.Views.plan = {
  title: 'خطة تشغيل ٢٤ يوم',
  subtitle: 'إدارة المهام اليومية مقسمة على الأسابيع الثلاثة وآخر ٣ أيام',
  _phaseFilter: 'all',
  _statusFilter: 'all',
  _dayFilter: null,
  _search: '',
  _mode: 'list', // 'list' | 'kanban'

  render(container, st) {
    const filtered = st.tasks.filter((t) => {
      if (this._phaseFilter !== 'all' && t.phase !== this._phaseFilter) return false;
      if (this._statusFilter !== 'all' && t.status !== this._statusFilter) return false;
      if (this._dayFilter !== null && Number(t.day) !== this._dayFilter) return false;
      if (this._search.trim()) {
        const q = this._search.trim().toLowerCase();
        if (!(t.title + ' ' + (t.owner || '') + ' ' + (t.notes || '')).toLowerCase().includes(q)) return false;
      }
      return true;
    }).sort((a, b) => a.day - b.day);

    const k = window.Utils.computeKPIs(st);

    container.innerHTML = `
      <div class="stack">
        <!-- 24-Day Clickable Calendar Strip -->
        <section class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">شريط أيام التشغيل (١ إلى ٢٤)</h3>
              <p class="card-desc">اضغط على أي يوم لتصفية مهامه${this._dayFilter ? ` — يتم عرض <strong>اليوم ${this._dayFilter}</strong>` : ''}</p>
            </div>
            <div class="row">
              ${this._dayFilter !== null ? `<button class="btn btn-secondary btn-xs" id="clearDayFilter">إلغاء تحديد اليوم</button>` : ''}
              <button class="btn btn-primary btn-sm" id="addTaskBtn">+ إضافة مهمة</button>
            </div>
          </div>
          <div class="day-strip">
            ${Array.from({ length: 24 }, (_, i) => {
              const d = i + 1;
              const dayTasks = st.tasks.filter((t) => Number(t.day) === d);
              const done = dayTasks.filter((t) => t.status === 'مكتمل').length;
              const allDone = dayTasks.length > 0 && done === dayTasks.length;
              const isCur = d === Number(st.meta.currentDay);
              const isSel = this._dayFilter === d;
              return `
                <button class="day-cell ${isCur ? 'active' : ''} ${isSel ? 'selected' : ''} ${allDone ? 'done-all' : ''}" data-day="${d}" title="يوم ${d}: ${done}/${dayTasks.length} مكتمل">
                  <div class="day-cell-num">${d}</div>
                  <div class="day-cell-sub">${dayTasks.length ? `${done}/${dayTasks.length}` : '—'}</div>
                </button>
              `;
            }).join('')}
          </div>
        </section>

        <!-- Phase pills + Filters + View Mode -->
        <section class="card">
          <div class="row-between mb-16">
            <div class="tabs">
              <button class="tab-btn ${this._phaseFilter === 'all' ? 'active' : ''}" data-phase="all">الكل (${st.tasks.length})</button>
              ${k.phaseStats.map((p) => `
                <button class="tab-btn ${this._phaseFilter === p.id ? 'active' : ''}" data-phase="${p.id}">${p.short} (${p.done}/${p.total})</button>
              `).join('')}
            </div>

            <div class="tabs">
              <button class="tab-btn ${this._mode === 'list' ? 'active' : ''}" data-mode="list">قائمة</button>
              <button class="tab-btn ${this._mode === 'kanban' ? 'active' : ''}" data-mode="kanban">كانبان</button>
            </div>
          </div>

          <div class="filter-bar mb-16">
            <input type="search" class="input search-input" id="planSearch" placeholder="ابحث في المهام أو المسؤول..." value="${window.Utils.esc(this._search)}" />
            <select class="select" id="planStatusFilter">
              <option value="all" ${this._statusFilter === 'all' ? 'selected' : ''}>كل الحالات</option>
              <option value="لم يبدأ" ${this._statusFilter === 'لم يبدأ' ? 'selected' : ''}>لم يبدأ</option>
              <option value="قيد التنفيذ" ${this._statusFilter === 'قيد التنفيذ' ? 'selected' : ''}>قيد التنفيذ</option>
              <option value="مكتمل" ${this._statusFilter === 'مكتمل' ? 'selected' : ''}>مكتمل</option>
              <option value="مراجعة" ${this._statusFilter === 'مراجعة' ? 'selected' : ''}>مراجعة</option>
            </select>
            <span class="text-muted fs-12">${filtered.length} مهمة ظاهرة</span>
          </div>

          ${this._mode === 'list' ? this.renderList(filtered) : this.renderKanban(filtered)}
        </section>
      </div>
    `;

    this.bindEvents(container, st);
  },

  renderList(tasks) {
    if (!tasks.length) {
      return `<div class="empty-state"><strong>لا توجد مهام مطابقة للبحث</strong><span>غيّر الفلتر أو أضف مهمة جديدة.</span></div>`;
    }
    const groups = window.PHASES.map((p) => ({
      phase: p,
      items: tasks.filter((t) => t.phase === p.id)
    })).filter((g) => g.items.length > 0);

    return `
      <div class="stack">
        ${groups.map((g) => `
          <div>
            <div class="row-between" style="margin-bottom:8px;padding:6px 10px;border-radius:9px;background:var(--surface-2);border-right:4px solid ${g.phase.hex}">
              <div>
                <strong style="font-size:13.5px">${g.phase.short}: ${window.Utils.esc(g.phase.name)}</strong>
                <span class="text-muted fs-12" style="margin-right:8px">(${g.phase.dayLabel})</span>
              </div>
              <span class="fs-12 fw-700" style="color:${g.phase.hex}">${g.items.filter((i) => i.status === 'مكتمل').length}/${g.items.length} مكتمل</span>
            </div>
            <div class="stack-sm">
              ${g.items.map((t) => `
                <div class="task-row ${t.status === 'مكتمل' ? 'done' : ''}">
                  <button class="task-check ${t.status === 'مكتمل' ? 'checked' : ''}" data-toggle="${t.id}" aria-label="تبديل الإنجاز">
                    ${t.status === 'مكتمل' ? '✓' : ''}
                  </button>
                  <div class="task-body">
                    <div class="task-title">${window.Utils.esc(t.title)}</div>
                    ${t.notes ? `<div class="fs-12 text-muted" style="margin-bottom:4px">${window.Utils.esc(t.notes)}</div>` : ''}
                    <div class="task-meta">
                      <span class="badge badge-neutral">يوم ${t.day}</span>
                      <span>👤 ${window.Utils.esc(t.owner || 'غير محدد')}</span>
                      ${window.Utils.statusBadge(t.status)}
                      ${t.priority === 'عالية' ? window.Utils.statusBadge('عالية') : ''}
                    </div>
                  </div>
                  <div class="row" style="gap:4px;flex-shrink:0">
                    <button class="btn btn-ghost btn-xs" data-edit="${t.id}">تعديل</button>
                    <button class="btn btn-danger-ghost btn-xs" data-del="${t.id}">حذف</button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  renderKanban(tasks) {
    const cols = ['لم يبدأ', 'قيد التنفيذ', 'مراجعة', 'مكتمل'];
    const colors = { 'لم يبدأ': '#64748b', 'قيد التنفيذ': '#0284c7', 'مراجعة': '#d97706', 'مكتمل': '#059669' };
    return `
      <div class="kanban-grid">
        ${cols.map((status) => {
          const items = tasks.filter((t) => t.status === status);
          return `
            <div class="kanban-col">
              <div class="kanban-col-head" style="border-bottom-color:${colors[status]}">
                <span>${status}</span>
                <span class="badge badge-neutral">${items.length}</span>
              </div>
              ${items.length ? items.map((t) => `
                <div class="kanban-card">
                  <div class="fs-11 text-muted mb-12" style="margin-bottom:4px">يوم ${t.day} • ${window.Utils.getPhaseByDay(t.day).short}</div>
                  <div class="fw-700" style="font-size:13px;margin-bottom:6px">${window.Utils.esc(t.title)}</div>
                  <div class="fs-11 text-muted" style="margin-bottom:8px">👤 ${window.Utils.esc(t.owner || '—')}</div>
                  <div class="row-between">
                    <select class="select" style="padding:3px 6px;font-size:11px" data-quick-status="${t.id}">
                      ${cols.map((c) => `<option value="${c}" ${c === t.status ? 'selected' : ''}>${c}</option>`).join('')}
                    </select>
                    <button class="btn btn-ghost btn-xs" data-edit="${t.id}">تعديل</button>
                  </div>
                </div>
              `).join('') : `<div class="fs-12 text-muted" style="text-align:center;padding:18px 0">لا توجد مهام</div>`}
            </div>
          `;
        }).join('')}
      </div>
    `;
  },

  bindEvents(container, st) {
    container.querySelectorAll('[data-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const d = Number(btn.dataset.day);
        this._dayFilter = this._dayFilter === d ? null : d;
        this.render(container, st);
      });
    });
    container.querySelector('#clearDayFilter')?.addEventListener('click', () => {
      this._dayFilter = null;
      this.render(container, st);
    });
    container.querySelectorAll('[data-phase]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._phaseFilter = btn.dataset.phase;
        this.render(container, st);
      });
    });
    container.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this._mode = btn.dataset.mode;
        this.render(container, st);
      });
    });
    container.querySelector('#planSearch')?.addEventListener('input', (e) => {
      this._search = e.target.value;
      const pos = e.target.selectionStart;
      this.render(container, st);
      const inp = container.querySelector('#planSearch');
      if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
    });
    container.querySelector('#planStatusFilter')?.addEventListener('change', (e) => {
      this._statusFilter = e.target.value;
      this.render(container, st);
    });
    container.querySelector('#addTaskBtn')?.addEventListener('click', () => this.openTaskModal());
    container.querySelectorAll('[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        window.Store.update((s) => {
          const t = s.tasks.find((x) => x.id === btn.dataset.toggle);
          if (t) t.status = t.status === 'مكتمل' ? 'قيد التنفيذ' : 'مكتمل';
        });
      });
    });
    container.querySelectorAll('[data-quick-status]').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        window.Store.update((s) => {
          const t = s.tasks.find((x) => x.id === sel.dataset.quickStatus);
          if (t) t.status = e.target.value;
        });
        window.App.toast('تم تحديث حالة المهمة');
      });
    });
    container.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = st.tasks.find((x) => x.id === btn.dataset.edit);
        if (t) this.openTaskModal(t);
      });
    });
    container.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!confirm('هل تريد حذف هذه المهمة؟')) return;
        window.Store.update((s) => { s.tasks = s.tasks.filter((x) => x.id !== btn.dataset.del); });
        window.App.toast('تم حذف المهمة');
      });
    });
  },

  openTaskModal(existing = null) {
    const t = existing || {
      title: '',
      day: this._dayFilter || window.Store.get().meta.currentDay || 1,
      owner: '',
      status: 'لم يبدأ',
      priority: 'متوسطة',
      notes: ''
    };
    window.App.openModal(existing ? 'تعديل مهمة' : 'إضافة مهمة جديدة', `
      <form id="taskForm" class="form-grid">
        <div class="form-field full">
          <label>عنوان المهمة *</label>
          <input class="input" name="title" required value="${window.Utils.esc(t.title)}" placeholder="مثال: مراجعة نتائج حملة فيسبوك بعد ٤٨ ساعة" />
        </div>
        <div class="form-field">
          <label>اليوم (١ إلى ٢٤)</label>
          <input class="input" name="day" type="number" min="1" max="24" required value="${t.day}" />
        </div>
        <div class="form-field">
          <label>المسؤول عن التنفيذ</label>
          <input class="input" name="owner" value="${window.Utils.esc(t.owner)}" placeholder="فريق السوشيال / ميديا باير..." />
        </div>
        <div class="form-field">
          <label>الحالة</label>
          <select class="select" name="status">
            ${['لم يبدأ', 'قيد التنفيذ', 'مراجعة', 'مكتمل'].map((s) => `<option value="${s}" ${s === t.status ? 'selected' : ''}>${s}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label>الأولوية</label>
          <select class="select" name="priority">
            ${['عالية', 'متوسطة', 'منخفضة'].map((p) => `<option value="${p}" ${p === t.priority ? 'selected' : ''}>${p}</option>`).join('')}
          </select>
        </div>
        <div class="form-field full">
          <label>ملاحظات وتفاصيل</label>
          <textarea class="textarea" name="notes" placeholder="تفاصيل التنفيذ أو المخرجات المطلوبة...">${window.Utils.esc(t.notes || '')}</textarea>
        </div>
        <div class="form-field full modal-footer" style="margin-top:4px;padding-top:14px">
          <button type="button" class="btn btn-secondary" onclick="window.App.closeModal()">إلغاء</button>
          <button type="submit" class="btn btn-primary">${existing ? 'حفظ التعديلات' : 'إضافة المهمة'}</button>
        </div>
      </form>
    `);

    document.getElementById('taskForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const day = Math.max(1, Math.min(24, Number(fd.get('day')) || 1));
      const phase = window.Utils.getPhaseByDay(day).id;
      const payload = {
        title: fd.get('title').trim(),
        day,
        phase,
        owner: fd.get('owner').trim(),
        status: fd.get('status'),
        priority: fd.get('priority'),
        notes: fd.get('notes').trim()
      };
      window.Store.update((s) => {
        if (existing) {
          const target = s.tasks.find((x) => x.id === existing.id);
          if (target) Object.assign(target, payload);
        } else {
          s.tasks.push({ id: window.Utils.uid('t'), ...payload });
        }
      });
      window.App.closeModal();
      window.App.toast(existing ? 'تم تحديث المهمة' : 'تمت إضافة المهمة بنجاح');
    });
  }
};

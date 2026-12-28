/* ============================================================
   منسق التطبيق الرئيسي — التنقل، النوافذ المنبثقة، الإعدادات والنسخ الاحتياطي
   ============================================================ */

(function () {
  let currentView = 'dashboard';
  const SESSION_UNLOCK_KEY = 'campaign24_unlocked_v1';
  // Exact SHA-256 hash of the plan passcode (verified via Web Crypto / PowerShell SHA256)
  const PASSCODE_HASH = 'f846f1e37809987862981c80731a1052d5a80fe4b6ae82c9e1133c51a0919259';

  function normalizeDigits(str) {
    return String(str || '')
      .replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
      .replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
      .trim();
  }

  async function verifyPasscode(input) {
    const clean = normalizeDigits(input);
    if (!clean) return false;
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(clean));
      const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      return hex === PASSCODE_HASH;
    }
    return false;
  }

  const App = {
    init() {
      const st = window.Store.get();
      if (st.meta.theme === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
      }

      // Initialize passcode lock screen
      this.initLockScreen();

      // Sidebar navigation
      document.querySelectorAll('#sidebarNav .nav-item').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.navigate(btn.dataset.view);
          this.closeSidebar();
        });
      });

      // Mobile drawer
      document.getElementById('menuBtn')?.addEventListener('click', () => this.openSidebar());
      document.getElementById('sidebarCloseBtn')?.addEventListener('click', () => this.closeSidebar());
      document.getElementById('sidebarBackdrop')?.addEventListener('click', () => this.closeSidebar());

      // Topbar actions
      document.getElementById('btnTheme')?.addEventListener('click', () => this.toggleTheme());
      document.getElementById('btnPrint')?.addEventListener('click', () => window.print());
      document.getElementById('btnQuickAdd')?.addEventListener('click', () => this.openQuickAdd());
      document.getElementById('btnSettings')?.addEventListener('click', () => this.openSettings());
      document.getElementById('btnLockApp')?.addEventListener('click', () => this.lockApp());
      document.getElementById('btnLockTop')?.addEventListener('click', () => this.lockApp());

      // Modal close
      document.getElementById('modalCloseBtn')?.addEventListener('click', () => this.closeModal());
      document.getElementById('modalOverlay')?.addEventListener('click', (e) => {
        if (e.target.id === 'modalOverlay') this.closeModal();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.closeModal();
      });

      // Reactive re-render on store changes
      window.Store.subscribe(() => {
        this.syncSidebar();
        this.renderCurrent();
      });

      // Scroll progress indicator
      const spFill = document.getElementById('scrollProgressFill');
      window.addEventListener('scroll', () => {
        if (!spFill) return;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
        spFill.style.width = `${pct.toFixed(1)}%`;
      }, { passive: true });

      // Smoothly trigger animations when switching inner tabs, filters, or report weeks
      const vc = document.getElementById('viewContainer');
      vc?.addEventListener('click', (e) => {
        const trigger = e.target.closest('.tab-btn, [data-seg], [data-phase], [data-sel-report], [data-mode], [data-day]');
        if (!trigger) return;
        setTimeout(() => this.animateSubItems(vc), 25);
      });

      this.syncSidebar();
      this.renderCurrent(true);
    },

    initLockScreen() {
      const overlay = document.getElementById('lockOverlay');
      const shell = document.getElementById('appShell');
      const form = document.getElementById('lockForm');
      const input = document.getElementById('lockPasswordInput');
      const errEl = document.getElementById('lockError');
      const card = document.querySelector('.lock-card');
      const iconBox = document.getElementById('lockIconBox');
      const visBtn = document.getElementById('lockToggleVis');
      const remember = document.getElementById('lockRemember');

      if (!overlay || !shell || !form) return;

      const isUnlocked = (() => {
        try { return sessionStorage.getItem(SESSION_UNLOCK_KEY) === '1'; } catch (_) { return false; }
      })();

      if (isUnlocked) {
        overlay.classList.add('unlocked');
        shell.classList.remove('app-locked');
      } else {
        setTimeout(() => input?.focus(), 120);
      }

      visBtn?.addEventListener('click', () => {
        if (!input) return;
        input.type = input.type === 'password' ? 'text' : 'password';
        input.focus();
      });

      input?.addEventListener('input', () => {
        if (errEl) errEl.textContent = '';
        input.classList.remove('is-error');
      });

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const ok = await verifyPasscode(input.value);
        if (!ok) {
          if (errEl) errEl.textContent = 'كلمة المرور غير صحيحة — حاول مرة أخرى';
          input.classList.add('is-error');
          card?.classList.remove('shake');
          void card?.offsetWidth; // trigger reflow to restart shake
          card?.classList.add('shake');
          input.select();
          return;
        }
        // Success animation
        if (remember?.checked) {
          try { sessionStorage.setItem(SESSION_UNLOCK_KEY, '1'); } catch (_) {}
        }
        iconBox?.classList.add('is-open');
        card?.classList.add('unlock-success');
        setTimeout(() => {
          overlay.classList.add('unlocked');
          shell.classList.remove('app-locked');
          this.animateViewItems(document.getElementById('viewContainer'));
          this.toast('أهلاً بك! تم فتح خطة تشغيل ٢٤ يوم');
        }, 260);
      });
    },

    lockApp() {
      try { sessionStorage.removeItem(SESSION_UNLOCK_KEY); } catch (_) {}
      const overlay = document.getElementById('lockOverlay');
      const shell = document.getElementById('appShell');
      const input = document.getElementById('lockPasswordInput');
      const errEl = document.getElementById('lockError');
      const card = document.querySelector('.lock-card');
      const iconBox = document.getElementById('lockIconBox');

      this.closeSidebar();
      this.closeModal();
      card?.classList.remove('unlock-success', 'shake');
      iconBox?.classList.remove('is-open');
      if (input) { input.value = ''; input.type = 'password'; input.classList.remove('is-error'); }
      if (errEl) errEl.textContent = '';
      shell?.classList.add('app-locked');
      overlay?.classList.remove('unlocked');
      setTimeout(() => input?.focus(), 200);
    },

    animateViewItems(container) {
      if (!container) return;
      container.classList.remove('view-enter', 'view-exit');
      void container.offsetWidth;
      container.classList.add('view-enter');

      const targets = container.querySelectorAll('.hero-banner, .exec-cover, .kpi-card, .card, .phase-block, .video-card, .design-card, .exec-stat, .callout');
      targets.forEach((el, idx) => {
        el.classList.remove('anim-item');
        el.style.setProperty('--stagger', `${Math.min(idx * 55, 520)}ms`);
        el.classList.add('anim-item');
      });

      // Stagger rows (tasks / table rows / checklist items)
      const rows = container.querySelectorAll('.task-row, .kanban-card, .data-table tbody tr, .check-item');
      rows.forEach((el, idx) => {
        el.classList.remove('anim-row');
        el.style.setProperty('--stagger', `${Math.min(idx * 32, 380)}ms`);
        el.classList.add('anim-row');
      });

      // Animate progress bars from 0 -> target width
      container.querySelectorAll('.progress-fill').forEach((bar) => {
        const targetW = bar.style.width;
        if (!targetW || targetW === '0%') return;
        bar.style.transition = 'none';
        bar.style.width = '0%';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            bar.style.transition = '';
            bar.style.width = targetW;
          });
        });
      });

      // Count-up animation on simple KPI & exec numeric values
      this.animateCounters(container);
    },

    animateSubItems(container) {
      if (!container) return;
      const items = container.querySelectorAll('.video-card, .design-card, .task-row, .kanban-card, .data-table tbody tr');
      items.forEach((el, idx) => {
        el.classList.remove('anim-row', 'anim-item');
        el.style.setProperty('--stagger', `${Math.min(idx * 35, 360)}ms`);
        el.classList.add(el.matches('.video-card, .design-card') ? 'anim-item' : 'anim-row');
      });
    },

    animateCounters(container) {
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const els = container.querySelectorAll('.kpi-value, .exec-stat-val');
      els.forEach((el) => {
        if (el.children.length > 0) return; // skip complex mixed elements
        const raw = el.textContent.trim();
        const match = raw.match(/^([\d,]+(?:\.\d+)?)(.*)$/);
        if (!match) return;
        const target = parseFloat(match[1].replace(/,/g, ''));
        const suffix = match[2] || '';
        const hasComma = match[1].includes(',');
        const isFloat = match[1].includes('.');
        if (!isFinite(target) || target === 0) return;

        const duration = 680;
        const start = performance.now();
        const tick = (now) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic
          const val = target * eased;
          const formatted = isFloat
            ? val.toFixed(1)
            : (hasComma ? Math.round(val).toLocaleString('en-US') : String(Math.round(val)));
          el.textContent = formatted + suffix;
          if (p < 1) requestAnimationFrame(tick);
          else el.textContent = raw;
        };
        requestAnimationFrame(tick);
      });
    },

    navigate(viewName) {
      if (!window.Views[viewName] || viewName === currentView) return;
      const container = document.getElementById('viewContainer');
      currentView = viewName;
      document.querySelectorAll('#sidebarNav .nav-item').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.view === viewName);
      });
      if (container) {
        container.classList.add('view-exit');
        setTimeout(() => {
          this.renderCurrent(true);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 125);
      } else {
        this.renderCurrent(true);
      }
    },

    renderCurrent(animate = false) {
      const view = window.Views[currentView];
      const st = window.Store.get();
      if (!view) return;
      document.getElementById('pageTitle').textContent = view.title;
      document.getElementById('pageSubtitle').textContent = view.subtitle;
      const container = document.getElementById('viewContainer');
      view.render(container, st);
      if (animate) this.animateViewItems(container);
    },

    syncSidebar() {
      const st = window.Store.get();
      const k = window.Utils.computeKPIs(st);
      const day = Math.max(1, Math.min(24, Number(st.meta.currentDay) || 1));
      const phase = window.Utils.getPhaseByDay(day);

      document.getElementById('sidebarDayNum').textContent = `اليوم ${day} من ٢٤`;
      document.getElementById('sidebarDayFill').style.width = `${Math.round((day / 24) * 100)}%`;
      document.getElementById('sidebarPhaseLabel').textContent = `${phase.short}: ${phase.name}`;

      const planBadge = document.getElementById('navPlanBadge');
      if (planBadge) planBadge.textContent = `${k.doneTasks}/${k.totalTasks}`;

      const crmBadge = document.getElementById('navCrmBadge');
      if (crmBadge) crmBadge.textContent = `${k.totalCustomers}`;

      const demoChip = document.getElementById('demoChip');
      if (demoChip) {
        demoChip.style.display = st.meta.isSampleData ? '' : 'none';
      }
    },

    openSidebar() {
      document.getElementById('sidebar')?.classList.add('open');
      document.getElementById('sidebarBackdrop')?.classList.add('open');
    },
    closeSidebar() {
      document.getElementById('sidebar')?.classList.remove('open');
      document.getElementById('sidebarBackdrop')?.classList.remove('open');
    },

    toggleTheme() {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const next = isDark ? 'light' : 'dark';
      if (next === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
      else document.documentElement.removeAttribute('data-theme');
      window.Store.update((s) => { s.meta.theme = next; });
    },

    openModal(title, html, wide = false) {
      document.getElementById('modalTitle').textContent = title;
      document.getElementById('modalBody').innerHTML = html;
      const card = document.getElementById('modalCard');
      card.classList.toggle('wide', wide);
      document.getElementById('modalOverlay').hidden = false;
    },

    closeModal() {
      const overlay = document.getElementById('modalOverlay');
      if (!overlay || overlay.hidden) return;
      overlay.classList.add('closing');
      setTimeout(() => {
        overlay.hidden = true;
        overlay.classList.remove('closing');
        document.getElementById('modalBody').innerHTML = '';
      }, 180);
    },

    toast(message, type = 'success') {
      const wrap = document.getElementById('toastContainer');
      if (!wrap) return;
      const el = document.createElement('div');
      el.className = `toast ${type}`;
      el.textContent = message;
      wrap.appendChild(el);
      setTimeout(() => {
        el.style.opacity = '0';
        el.style.transition = 'opacity 0.25s ease';
        setTimeout(() => el.remove(), 260);
      }, 2800);
    },

    openQuickAdd() {
      this.openModal('إضافة سريعة', `
        <div class="grid grid-2">
          <button class="card" style="text-align:right;cursor:pointer" id="qaTask">
            <div class="fw-800" style="margin-bottom:4px">📋 مهمة جديدة</div>
            <div class="fs-12 text-muted">إضافة مهمة لخطة الـ ٢٤ يوم</div>
          </button>
          <button class="card" style="text-align:right;cursor:pointer" id="qaCustomer">
            <div class="fw-800" style="margin-bottom:4px">👤 عميل CRM جديد</div>
            <div class="fs-12 text-muted">تسجيل عميل لإعادة التسويق</div>
          </button>
          <button class="card" style="text-align:right;cursor:pointer" id="qaVideo">
            <div class="fw-800" style="margin-bottom:4px">🎬 فيديو / ريلز</div>
            <div class="fs-12 text-muted">إضافة فيديو أو تحديث حالة التصوير</div>
          </button>
          <button class="card" style="text-align:right;cursor:pointer" id="qaDesign">
            <div class="fw-800" style="margin-bottom:4px">🎨 تصميم عروض</div>
            <div class="fs-12 text-muted">ضمن هدف ١٢ إلى ١٨ تصميم</div>
          </button>
          <button class="card" style="text-align:right;cursor:pointer" id="qaOffer">
            <div class="fw-800" style="margin-bottom:4px">🎁 عرض للريلز</div>
            <div class="fs-12 text-muted">إنشاء عرض جديد بكود تتبع</div>
          </button>
          <button class="card" style="text-align:right;cursor:pointer" id="qaAd">
            <div class="fw-800" style="margin-bottom:4px">📣 حملة إعلانية</div>
            <div class="fs-12 text-muted">فيسبوك / تيكتوك / إنستجرام</div>
          </button>
        </div>
      `);
      document.getElementById('qaTask').onclick = () => { this.closeModal(); window.Views.plan.openTaskModal(); };
      document.getElementById('qaCustomer').onclick = () => { this.closeModal(); window.Views.crm.openCustomerModal(); };
      document.getElementById('qaVideo').onclick = () => { this.closeModal(); window.Views.production.openVideoModal(); };
      document.getElementById('qaDesign').onclick = () => { this.closeModal(); window.Views.production.openDesignModal(); };
      document.getElementById('qaOffer').onclick = () => { this.closeModal(); window.Views.production.openOfferModal(); };
      document.getElementById('qaAd').onclick = () => { this.closeModal(); window.Views.ads.openCampaignModal(); };
    },

    openSettings() {
      const m = window.Store.get().meta;
      this.openModal('إعدادات الحملة والنسخ الاحتياطي', `
        <form id="metaForm" class="form-grid">
          <div class="form-field full">
            <label>اسم النشاط / العميل</label>
            <input class="input" name="clientName" required value="${window.Utils.esc(m.clientName)}" />
          </div>
          <div class="form-field">
            <label>اسم المسؤول عن المبيعات</label>
            <input class="input" name="managerName" value="${window.Utils.esc(m.managerName)}" />
          </div>
          <div class="form-field">
            <label>المدينة / المنطقة</label>
            <input class="input" name="city" value="${window.Utils.esc(m.city)}" />
          </div>
          <div class="form-field">
            <label>تاريخ بدء التشغيل</label>
            <input class="input" type="date" name="startDate" value="${window.Utils.esc(m.startDate)}" />
          </div>
          <div class="form-field">
            <label>يوم التشغيل الحالي (١–٢٤)</label>
            <input class="input" type="number" min="1" max="24" name="currentDay" value="${m.currentDay}" />
          </div>
          <div class="form-field full">
            <button class="btn btn-primary btn-sm" type="submit">حفظ الإعدادات الأساسية</button>
          </div>
        </form>

        <div class="divider"></div>
        <div class="stack-sm">
          <div class="fw-800" style="font-size:13.5px">النسخ الاحتياطي والبيانات</div>
          <div class="row">
            <button class="btn btn-secondary btn-sm" id="exportJsonBtn">تصدير نسخة احتياطية (JSON)</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer">
              استيراد نسخة (JSON)
              <input type="file" accept="application/json" id="importJsonInput" hidden />
            </label>
          </div>
          <div class="row mt-12" style="margin-top:6px">
            <button class="btn btn-secondary btn-sm" id="freshStartBtn">تصفير النتائج للبدء الفعلي</button>
            <button class="btn btn-danger-ghost btn-sm" id="resetDemoBtn">استعادة البيانات التجريبية</button>
          </div>
          <div class="fs-11 text-muted">تُحفظ جميع بياناتك محلياً على هذا المتصفح تلقائياً. ننصح بتصدير نسخة JSON أسبوعياً.</div>
        </div>
      `);

      document.getElementById('metaForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        window.Store.update((s) => {
          s.meta.clientName = fd.get('clientName').trim();
          s.meta.managerName = fd.get('managerName').trim();
          s.meta.city = fd.get('city').trim();
          s.meta.startDate = fd.get('startDate');
          s.meta.currentDay = Math.max(1, Math.min(24, Number(fd.get('currentDay')) || 1));
          s.meta.isSampleData = false;
        });
        this.closeModal();
        this.toast('تم حفظ إعدادات الحملة');
      });

      document.getElementById('exportJsonBtn').addEventListener('click', () => {
        const json = JSON.stringify(window.Store.get(), null, 2);
        window.Utils.downloadFile('campaign-24-days-backup.json', json, 'application/json;charset=utf-8');
        this.toast('تم تنزيل النسخة الاحتياطية');
      });

      document.getElementById('importJsonInput').addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            window.Store.importJson(reader.result);
            this.closeModal();
            this.toast('تم استيراد النسخة الاحتياطية بنجاح');
          } catch (err) {
            this.toast(err.message || 'تعذر قراءة الملف', 'error');
          }
        };
        reader.readAsText(file);
      });

      document.getElementById('freshStartBtn').addEventListener('click', () => {
        if (!confirm('سيتم مسح العملاء والحملات والدفعات التجريبية مع الإبقاء على هيكل خطة الـ ٢٤ يوم جاهزاً للبدء الفعلي. هل أنت متأكد؟')) return;
        window.Store.clearForFreshStart();
        this.closeModal();
        this.toast('المنصة جاهزة الآن لبيانات مشروعك الفعلية');
      });

      document.getElementById('resetDemoBtn').addEventListener('click', () => {
        if (!confirm('سيتم استبدال البيانات الحالية بالبيانات التجريبية الافتراضية. هل أنت متأكد؟')) return;
        window.Store.resetToDemo();
        this.closeModal();
        this.toast('تمت استعادة البيانات التجريبية');
      });
    }
  };

  window.App = App;
  document.addEventListener('DOMContentLoaded', () => App.init());
})();

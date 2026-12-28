/* ============================================================
   إدارة الحالة والحفظ التلقائي في LocalStorage + أدوات مساعدة
   ============================================================ */

(function () {
  const STORAGE_KEY = 'campaign24_ramadan10_v1';
  let listeners = [];

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return window.createDefaultState();
      const parsed = JSON.parse(raw);
      // Simple shallow guard in case of missing top-level keys
      const def = window.createDefaultState();
      return Object.assign({}, def, parsed, {
        meta: Object.assign({}, def.meta, parsed.meta || {}),
        targeting: Object.assign({}, def.targeting, parsed.targeting || {}),
        resultsPresentation: Object.assign({}, def.resultsPresentation, parsed.resultsPresentation || {}),
        nextPhase: Object.assign({}, def.nextPhase, parsed.nextPhase || {})
      });
    } catch (e) {
      console.warn('Could not load saved state, using defaults.', e);
      return window.createDefaultState();
    }
  }

  let state = load();

  function save(notify = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      const ind = document.getElementById('saveIndicator');
      if (ind) {
        const span = ind.querySelector('span:last-child');
        if (span) {
          span.textContent = 'تم الحفظ الآن ✓';
          clearTimeout(ind._timer);
          ind._timer = setTimeout(() => { span.textContent = 'محفوظ تلقائياً محلياً'; }, 1800);
        }
      }
    } catch (e) {
      console.error('Failed saving state:', e);
    }
    if (notify) listeners.forEach((fn) => fn(state));
  }

  window.Store = {
    STORAGE_KEY,
    get() { return state; },
    save,
    update(mutator) {
      mutator(state);
      save(true);
    },
    subscribe(fn) { listeners.push(fn); },
    resetToDemo() {
      state = window.createDefaultState();
      save(true);
    },
    clearForFreshStart() {
      const fresh = window.createDefaultState();
      fresh.meta.isSampleData = false;
      fresh.meta.currentDay = 1;
      fresh.meta.clientName = 'مشروعك الجديد — العاشر من رمضان';
      fresh.tasks.forEach((t) => { t.status = 'لم يبدأ'; });
      fresh.customers = [];
      fresh.campaigns = [];
      fresh.adLogs = [];
      fresh.payments = [];
      fresh.offers = [];
      fresh.videos.forEach((v) => { v.status = 'فكرة'; });
      fresh.designs.forEach((d) => { d.status = 'مخطط'; });
      fresh.reports.forEach((r) => {
        r.status = 'مسودة';
        r.deliveredDate = '';
        r.salesOrders = 0;
        r.salesRevenue = 0;
        r.closeRate = '—';
        r.changelog = [];
      });
      state = fresh;
      save(true);
    },
    importJson(jsonText) {
      const parsed = JSON.parse(jsonText);
      if (!parsed || !parsed.meta || !Array.isArray(parsed.tasks)) {
        throw new Error('صيغة الملف غير متوافقة مع بيانات المنصة.');
      }
      state = parsed;
      save(true);
    }
  };

  /* ---------- Utilities ---------- */
  window.Utils = {
    uid(prefix = 'id') {
      return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    },
    esc(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },
    fmtMoney(n) {
      const num = Number(n) || 0;
      return num.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' ج.م';
    },
    fmtNum(n) {
      return (Number(n) || 0).toLocaleString('en-US', { maximumFractionDigits: 1 });
    },
    fmtPct(n) {
      const num = Number(n);
      if (!isFinite(num)) return '0%';
      return num.toFixed(0) + '%';
    },
    getPhaseByDay(day) {
      const d = Math.max(1, Math.min(24, Number(day) || 1));
      return window.PHASES.find((p) => d >= p.days[0] && d <= p.days[1]) || window.PHASES[0];
    },
    normalizeEgyptPhone(raw) {
      const digits = String(raw || '').replace(/\D/g, '');
      if (digits.startsWith('20')) return digits;
      if (digits.startsWith('0')) return '2' + digits;
      return '20' + digits;
    },
    buildWhatsAppUrl(phone, text) {
      const num = window.Utils.normalizeEgyptPhone(phone);
      return `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
    },
    statusBadge(status) {
      const map = {
        'مكتمل': 'emerald',
        'منشور': 'emerald',
        'معتمد وجاهز': 'emerald',
        'جاهز للنشر': 'emerald',
        'نشط': 'emerald',
        'تم التسليم': 'emerald',
        'اشترى': 'emerald',
        'عميل مكرر': 'emerald',
        'قيد التنفيذ': 'sky',
        'مونتاج': 'sky',
        'قيد التصميم': 'sky',
        'تم التصوير': 'indigo',
        'سكريبت جاهز': 'indigo',
        'تواصل وتم العرض': 'indigo',
        'تمت المراجعة مع المسؤول': 'indigo',
        'جاهز': 'indigo',
        'مراجعة': 'amber',
        'مهتم': 'amber',
        'مسودة': 'amber',
        'متوقف مؤقتاً': 'amber',
        'فكرة': 'neutral',
        'مخطط': 'neutral',
        'لم يبدأ': 'neutral',
        'عميل جديد': 'sky',
        'لم يرد': 'rose',
        'عالية': 'rose',
        'متوسطة': 'amber',
        'منخفضة': 'neutral',
        'مغلق': 'neutral'
      };
      const tone = map[status] || 'neutral';
      return `<span class="badge badge-${tone}">${window.Utils.esc(status)}</span>`;
    },
    platformBadge(platform) {
      if (platform === 'فيسبوك') return `<span class="platform-pill platform-facebook">ف • فيسبوك</span>`;
      if (platform === 'إنستجرام') return `<span class="platform-pill platform-instagram">إ • إنستجرام</span>`;
      if (platform === 'تيكتوك') return `<span class="platform-pill platform-tiktok">ت • تيكتوك</span>`;
      return `<span class="badge badge-neutral">${window.Utils.esc(platform)}</span>`;
    },
    downloadFile(filename, content, mime = 'text/plain;charset=utf-8') {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 150);
    },
    exportCsv(filename, headers, rows) {
      const escapeCell = (v) => {
        const s = String(v ?? '');
        if (/[",\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
        return s;
      };
      const lines = [headers.map(escapeCell).join(',')];
      rows.forEach((r) => lines.push(r.map(escapeCell).join(',')));
      // UTF-8 BOM so Arabic renders cleanly in Microsoft Excel
      const csv = '\uFEFF' + lines.join('\r\n');
      window.Utils.downloadFile(filename, csv, 'text/csv;charset=utf-8');
    },
    computeKPIs(st) {
      const tasks = st.tasks || [];
      const doneTasks = tasks.filter((t) => t.status === 'مكتمل').length;
      const taskPct = tasks.length ? Math.round((doneTasks / tasks.length) * 100) : 0;

      const phaseStats = window.PHASES.map((p) => {
        const list = tasks.filter((t) => t.phase === p.id);
        const done = list.filter((t) => t.status === 'مكتمل').length;
        return {
          ...p,
          total: list.length,
          done,
          pct: list.length ? Math.round((done / list.length) * 100) : 0
        };
      });

      const videos = st.videos || [];
      const videosShot = videos.filter((v) => ['تم التصوير', 'مونتاج', 'جاهز للنشر', 'منشور'].includes(v.status)).length;
      const videosReady = videos.filter((v) => ['جاهز للنشر', 'منشور'].includes(v.status)).length;
      const openingVideo = videos.find((v) => v.type === 'افتتاح');

      const designs = st.designs || [];
      const designsReady = designs.filter((d) => ['معتمد وجاهز', 'منشور'].includes(d.status)).length;

      const customers = st.customers || [];
      const crmRevenue = customers.reduce((s, c) => s + (Number(c.saleValue) || 0), 0);
      const crmBuyers = customers.filter((c) => c.stage === 'اشترى' || c.stage === 'عميل مكرر').length;
      const remarketingReady = customers.filter((c) => c.stage !== 'لم يرد' || c.segment).length;

      const campaigns = st.campaigns || [];
      const adBudget = campaigns.reduce((s, c) => s + (Number(c.budget) || 0), 0);
      const adSpend = campaigns.reduce((s, c) => s + (Number(c.spend) || 0), 0);
      const adReach = campaigns.reduce((s, c) => s + (Number(c.reach) || 0), 0);
      const adClicks = campaigns.reduce((s, c) => s + (Number(c.clicks) || 0), 0);
      const adLeads = campaigns.reduce((s, c) => s + (Number(c.leads) || 0), 0);
      const adOrders = campaigns.reduce((s, c) => s + (Number(c.orders) || 0), 0);
      const adRevenue = campaigns.reduce((s, c) => s + (Number(c.revenue) || 0), 0);

      const cpl = adLeads > 0 ? adSpend / adLeads : 0;
      const cpa = adOrders > 0 ? adSpend / adOrders : 0;
      const ctr = adReach > 0 ? (adClicks / adReach) * 100 : 0;
      const roas = adSpend > 0 ? adRevenue / adSpend : 0;

      const fixedFee = Number(st.meta.fixedFee) || 25000;
      const totalPaid = (st.payments || []).reduce((s, p) => s + (Number(p.amount) || 0), 0);
      const remainingFee = Math.max(0, fixedFee - totalPaid);
      const totalInvestment = fixedFee + adSpend;
      const netRoi = totalInvestment > 0 ? ((adRevenue - totalInvestment) / totalInvestment) * 100 : 0;

      // Channel breakdown
      const channels = ['فيسبوك', 'إنستجرام', 'تيكتوك'].map((name) => {
        const list = campaigns.filter((c) => c.platform === name);
        return {
          name,
          spend: list.reduce((s, c) => s + (Number(c.spend) || 0), 0),
          leads: list.reduce((s, c) => s + (Number(c.leads) || 0), 0),
          orders: list.reduce((s, c) => s + (Number(c.orders) || 0), 0),
          revenue: list.reduce((s, c) => s + (Number(c.revenue) || 0), 0)
        };
      });

      // Next phase readiness
      const npItems = (st.nextPhase.tracks || []).flatMap((t) => t.items || []);
      const npDone = npItems.filter((i) => i.done).length;
      const npPct = npItems.length ? Math.round((npDone / npItems.length) * 100) : 0;

      return {
        doneTasks, totalTasks: tasks.length, taskPct, phaseStats,
        totalVideos: videos.length, videosShot, videosReady, openingVideo,
        totalDesigns: designs.length, designsReady,
        totalOffers: (st.offers || []).length,
        totalCustomers: customers.length, crmRevenue, crmBuyers, remarketingReady,
        adBudget, adSpend, adReach, adClicks, adLeads, adOrders, adRevenue,
        cpl, cpa, ctr, roas, channels,
        fixedFee, totalPaid, remainingFee, totalInvestment, netRoi,
        npDone, npTotal: npItems.length, npPct
      };
    }
  };
})();

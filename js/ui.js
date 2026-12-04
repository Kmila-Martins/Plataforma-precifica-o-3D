/* Plataforma de precificação 3D · núcleo da interface (ícones, formatação, modais, ações) */
(function () {
  'use strict';

  const App = window.App = window.App || {};

  App.state = {
    route: 'painel',
    productQuery: '',
    productStatus: 'all',
    productSort: 'recent',
    salesPeriod: 'all',
    dashboardPeriod: 'all'
  };

  /* ---------------- Ícones ---------------- */

  const ICONS = {
    grid: '<rect x="3" y="3" width="7" height="8" rx="1.6"/><rect x="14" y="3" width="7" height="5" rx="1.6"/><rect x="14" y="12" width="7" height="9" rx="1.6"/><rect x="3" y="15" width="7" height="6" rx="1.6"/>',
    box: '<path d="M21 8.2 12 3 3 8.2l9 5.2 9-5.2Z"/><path d="M3 8.2v7.6L12 21l9-5.2V8.2"/><path d="M12 13.4V21"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M3 3h2l2.3 12.1a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 2-1.6L22 7H6"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
    edit: '<path d="M12 20h9"/><path d="M16.6 3.5a2.1 2.1 0 0 1 3 3L7 19.1l-4 1 1-4Z"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    trash: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>',
    camera: '<path d="M4 7h3l2-2h6l2 2h3v13H4z"/><circle cx="12" cy="13" r="3.5"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
    upload: '<path d="M12 21V9"/><path d="m7 14 5-5 5 5"/><path d="M4 3h16"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="m4 12.5 5 5L20 6.5"/>',
    alert: '<path d="M12 3 2.5 20h19L12 3Z"/><path d="M12 9v5"/><circle cx="12" cy="17" r=".8" fill="currentColor" stroke="none"/>',
    tag: '<path d="m20 12-8 8-9-9V4h7l10 8Z"/><circle cx="7.5" cy="7.5" r="1.3"/>',
    chart: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    printer: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 17h12v4H6z"/>',
    database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7"/>',
    sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".8" fill="currentColor" stroke="none"/>',
    wallet: '<path d="M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1"/><path d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H5"/><path d="M16 13h.01"/>',
    arrow: '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-4.5-4.5L6 21"/>'
  };

  function icon(name, cls) {
    return '<svg class="' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  function hydrateIcons(root) {
    (root || document).querySelectorAll('[data-icon]').forEach(function (el) {
      el.innerHTML = icon(el.getAttribute('data-icon'));
    });
  }

  App.icon = icon;
  App.hydrateIcons = hydrateIcons;

  /* ---------------- Helpers ---------------- */

  const $ = function (sel, root) { return (root || document).querySelector(sel); };
  const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(value) {
    return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const MONTHS_FULL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  function todayISO() {
    const d = new Date();
    const off = d.getTimezoneOffset();
    return new Date(d.getTime() - off * 60000).toISOString().slice(0, 10);
  }

  function parseDay(iso) {
    const parts = String(iso || '').split('-').map(Number);
    return new Date(parts[0] || 1970, (parts[1] || 1) - 1, parts[2] || 1);
  }

  function dateBR(iso) {
    if (!iso) return '—';
    const d = parseDay(iso);
    return d.toLocaleDateString('pt-BR');
  }

  function inPeriod(iso, period) {
    if (period === 'all') return true;
    const d = parseDay(iso);
    const now = new Date();
    if (period === 'month') {
      return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth();
    }
    const days = period === '30' ? 29 : 89;
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - days);
    return d >= start && d <= new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  }

  function sum(list, fn) {
    return list.reduce(function (total, item) { return total + (fn ? fn(item) : item); }, 0);
  }

  function compactMoney(value) {
    const n = Calc.num(value);
    if (Math.abs(n) >= 1000000) return 'R$ ' + Calc.number(n / 1000000, 1) + ' mi';
    if (Math.abs(n) >= 1000) return 'R$ ' + Calc.number(n / 1000, 1) + ' mil';
    return 'R$ ' + Calc.number(n, 0);
  }

  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(0) + ' KB';
    return (bytes / 1024 / 1024).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + ' MB';
  }

  function download(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  function toCSV(rows) {
    return '\ufeff' + rows.map(function (row) {
      return row.map(function (cell) {
        return '"' + String(cell === null || cell === undefined ? '' : cell).replace(/"/g, '""') + '"';
      }).join(';');
    }).join('\r\n');
  }

  function csvNumber(value, digits) {
    return Calc.num(value).toFixed(digits === undefined ? 2 : digits).replace('.', ',');
  }

  App.$ = $;
  App.$$ = $$;
  App.esc = esc;
  App.money = Calc.money;
  App.pct = Calc.pct;
  App.num = Calc.num;
  App.todayISO = todayISO;
  App.parseDay = parseDay;
  App.dateBR = dateBR;
  App.MONTHS = MONTHS;
  App.MONTHS_FULL = MONTHS_FULL;
  App.inPeriod = inPeriod;
  App.sum = sum;
  App.compactMoney = compactMoney;
  App.formatBytes = formatBytes;
  App.download = download;
  App.toCSV = toCSV;
  App.csvNumber = csvNumber;

  /* ---------------- Toasts ---------------- */

  App.toast = function (message, type) {
    const root = $('#toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' error' : '');
    el.innerHTML = icon(type === 'error' ? 'alert' : 'check') + '<span>' + esc(message) + '</span>';
    root.appendChild(el);
    setTimeout(function () {
      el.style.transition = 'opacity .2s, transform .2s';
      el.style.opacity = '0';
      el.style.transform = 'translateY(6px)';
      setTimeout(function () { el.remove(); }, 220);
    }, 3200);
  };

  /* ---------------- Modais ---------------- */

  let escHandler = null;
  let activeOverlay = null;

  App.openModal = function (html) {
    App.closeModal();
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.innerHTML = html;
    overlay.addEventListener('mousedown', function (e) {
      if (e.target === overlay) {
        if (typeof overlay._onClose === 'function') overlay._onClose();
        App.closeModal();
      }
    });
    $('#modal-root').appendChild(overlay);
    document.body.style.overflow = 'hidden';
    activeOverlay = overlay;

    escHandler = function (e) {
      if (e.key === 'Escape') {
        if (typeof overlay._onClose === 'function') overlay._onClose();
        App.closeModal();
      }
    };
    document.addEventListener('keydown', escHandler);
    return overlay;
  };

  App.closeModal = function () {
    const root = $('#modal-root');
    if (root) root.innerHTML = '';
    document.body.style.overflow = '';
    if (escHandler) {
      document.removeEventListener('keydown', escHandler);
      escHandler = null;
    }
    activeOverlay = null;
  };

  App.activeOverlay = function () { return activeOverlay; };

  App.confirmDialog = function (options) {
    const opts = options || {};
    return new Promise(function (resolve) {
      let settled = false;
      const finish = function (value) {
        if (settled) return;
        settled = true;
        resolve(value);
      };

      const overlay = App.openModal(
        '<div class="modal modal-sm" role="dialog" aria-modal="true">' +
          '<div class="modal-head"><div><h2>' + esc(opts.title || 'Confirmar') + '</h2>' +
          (opts.subtitle ? '<div class="modal-sub">' + esc(opts.subtitle) + '</div>' : '') +
          '</div><button type="button" class="icon-btn" data-cancel aria-label="Fechar">' + icon('x') + '</button></div>' +
          '<div class="modal-body"><p class="small" style="color:var(--muted);line-height:1.6">' + esc(opts.message || '') + '</p></div>' +
          '<div class="modal-foot">' +
          '<button type="button" class="btn btn-secondary" data-cancel>Cancelar</button>' +
          '<button type="button" class="btn ' + (opts.danger ? 'btn-danger' : 'btn-primary') + '" data-confirm>' + esc(opts.confirmLabel || 'Confirmar') + '</button>' +
          '</div></div>'
      );

      overlay._onClose = function () { finish(false); };
      $$('[data-cancel]', overlay).forEach(function (b) {
        b.addEventListener('click', function () { finish(false); App.closeModal(); });
      });
      const confirmBtn = $('[data-confirm]', overlay);
      if (confirmBtn) {
        confirmBtn.addEventListener('click', function () { finish(true); App.closeModal(); });
      }
    });
  };

  /* ---------------- Ações globais ---------------- */

  App.actions = App.actions || {};

  App.addActions = function (map) {
    Object.keys(map).forEach(function (key) { App.actions[key] = map[key]; });
  };

  document.addEventListener('click', function (e) {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const action = el.getAttribute('data-action');
    const fn = App.actions[action];
    if (!fn) return;
    if (el.tagName !== 'A') e.preventDefault();
    fn(el, e);
  });

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      const search = $('#productSearch');
      if (search) {
        e.preventDefault();
        search.focus();
        search.select();
      }
    }
  });

  /* ---------------- Componentes reutilizáveis ---------------- */

  App.pageHead = function (eyebrow, title, subtitle, actions) {
    return '<div class="page-head"><div>' +
      '<div class="eyebrow">' + esc(eyebrow) + '</div>' +
      '<h1>' + esc(title) + '</h1>' +
      (subtitle ? '<p class="subtitle">' + esc(subtitle) + '</p>' : '') +
      '</div>' +
      (actions ? '<div class="page-actions">' + actions + '</div>' : '') +
      '</div>';
  };

  App.kpi = function (label, value, sub, cls) {
    return '<div class="kpi">' +
      '<div class="kpi-label">' + esc(label) + '</div>' +
      '<div class="kpi-value ' + (cls || '') + '">' + value + '</div>' +
      '<div class="kpi-sub">' + (sub || '') + '</div>' +
      '</div>';
  };

  App.thumb = function (product, size) {
    const style = size ? ' style="width:' + size + 'px;height:' + size + 'px"' : '';
    if (product.photo) {
      return '<span class="thumb"' + style + '><img src="' + esc(product.photo) + '" alt=""></span>';
    }
    const initial = String(product.name || product.sku || '?').trim().charAt(0).toUpperCase() || '?';
    return '<span class="thumb"' + style + '>' + esc(initial) + '</span>';
  };

  App.emptyState = function (iconName, title, message, actionHTML) {
    return '<div class="empty">' +
      '<div class="empty-ico">' + icon(iconName || 'box') + '</div>' +
      '<h3>' + esc(title) + '</h3>' +
      '<p>' + esc(message) + '</p>' +
      (actionHTML ? '<div class="mt-16">' + actionHTML + '</div>' : '') +
      '</div>';
  };
})();

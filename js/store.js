/* Plataforma de precificação 3D · camada de dados (localStorage) */
const Store = (function () {
  'use strict';

  const KEY = 'loja3d.v1';
  const QUOTA = 5 * 1024 * 1024; // referência do navegador (~5 MB)

  let data = null;

  function uid(prefix) {
    let id;
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      id = window.crypto.randomUUID();
    } else {
      id = 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    }
    return (prefix || 'x') + '_' + id;
  }

  function read() {
    try {
      const raw = window.localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (err) {
      console.error('Não foi possível ler os dados salvos.', err);
      return null;
    }
  }

  function migrate(source) {
    if (!source || typeof source !== 'object') return Seed.build();

    const base = Seed.build();
    const out = Object.assign({}, base, source);

    out.settings = Object.assign({}, Seed.SETTINGS, source.settings || {});
    out.settings.marketplaceFee = Calc.normFee(out.settings.marketplaceFee);
    out.settings.margin = Calc.num(out.settings.margin);

    out.products = (Array.isArray(source.products) ? source.products : [])
      .filter(function (p) { return p && typeof p === 'object'; })
      .map(function (p) {
        const prod = Seed.product(p);
        prod.id = prod.id || uid('p');
        prod.marketplaceFee = Calc.normFee(prod.marketplaceFee);
        prod.margin = Calc.num(prod.margin);
        prod.description = prod.description || '';
        prod.category = prod.category || '';
        prod.photo = prod.photo || '';
        prod.status = prod.status === 'paused' ? 'paused' : 'active';
        return prod;
      });

    out.sales = (Array.isArray(source.sales) ? source.sales : [])
      .filter(function (s) { return s && typeof s === 'object' && s.productId; })
      .map(function (s) {
        return Object.assign({
          id: uid('s'),
          date: new Date().toISOString().slice(0, 10),
          qty: 1,
          unitPrice: 0,
          feePercent: 0,
          extraCost: 0,
          unitCost: 0,
          total: 0,
          feeValue: 0,
          profit: 0,
          note: ''
        }, s);
      });

    out.meta = Object.assign({}, base.meta, source.meta || {});
    out.version = 1;
    out.app = 'loja3d';
    return out;
  }

  function persist() {
    if (!data) return false;
    data.meta = data.meta || {};
    data.meta.updatedAt = new Date().toISOString();
    try {
      window.localStorage.setItem(KEY, JSON.stringify(data));
      return true;
    } catch (err) {
      console.error('Falha ao salvar (armazenamento cheio?).', err);
      return false;
    }
  }

  function available() {
    try {
      const test = '__loja3d_test__';
      window.localStorage.setItem(test, '1');
      window.localStorage.removeItem(test);
      return true;
    } catch (err) {
      return false;
    }
  }

  function init() {
    const loaded = read();
    data = loaded ? migrate(loaded) : Seed.build();
    if (!loaded) persist();
    return data;
  }

  function all() { return data; }

  function save() { return persist(); }

  function findProduct(id) {
    return data.products.filter(function (p) { return p.id === id; })[0] || null;
  }

  function upsertProduct(prod) {
    const now = new Date().toISOString();
    const idx = data.products.findIndex(function (p) { return p.id === prod.id; });
    if (idx >= 0) {
      prod.createdAt = data.products[idx].createdAt || now;
      prod.updatedAt = now;
      data.products[idx] = prod;
    } else {
      prod.createdAt = now;
      prod.updatedAt = now;
      data.products.unshift(prod);
    }
    return save();
  }

  function removeProduct(id) {
    data.products = data.products.filter(function (p) { return p.id !== id; });
    return save();
  }

  function addSale(sale) {
    data.sales.unshift(sale);
    return save();
  }

  function removeSale(id) {
    data.sales = data.sales.filter(function (s) { return s.id !== id; });
    return save();
  }

  function updateSettings(settings) {
    data.settings = Object.assign({}, data.settings, settings);
    return save();
  }

  function reset() {
    data = Seed.build();
    return save();
  }

  function replace(source) {
    data = migrate(source);
    return save();
  }

  function clear() {
    try { window.localStorage.removeItem(KEY); } catch (err) { /* ignora */ }
    data = Seed.build();
    return save();
  }

  function empty() {
    data = Seed.build();
    data.products = [];
    data.sales = [];
    return save();
  }

  function bytes() {
    try { return new Blob([JSON.stringify(data)]).size; } catch (err) { return 0; }
  }

  function usage() {
    const used = bytes();
    return {
      bytes: used,
      quota: QUOTA,
      ratio: Math.min(1, used / QUOTA)
    };
  }

  function nextSku() {
    let max = 0;
    data.products.forEach(function (p) {
      const m = String(p.sku || '').match(/(\d+)\s*$/);
      if (m) max = Math.max(max, parseInt(m[1], 10));
    });
    const next = max > 0 ? max + 1 : 101;
    return '3D' + String(next).padStart(4, '0');
  }

  return {
    init: init,
    available: available,
    all: all,
    save: save,
    findProduct: findProduct,
    upsertProduct: upsertProduct,
    removeProduct: removeProduct,
    addSale: addSale,
    removeSale: removeSale,
    updateSettings: updateSettings,
    reset: reset,
    replace: replace,
    clear: clear,
    empty: empty,
    bytes: bytes,
    usage: usage,
    nextSku: nextSku,
    uid: uid
  };
})();

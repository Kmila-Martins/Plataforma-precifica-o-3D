/* Plataforma de precificação 3D · motor de cálculo
   Lógica de custos e formação de preço:
   custo = filamento + energia + hora máquina + falhas + embalagem + outros
   preço = custo * (1 + margem%) / (1 - taxa%)                                      */
const Calc = (function () {
  'use strict';

  function num(value) {
    if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
    if (value === null || value === undefined) return 0;
    const n = parseFloat(String(value).replace(/\s/g, '').replace(',', '.'));
    return Number.isFinite(n) ? n : 0;
  }

  /* Aceita taxa como 10 ou 0,10 e devolve sempre em percentual (10). */
  function normFee(value) {
    const n = num(value);
    return n > 0 && n < 1 ? n * 100 : n;
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(num(value), min), max);
  }

  function costs(p) {
    const grams = Math.max(0, num(p.grams));
    const filamentPrice = Math.max(0, num(p.filamentPricePerKg));
    const hours = Math.max(0, num(p.hours));
    const hourlyRate = Math.max(0, num(p.hourlyRate));
    const watts = Math.max(0, num(p.printerWatts));
    const kwh = Math.max(0, num(p.energyPriceKwh));
    const failureRate = clamp(p.failureRate, 0, 100);
    const packaging = Math.max(0, num(p.packaging));
    const extras = Math.max(0, num(p.extras));

    const filament = (filamentPrice * grams) / 1000;
    const energy = (watts / 1000) * hours * kwh;
    const machine = hours * hourlyRate;
    const production = filament + energy + machine;
    const failure = production * (failureRate / 100);
    const cost = production + failure + packaging + extras;

    return {
      filament: filament,
      energy: energy,
      machine: machine,
      failure: failure,
      packaging: packaging,
      extras: extras,
      production: production,
      cost: cost
    };
  }

  function quote(p, options) {
    const opt = options || {};
    const breakdown = costs(p);
    const margin = Math.max(0, num(opt.margin !== undefined ? opt.margin : p.margin));
    const fee = clamp(opt.fee !== undefined ? opt.fee : normFee(p.marketplaceFee), 0, 95);
    const feeFrac = fee / 100;
    const base = breakdown.cost;

    const suggested = feeFrac < 1 ? (base * (1 + margin / 100)) / (1 - feeFrac) : 0;
    const override = Math.max(0, num(opt.priceOverride !== undefined ? opt.priceOverride : p.priceOverride));
    const price = override > 0 ? override : suggested;
    const feeValue = price * feeFrac;
    const profit = price - base - feeValue;
    const profitMargin = price > 0 ? (profit / price) * 100 : 0;
    const markup = base > 0 ? ((price - base) / base) * 100 : 0;

    return {
      breakdown: breakdown,
      cost: base,
      margin: margin,
      fee: fee,
      suggested: suggested,
      price: price,
      feeValue: feeValue,
      profit: profit,
      profitMargin: profitMargin,
      markup: markup,
      isOverride: override > 0
    };
  }

  const brl = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

  function money(value) {
    const n = num(value);
    return brl.format(Number.isFinite(n) ? n : 0);
  }

  function number(value, digits) {
    const n = num(value);
    return n.toLocaleString('pt-BR', {
      minimumFractionDigits: digits === undefined ? 2 : digits,
      maximumFractionDigits: digits === undefined ? 2 : digits
    });
  }

  function pct(value, digits) {
    return number(value, digits === undefined ? 1 : digits) + '%';
  }

  return {
    num: num,
    normFee: normFee,
    clamp: clamp,
    costs: costs,
    quote: quote,
    money: money,
    number: number,
    pct: pct
  };
})();

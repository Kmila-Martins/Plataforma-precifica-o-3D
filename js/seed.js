/* Plataforma de precificação 3D · dados de demonstração
   Produtos, custos e vendas fictícios, criados apenas para o portfólio. */
const Seed = (function () {
  'use strict';

  const SETTINGS = {
    storeName: 'NOME DA SUA LOJA',
    filamentPricePerKg: 110,
    hourlyRate: 6,
    printerWatts: 150,
    energyPriceKwh: 0.92,
    failureRate: 4,
    packaging: 2,
    marketplaceFee: 14,
    margin: 35
  };

  const MARKETPLACES = [
    { name: 'Venda direta', fee: 0 },
    { name: 'Instagram / WhatsApp', fee: 0 },
    { name: 'Mercado Livre', fee: 14 },
    { name: 'Shopee', fee: 14 },
    { name: 'Personalizado', fee: null }
  ];

  const CATEGORIES = [
    'Chaveiros',
    'Vasos e cachepôs',
    'Organizadores',
    'Suportes',
    'Decoração',
    'Personalizados',
    'Peças técnicas'
  ];

  function product(data) {
    return Object.assign({
      id: null,
      sku: '',
      name: '',
      description: '',
      category: '',
      photo: '',
      status: 'active',
      filamentPricePerKg: SETTINGS.filamentPricePerKg,
      grams: 0,
      hours: 0,
      hourlyRate: SETTINGS.hourlyRate,
      printerWatts: SETTINGS.printerWatts,
      energyPriceKwh: SETTINGS.energyPriceKwh,
      packaging: SETTINGS.packaging,
      extras: 0,
      failureRate: SETTINGS.failureRate,
      marketplace: 'Mercado Livre',
      marketplaceFee: SETTINGS.marketplaceFee,
      margin: SETTINGS.margin,
      priceOverride: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }, data);
  }

  function initialProducts() {
    return [
      product({
        id: 'p_3d0101',
        sku: '3D0101',
        name: 'Vaso Ondas',
        description: 'Vaso decorativo com textura ondulada, impresso em PLA.',
        category: 'Decoração',
        grams: 180,
        hours: 6.5,
        packaging: 3.5
      }),
      product({
        id: 'p_3d0102',
        sku: '3D0102',
        name: 'Suporte de Fone',
        description: 'Suporte de mesa para headset, com base reforçada.',
        category: 'Organizadores',
        grams: 85,
        hours: 3.2,
        packaging: 1.5
      }),
      product({
        id: 'p_3d0103',
        sku: '3D0103',
        name: 'Chaveiro Personalizado',
        description: 'Chaveiro com nome ou logo, disponível em várias cores.',
        category: 'Chaveiros',
        grams: 12,
        hours: 0.4,
        packaging: 0.8,
        extras: 0.3
      }),
      product({
        id: 'p_3d0104',
        sku: '3D0104',
        name: 'Cachepô Geométrico',
        description: 'Cachepô facetado para plantas pequenas e suculentas.',
        category: 'Vasos e cachepôs',
        grams: 220,
        hours: 8,
        packaging: 4
      }),
      product({
        id: 'p_3d0105',
        sku: '3D0105',
        name: 'Miniatura Dragão',
        description: 'Miniatura articulada para colecionadores e mesas de RPG.',
        category: 'Decoração',
        grams: 95,
        hours: 4.5,
        packaging: 2
      }),
      product({
        id: 'p_3d0106',
        sku: '3D0106',
        name: 'Organizador de Gaveta',
        description: 'Bandeja modular para gavetas de escritório.',
        category: 'Organizadores',
        grams: 140,
        hours: 5,
        packaging: 2.5,
        status: 'paused'
      })
    ];
  }

  function daysAgo(days) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - days);
    return date.toISOString().slice(0, 10);
  }

  function round2(value) {
    return Math.round(value * 100) / 100;
  }

  function buildSales(products) {
    const bySku = {};
    products.forEach(function (p) { bySku[p.sku] = p; });

    const entries = [
      ['3D0101', 160, 1, 14],
      ['3D0102', 146, 2, 0],
      ['3D0103', 130, 4, 0],
      ['3D0104', 112, 1, 14],
      ['3D0105', 95, 1, 14],
      ['3D0102', 78, 1, 0],
      ['3D0106', 60, 1, 14],
      ['3D0101', 42, 1, 14],
      ['3D0103', 27, 5, 14],
      ['3D0105', 16, 1, 0],
      ['3D0104', 8, 1, 14],
      ['3D0102', 2, 2, 14],
      ['3D0106', 0, 1, 0]
    ];

    return entries.map(function (entry, index) {
      const product = bySku[entry[0]];
      const qty = entry[2];
      const feePercent = entry[3];
      const quote = Calc.quote(product, { fee: feePercent });
      const unitPrice = round2(quote.price);
      const total = round2(unitPrice * qty);
      const feeValue = round2(total * (feePercent / 100));
      const profit = round2(total - quote.cost * qty - feeValue);
      const createdAt = new Date().toISOString();

      return {
        id: 's_demo_' + (index + 1),
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        date: daysAgo(entry[1]),
        qty: qty,
        unitPrice: unitPrice,
        feePercent: feePercent,
        extraCost: 0,
        unitCost: round2(quote.cost),
        total: total,
        feeValue: feeValue,
        profit: profit,
        note: '',
        createdAt: createdAt
      };
    }).reverse();
  }

  function build() {
    const now = new Date().toISOString();
    const products = initialProducts();
    return {
      app: 'loja3d',
      version: 1,
      meta: { createdAt: now, updatedAt: now },
      settings: Object.assign({}, SETTINGS),
      products: products,
      sales: buildSales(products)
    };
  }

  return {
    SETTINGS: SETTINGS,
    MARKETPLACES: MARKETPLACES,
    CATEGORIES: CATEGORIES,
    product: product,
    build: build
  };
})();

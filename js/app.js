/* Plataforma de precificação 3D · inicialização, rotas e visão geral */
(function () {
  'use strict';

  const App = window.App;
  const { icon, esc, money, pct, num, sum } = App;

  App.storeName = function () {
    const data = Store.all();
    return (data && data.settings && String(data.settings.storeName || '').trim()) || 'NOME DA SUA LOJA';
  };

  const ROUTES = ['painel', 'produtos', 'vendas', 'config'];
  const TITLES = {
    painel: 'Visão geral',
    produtos: 'Produtos',
    vendas: 'Vendas',
    config: 'Configurações'
  };

  /* ---------------- Gráfico ---------------- */

  function monthlyChart(sales) {
    const now = new Date();
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ y: d.getFullYear(), m: d.getMonth(), label: App.MONTHS[d.getMonth()], rev: 0, profit: 0 });
    }
    sales.forEach(function (sale) {
      const d = App.parseDay(sale.date);
      const month = months.filter(function (m) { return m.y === d.getFullYear() && m.m === d.getMonth(); })[0];
      if (month) {
        month.rev += num(sale.total);
        month.profit += num(sale.profit);
      }
    });

    const max = Math.max(1, ...months.map(function (m) { return m.rev; }));
    const W = 720, H = 252, left = 10, right = 10, top = 30, bottom = 34;
    const plotW = W - left - right;
    const plotH = H - top - bottom;
    const slot = plotW / months.length;
    const barW = Math.min(26, slot * 0.26);

    let grid = '';
    for (let i = 0; i <= 3; i++) {
      const y = top + plotH - (plotH * i / 3);
      grid += '<line class="grid-line" x1="' + left + '" y1="' + y + '" x2="' + (W - right) + '" y2="' + y + '"/>';
    }

    let bars = '';
    months.forEach(function (m, i) {
      const cx = left + slot * i + slot / 2;
      const hRev = (m.rev / max) * plotH;
      const hProfit = Math.max(0, (m.profit / max) * plotH);
      const x1 = cx - barW - 3;
      const x2 = cx + 3;

      bars += '<rect x="' + x1 + '" y="' + (top + plotH - hRev) + '" width="' + barW + '" height="' + Math.max(hRev, 0.8) + '" rx="4" class="bar-rev"/>';
      bars += '<rect x="' + x2 + '" y="' + (top + plotH - hProfit) + '" width="' + barW + '" height="' + Math.max(hProfit, 0.8) + '" rx="4" class="bar-profit"/>';

      if (m.rev > 0) {
        bars += '<text x="' + cx + '" y="' + (top + plotH - hRev - 8) + '" text-anchor="middle" font-size="10" fill="#7A6F63">' + esc(App.compactMoney(m.rev)) + '</text>';
      }
      bars += '<text x="' + cx + '" y="' + (H - 12) + '" text-anchor="middle" class="axis-label">' + m.label + '</text>';
    });

    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Faturamento e lucro nos últimos seis meses">' +
      grid + bars + '</svg>' +
      '<div class="chart-legend">' +
      '<span class="legend-item"><span class="legend-swatch" style="background:#2B2621"></span>Faturamento</span>' +
      '<span class="legend-item"><span class="legend-swatch" style="background:#17684A"></span>Lucro líquido</span>' +
      '</div>';
  }

  function rankRow(name, meta, value, sub, ratio, green) {
    const width = Math.max(5, Math.min(100, ratio * 100));
    return '<div class="rank-row">' +
      '<div style="min-width:0"><div class="rank-name">' + esc(name) + '</div><div class="rank-meta">' + meta + '</div></div>' +
      '<div class="rank-value">' + value + (sub ? '<small>' + sub + '</small>' : '') + '</div>' +
      '<div class="rank-bar ' + (green ? 'green' : '') + '"><span style="width:' + width + '%"></span></div>' +
      '</div>';
  }

  function periodSegmented(period, action) {
    const options = [['all', 'Tudo'], ['month', 'Este mês'], ['30', '30 dias'], ['90', '90 dias']];
    return '<div class="segmented">' + options.map(function (opt) {
      return '<button type="button" class="' + (period === opt[0] ? 'active' : '') + '" data-action="' + action + '" data-value="' + opt[0] + '">' + opt[1] + '</button>';
    }).join('') + '</div>';
  }

  /* ---------------- Visão geral ---------------- */

  function viewPainel() {
    const data = Store.all();
    const products = data.products;
    const active = products.filter(function (p) { return p.status === 'active'; });
    const allSales = data.sales;
    const sales = allSales.filter(function (s) { return App.inPeriod(s.date, App.state.dashboardPeriod); });
    const hasSales = allSales.length > 0;

    let html = App.pageHead(
      App.storeName(),
      'Visão geral',
      'Seus produtos, seus custos e o preço certo — tudo em um só lugar.',
      '<button type="button" class="btn btn-secondary" data-action="print-prices">' + icon('printer') + ' Tabela de preços</button>' +
      '<button type="button" class="btn btn-primary" data-action="new-product">' + icon('plus') + ' Novo produto</button>'
    );

    if (!products.length) {
      html += '<div class="card">' + App.emptyState('box', 'Comece pelo primeiro produto',
        'Cadastre uma peça com peso, tempo de impressão e custos. O preço sugerido aparece na hora.',
        '<button type="button" class="btn btn-primary" data-action="new-product">' + icon('plus') + ' Cadastrar produto</button>') + '</div>';
      return html;
    }

    const quoted = active.map(function (p) { return { product: p, quote: Calc.quote(p) }; });
    const avgPrice = quoted.length ? sum(quoted, function (q) { return q.quote.price; }) / quoted.length : 0;
    const avgCost = quoted.length ? sum(quoted, function (q) { return q.quote.cost; }) / quoted.length : 0;
    const avgProfit = quoted.length ? sum(quoted, function (q) { return q.quote.profit; }) / quoted.length : 0;
    const avgMargin = quoted.length ? sum(quoted, function (q) { return q.quote.profitMargin; }) / quoted.length : 0;

    const revenue = sum(sales, function (s) { return num(s.total); });
    const profit = sum(sales, function (s) { return num(s.profit); });
    const cost = sum(sales, function (s) { return num(s.unitCost) * num(s.qty) + num(s.extraCost) + num(s.feeValue); });
    const items = sum(sales, function (s) { return num(s.qty); });
    const margin = revenue > 0 ? (profit / revenue) * 100 : 0;
    const ticket = sales.length ? revenue / sales.length : 0;

    if (!hasSales) {
      html += '<div class="banner">' +
        '<h2>Seu catálogo já está pronto para virar preço.</h2>' +
        '<p>Os produtos de demonstração já estão no catálogo. Confira os custos, ajuste a margem e registre a primeira venda para acompanhar o lucro de verdade.</p>' +
        '<div class="steps">' +
        '<div class="step"><span class="step-num">1</span><div><b>Confira os custos</b><span class="desc">Filamento, horas de impressão, energia e embalagem.</span></div></div>' +
        '<div class="step"><span class="step-num">2</span><div><b>Defina sua margem</b><span class="desc">O preço já sai com a taxa do marketplace embutida.</span></div></div>' +
        '<div class="step"><span class="step-num">3</span><div><b>Registre as vendas</b><span class="desc">O painel mostra faturamento, lucro e margem real.</span></div></div>' +
        '</div></div>';

      html += '<div class="kpis">' +
        App.kpi('Produtos ativos', String(active.length), active.length === 1 ? 'peça no catálogo' : 'peças no catálogo') +
        App.kpi('Preço médio', money(avgPrice), 'por peça, já com taxa e margem') +
        App.kpi('Custo médio', money(avgCost), 'material + máquina + extras') +
        App.kpi('Lucro médio', money(avgProfit), 'margem média de ' + pct(avgMargin), 'is-green') +
        '</div>';

      const ranked = quoted.slice().sort(function (a, b) { return b.quote.profit - a.quote.profit; }).slice(0, 6);
      const maxProfit = Math.max(1, ...ranked.map(function (r) { return Math.abs(r.quote.profit); }));

      let rankingHTML;
      if (!ranked.length) {
        rankingHTML = App.emptyState('box', 'Nenhum produto ativo', 'Ative um produto no catálogo para ver o ranking.');
      } else {
        rankingHTML = '<div class="rank">' + ranked.map(function (r) {
          return rankRow(
            r.product.name || r.product.sku || 'Produto',
            'Preço ' + esc(money(r.quote.price)) + ' · margem ' + esc(pct(r.quote.profitMargin)),
            esc(money(r.quote.profit)),
            'lucro/peça',
            Math.abs(r.quote.profit) / maxProfit,
            true
          );
        }).join('') + '</div>';
      }

      html += '<div class="grid grid-2">' +
        '<div class="card"><div class="card-head"><div><div class="card-title">Produtos com melhor lucro</div><div class="card-sub">Lucro líquido estimado por peça</div></div>' +
        '<span class="margin-chip">' + icon('sparkle') + 'Margem média ' + esc(pct(avgMargin)) + '</span></div>' + rankingHTML + '</div>' +
        '<div class="card"><div class="card-head"><div><div class="card-title">Catálogo em números</div><div class="card-sub">Base para a sua precificação</div></div></div>' +
        '<div class="kv"><span>Produtos ativos</span><b>' + active.length + '</b></div>' +
        '<div class="kv"><span>Produtos pausados</span><b>' + (products.length - active.length) + '</b></div>' +
        '<div class="kv"><span>Custo médio por peça</span><b>' + money(avgCost) + '</b></div>' +
        '<div class="kv"><span>Preço médio sugerido</span><b>' + money(avgPrice) + '</b></div>' +
        '<div class="kv"><span>Lucro médio por peça</span><b class="green">' + money(avgProfit) + '</b></div>' +
        '<div class="kv"><span>Margem média real</span><b>' + pct(avgMargin) + '</b></div>' +
        '<div class="mt-16 small muted">Os valores usam a taxa e a margem de cada produto. Ajuste em <a class="link" href="#/produtos">Produtos</a>.</div>' +
        '</div></div>';

      return html;
    }

    /* Com vendas registradas */
    const revenueChart = monthlyChart(allSales);

    html += '<div class="toolbar" style="justify-content:space-between">' +
      '<div class="small muted">Resumo do período</div>' + periodSegmented(App.state.dashboardPeriod, 'set-dash-period') + '</div>';

    html += '<div class="kpis">' +
      App.kpi('Faturamento', money(revenue), sales.length + (sales.length === 1 ? ' pedido' : ' pedidos') + (items ? ' · ' + App.num(items, 0) + ' itens' : '')) +
      App.kpi('Lucro líquido', money(profit), 'margem de ' + pct(margin), 'is-green') +
      App.kpi('Custo total', money(cost), 'produção + taxas') +
      App.kpi('Ticket médio', money(ticket), 'por pedido', 'is-accent') +
      '</div>';

    const byProduct = {};
    sales.forEach(function (s) {
      const key = s.productId || s.productName;
      if (!byProduct[key]) byProduct[key] = { name: s.productName || s.sku || 'Produto', profit: 0, revenue: 0, qty: 0 };
      byProduct[key].profit += num(s.profit);
      byProduct[key].revenue += num(s.total);
      byProduct[key].qty += num(s.qty);
    });
    const top = Object.keys(byProduct).map(function (k) { return byProduct[k]; }).sort(function (a, b) { return b.profit - a.profit; }).slice(0, 5);
    const maxProfit = Math.max(1, ...top.map(function (t) { return Math.abs(t.profit); }));

    let topHTML;
    if (!top.length) {
      topHTML = App.emptyState('cart', 'Nenhuma venda no período', 'Troque o filtro de período ou registre uma nova venda.');
    } else {
      topHTML = '<div class="rank">' + top.map(function (t) {
        return rankRow(t.name, esc(App.num(t.qty, 0)) + ' un · ' + esc(money(t.revenue)), esc(money(t.profit)), 'lucro', Math.abs(t.profit) / maxProfit, true);
      }).join('') + '</div>';
    }

    html += '<div class="grid grid-2">' +
      '<div class="card chart-card"><div class="card-head"><div><div class="card-title">Últimos 6 meses</div><div class="card-sub">Faturamento e lucro líquido por mês</div></div></div>' +
      '<div class="chart-wrap">' + revenueChart + '</div></div>' +
      '<div class="card"><div class="card-head"><div><div class="card-title">Top produtos</div><div class="card-sub">Quem mais dá lucro no período</div></div>' +
      '<a class="link small" href="#/vendas">Vendas</a></div>' + topHTML + '</div></div>';

    const recent = sales.slice().sort(function (a, b) {
      return String(b.date).localeCompare(String(a.date));
    }).slice(0, 5);

    let recentHTML;
    if (!recent.length) {
      recentHTML = App.emptyState('cart', 'Nenhuma venda neste período', 'As vendas aparecem aqui assim que forem registradas.');
    } else {
      recentHTML = '<div class="table-wrap"><table class="table"><thead><tr>' +
        '<th>Data</th><th>Produto</th><th class="num">Qtd</th><th class="num">Total</th><th class="num">Lucro</th>' +
        '</tr></thead><tbody>' + recent.map(function (s) {
          return '<tr><td class="nowrap">' + esc(App.dateBR(s.date)) + '</td>' +
            '<td><div class="prod-name">' + esc(s.productName || s.sku || 'Produto') + '</div><div class="prod-sku">' + esc(s.sku || '') + '</div></td>' +
            '<td class="num">' + App.num(s.qty, 0) + '</td>' +
            '<td class="num money-strong">' + money(s.total) + '</td>' +
            '<td class="num money-strong ' + (num(s.profit) >= 0 ? 'green' : 'red') + '">' + money(s.profit) + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    }

    html += '<div class="card mt-16"><div class="card-head"><div><div class="card-title">Vendas recentes</div><div class="card-sub">Últimos lançamentos do período</div></div>' +
      '<a class="link small" href="#/vendas">Ver todas</a></div>' + recentHTML + '</div>';

    return html;
  }

  /* ---------------- Rotas ---------------- */

  function syncBrand() {
    const name = App.storeName();
    const brand = document.getElementById('brandName');
    if (brand) brand.textContent = name;
    const link = document.getElementById('brandLink');
    if (link) link.setAttribute('aria-label', name);
  }

  function render() {
    const view = document.getElementById('view');
    if (!view) return;

    syncBrand();

    if (App.state.route === 'painel') view.innerHTML = viewPainel();
    else if (App.state.route === 'produtos' && App.viewProdutos) view.innerHTML = App.viewProdutos();
    else if (App.state.route === 'vendas' && App.viewVendas) view.innerHTML = App.viewVendas();
    else if (App.state.route === 'config' && App.viewConfig) view.innerHTML = App.viewConfig();

    App.hydrateIcons(view);

    if (App.state.route === 'produtos' && App.bindProdutos) App.bindProdutos();
    if (App.state.route === 'vendas' && App.bindVendas) App.bindVendas();
    if (App.state.route === 'config' && App.bindConfig) App.bindConfig();

    document.title = (TITLES[App.state.route] || 'Precificação') + ' · ' + App.storeName();
  }

  App.render = render;

  function onRoute(scroll) {
    App.closeModal();
    const raw = location.hash.replace(/^#\/?/, '');
    App.state.route = ROUTES.indexOf(raw) >= 0 ? raw : 'painel';
    App.$$('[data-nav]').forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('data-nav') === App.state.route);
    });
    render();
    if (scroll !== false) window.scrollTo(0, 0);
  }

  App.addActions({
    'set-dash-period': function (el) {
      App.state.dashboardPeriod = el.getAttribute('data-value');
      render();
    }
  });

  function boot() {
    Store.init();
    App.hydrateIcons(document);
    if (!location.hash) {
      try { history.replaceState(null, '', '#/painel'); } catch (err) { location.hash = '#/painel'; }
    }
    window.addEventListener('hashchange', function () { onRoute(true); });
    onRoute(true);
    if (!Store.available()) {
      App.toast('Este navegador bloqueou o armazenamento local. Abra com Chrome ou Edge para salvar os dados.', 'error');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

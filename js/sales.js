/* Plataforma de precificação 3D · vendas e histórico */
(function () {
  'use strict';

  const App = window.App;
  const { icon, esc, money, num } = App;

  function salesInPeriod() {
    return Store.all().sales.filter(function (s) {
      return App.inPeriod(s.date, App.state.salesPeriod);
    });
  }

  function totals(sales) {
    const revenue = App.sum(sales, function (s) { return num(s.total); });
    const profit = App.sum(sales, function (s) { return num(s.profit); });
    const cost = App.sum(sales, function (s) { return num(s.unitCost) * num(s.qty) + num(s.extraCost) + num(s.feeValue); });
    const items = App.sum(sales, function (s) { return num(s.qty); });
    return { revenue: revenue, profit: profit, cost: cost, items: items };
  }

  function productOptions(selectedId) {
    const products = Store.all().products.slice().sort(function (a, b) {
      if (a.status !== b.status) return a.status === 'active' ? -1 : 1;
      return String(a.name || a.sku).localeCompare(String(b.name || b.sku), 'pt-BR');
    });
    return products.map(function (p) {
      return '<option value="' + esc(p.id) + '"' + (p.id === selectedId ? ' selected' : '') + '>' +
        esc(p.name || p.sku || 'Produto') + ' · ' + esc(p.sku || '—') + (p.status === 'paused' ? ' (pausado)' : '') +
        '</option>';
    }).join('');
  }

  function viewVendas() {
    const data = Store.all();
    const sales = salesInPeriod();
    const stats = totals(sales);

    let html = App.pageHead(
      'Movimento',
      'Vendas',
      'Registre cada venda para ver o lucro que realmente sobrou, já descontando custo e taxa.'
    );

    if (!data.products.length) {
      html += '<div class="card">' + App.emptyState('box', 'Cadastre um produto antes de vender',
        'O registro de venda usa o custo e o preço do produto cadastrado.',
        '<button type="button" class="btn btn-primary" data-action="new-product">' + icon('plus') + ' Cadastrar produto</button>') + '</div>';
      return html;
    }

    html += '<div class="kpis">' +
      App.kpi('Faturamento', money(stats.revenue), sales.length + (sales.length === 1 ? ' pedido' : ' pedidos') + ' no período') +
      App.kpi('Lucro líquido', money(stats.profit), stats.revenue > 0 ? 'margem de ' + App.pct(stats.profit / stats.revenue * 100) : 'sem vendas no período', 'is-green') +
      App.kpi('Custos e taxas', money(stats.cost), 'custo de produção + marketplace') +
      App.kpi('Itens vendidos', App.num(stats.items, 0), stats.items === 1 ? 'unidade' : 'unidades', 'is-accent') +
      '</div>';

    html += '<div class="card"><div class="card-head"><div>' +
      '<div class="card-title">Registrar venda</div>' +
      '<div class="card-sub">O custo usado é o do produto no momento da venda.</div></div></div>' +
      '<form id="saleForm" autocomplete="off">' +
      '<div class="sale-form">' +
      '<label class="field sale-product"><span>Produto</span><select class="select" name="productId">' + productOptions(null) + '</select></label>' +
      '<label class="field"><span>Data</span><input class="input" type="date" name="date" value="' + App.todayISO() + '"></label>' +
      '<label class="field"><span>Quantidade</span><input class="input" type="number" name="qty" min="1" step="1" value="1"></label>' +
      '<label class="field"><span>Preço unitário</span><div class="input-suffix"><input class="input" type="number" name="unitPrice" min="0" step="0.01" value=""><span class="suffix">R$</span></div></label>' +
      '<label class="field"><span>Taxa</span><div class="input-suffix"><input class="input" type="number" name="feePercent" min="0" max="95" step="0.1" value=""><span class="suffix">%</span></div></label>' +
      '<label class="field"><span>Extras</span><div class="input-suffix"><input class="input" type="number" name="extraCost" min="0" step="0.01" value="0"><span class="suffix">R$</span></div></label>' +
      '<button type="submit" class="btn btn-primary sale-submit">' + icon('plus') + ' Registrar</button>' +
      '</div>' +
      '<div class="sale-summary" id="saleSummary"></div>' +
      '</form></div>';

    let listHTML;
    if (!sales.length) {
      listHTML = App.emptyState('cart', 'Nenhuma venda neste período',
        'Registre uma venda acima ou troque o filtro de período.',
        data.sales.length ? '<button type="button" class="btn btn-secondary" data-action="set-sales-period" data-value="all">Ver todas as vendas</button>' : '');
    } else {
      listHTML = '<div class="table-wrap"><table class="table"><thead><tr>' +
        '<th>Data</th><th>Produto</th><th class="num">Qtd</th><th class="num">Preço unit.</th><th class="num">Total</th>' +
        '<th class="num">Taxa</th><th class="num">Lucro</th><th class="actions">Ações</th>' +
        '</tr></thead><tbody>' + sales.map(function (s) {
          const profit = num(s.profit);
          return '<tr>' +
            '<td class="nowrap">' + esc(App.dateBR(s.date)) + '</td>' +
            '<td><div class="prod-name">' + esc(s.productName || 'Produto removido') + '</div><div class="prod-sku">' + esc(s.sku || '') + '</div></td>' +
            '<td class="num">' + App.num(s.qty, 0) + '</td>' +
            '<td class="num">' + money(s.unitPrice) + '</td>' +
            '<td class="num money-strong">' + money(s.total) + '</td>' +
            '<td class="num">' + App.pct(s.feePercent) + '</td>' +
            '<td class="num money-strong ' + (profit >= 0 ? 'green' : 'red') + '">' + money(profit) + '</td>' +
            '<td class="actions"><button type="button" class="icon-btn danger" title="Excluir venda" aria-label="Excluir venda" data-action="delete-sale" data-id="' + esc(s.id) + '">' + icon('trash') + '</button></td>' +
            '</tr>';
        }).join('') + '</tbody></table></div>';
    }

    html += '<div class="card mt-16"><div class="card-head"><div>' +
      '<div class="card-title">Histórico</div>' +
      '<div class="card-sub">' + (sales.length ? sales.length + (sales.length === 1 ? ' venda listada' : ' vendas listadas') : 'Nenhuma venda no filtro atual') + '</div></div>' +
      '<div class="segmented">' +
      [['all', 'Tudo'], ['month', 'Este mês'], ['30', '30 dias'], ['90', '90 dias']].map(function (o) {
        return '<button type="button" class="' + (App.state.salesPeriod === o[0] ? 'active' : '') + '" data-action="set-sales-period" data-value="' + o[0] + '">' + o[1] + '</button>';
      }).join('') +
      '</div></div>' + listHTML + '</div>';

    return html;
  }

  function updateSummary() {
    const form = document.getElementById('saleForm');
    const box = document.getElementById('saleSummary');
    if (!form || !box) return;

    const product = Store.findProduct(form.elements.productId.value);
    const qty = Math.max(0, num(form.elements.qty.value));
    const price = Math.max(0, num(form.elements.unitPrice.value));
    const fee = Math.max(0, num(form.elements.feePercent.value));
    const extra = Math.max(0, num(form.elements.extraCost.value));

    const total = qty * price;
    const feeValue = total * (fee / 100);
    const unitCost = product ? Calc.costs(product).cost : 0;
    const profit = total - unitCost * qty - feeValue - extra;

    box.innerHTML =
      '<span>Total <b>' + money(total) + '</b></span>' +
      '<span>Taxa <b>' + money(feeValue) + '</b></span>' +
      '<span>Custo <b>' + money(unitCost * qty) + '</b></span>' +
      '<span class="' + (profit >= 0 ? 'green' : 'red') + '">Lucro estimado <b>' + money(profit) + '</b></span>';
  }

  function syncFromProduct() {
    const form = document.getElementById('saleForm');
    if (!form) return;
    const product = Store.findProduct(form.elements.productId.value);
    if (!product) return;
    const quote = Calc.quote(product);
    form.elements.unitPrice.value = quote.price.toFixed(2);
    form.elements.feePercent.value = Calc.num(product.marketplaceFee);
    updateSummary();
  }

  function saveSale() {
    const form = document.getElementById('saleForm');
    if (!form) return;

    const product = Store.findProduct(form.elements.productId.value);
    if (!product) {
      App.toast('Escolha um produto válido.', 'error');
      return;
    }

    const qty = Math.floor(num(form.elements.qty.value));
    const unitPrice = num(form.elements.unitPrice.value);
    if (qty < 1) {
      App.toast('A quantidade precisa ser pelo menos 1.', 'error');
      return;
    }
    if (unitPrice < 0) {
      App.toast('Informe um preço válido.', 'error');
      return;
    }

    const date = form.elements.date.value || App.todayISO();
    const feePercent = Calc.clamp(form.elements.feePercent.value, 0, 95);
    const extraCost = Math.max(0, num(form.elements.extraCost.value));
    const unitCost = Calc.costs(product).cost;
    const total = qty * unitPrice;
    const feeValue = total * (feePercent / 100);
    const profit = total - unitCost * qty - feeValue - extraCost;

    const sale = {
      id: Store.uid('s'),
      productId: product.id,
      productName: product.name || product.sku,
      sku: product.sku,
      date: date,
      qty: qty,
      unitPrice: unitPrice,
      feePercent: feePercent,
      extraCost: extraCost,
      unitCost: unitCost,
      total: total,
      feeValue: feeValue,
      profit: profit,
      note: '',
      createdAt: new Date().toISOString()
    };

    if (!Store.addSale(sale)) {
      App.toast('Não foi possível salvar a venda. Faça um backup e libere espaço.', 'error');
      return;
    }

    App.toast('Venda registrada.');
    App.render();
  }

  async function deleteSale(id) {
    const sale = Store.all().sales.filter(function (s) { return s.id === id; })[0];
    if (!sale) return;
    const confirmed = await App.confirmDialog({
      title: 'Excluir venda?',
      message: 'A venda de ' + (sale.productName || 'produto') + ' em ' + App.dateBR(sale.date) + ' será removida. O faturamento e o lucro serão recalculados.',
      confirmLabel: 'Excluir venda',
      danger: true
    });
    if (!confirmed) return;
    Store.removeSale(id);
    App.toast('Venda excluída.');
    App.render();
  }

  function bindVendas() {
    const form = document.getElementById('saleForm');
    if (!form) return;

    form.addEventListener('change', function (e) {
      if (e.target.name === 'productId') syncFromProduct();
    });
    form.addEventListener('input', updateSummary);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      saveSale();
    });

    syncFromProduct();
    updateSummary();
  }

  App.viewVendas = viewVendas;
  App.bindVendas = bindVendas;

  App.addActions({
    'set-sales-period': function (el) {
      App.state.salesPeriod = el.getAttribute('data-value');
      App.render();
    },
    'delete-sale': function (el) { deleteSale(el.getAttribute('data-id')); }
  });
})();

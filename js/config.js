/* Plataforma de precificação 3D · configurações, backup e exportações */
(function () {
  'use strict';

  const App = window.App;
  const { icon, esc, money, pct } = App;

  function fieldNum(label, name, value, suffix, step, hint) {
    return '<label class="field"><span>' + esc(label) +
      (hint ? ' <span class="hint">' + esc(hint) + '</span>' : '') + '</span>' +
      '<div class="input-suffix"><input class="input" type="number" min="0" step="' + (step || 'any') + '" name="' + name + '" value="' + esc(value) + '">' +
      '<span class="suffix">' + esc(suffix || '') + '</span></div></label>';
  }

  function viewConfig() {
    const data = Store.all();
    const settings = data.settings;
    const usage = Store.usage();
    const ratio = usage.ratio;
    const meterClass = ratio > 0.85 ? 'danger' : ratio > 0.6 ? 'warn' : '';
    const updated = data.meta && data.meta.updatedAt
      ? new Date(data.meta.updatedAt).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
      : '—';

    let html = App.pageHead(
      'Ajustes',
      'Configurações',
      'Padrões de cálculo, backup e tudo que fica salvo neste navegador.'
    );

    html += '<div class="config-grid">' +

      /* Padrões */
      '<div class="card span-2"><div class="card-head"><div>' +
      '<div class="card-title">Padrões de cálculo</div>' +
      '<div class="card-sub">Usados ao criar novos produtos. Cada produto guarda os próprios valores.</div></div>' +
      '<span class="badge badge-accent">' + icon('sparkle') + esc(settings.storeName || 'NOME DA SUA LOJA') + '</span></div>' +
      '<form id="settingsForm">' +
      '<div class="settings-grid" style="margin-bottom:14px">' +
      '<label class="field" style="grid-column:span 2"><span>Nome da loja / empresa</span>' +
      '<input class="input" type="text" name="storeName" maxlength="60" value="' + esc(settings.storeName || '') + '" placeholder="Ex.: Minha Loja 3D"></label>' +
      '</div>' +
      '<div class="settings-grid">' +
      fieldNum('Filamento', 'filamentPricePerKg', settings.filamentPricePerKg, 'R$/kg', '0.01') +
      fieldNum('Hora máquina', 'hourlyRate', settings.hourlyRate, 'R$/h', '0.01') +
      fieldNum('Potência da impressora', 'printerWatts', settings.printerWatts, 'W', '1') +
      fieldNum('Energia', 'energyPriceKwh', settings.energyPriceKwh, 'R$/kWh', '0.01') +
      fieldNum('Taxa de falha', 'failureRate', settings.failureRate, '%', '0.1') +
      fieldNum('Embalagem', 'packaging', settings.packaging, 'R$', '0.01') +
      fieldNum('Margem padrão', 'margin', settings.margin, '%', '0.1') +
      fieldNum('Taxa de marketplace', 'marketplaceFee', settings.marketplaceFee, '%', '0.1') +
      '<div style="display:flex;align-items:flex-end"><button type="submit" class="btn btn-primary" style="width:100%">' + icon('check') + ' Salvar padrões</button></div>' +
      '</div></form></div>' +

      /* Backup */
      '<div class="card"><div class="card-head"><div>' +
      '<div class="card-title">Dados e backup</div>' +
      '<div class="card-sub">Seus dados ficam neste navegador</div></div></div>' +
      '<div class="action-list">' +
      '<div class="action-row"><div class="action-ico">' + icon('download') + '</div>' +
      '<div class="action-text"><b>Backup completo</b><span>Produtos, fotos, vendas e configurações em um arquivo.</span></div>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="export-backup">Baixar</button></div>' +

      '<div class="action-row"><div class="action-ico">' + icon('upload') + '</div>' +
      '<div class="action-text"><b>Restaurar backup</b><span>Substitui os dados atuais pelo arquivo escolhido.</span></div>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="import-backup">Importar</button></div>' +

      '<div class="action-row"><div class="action-ico">' + icon('box') + '</div>' +
      '<div class="action-text"><b>Produtos em CSV</b><span>Planilha com custo, preço e margem de cada peça.</span></div>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="export-products">Exportar</button></div>' +

      '<div class="action-row"><div class="action-ico">' + icon('cart') + '</div>' +
      '<div class="action-text"><b>Vendas em CSV</b><span>Histórico com faturamento, taxa e lucro.</span></div>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="export-sales">Exportar</button></div>' +

      '<div class="action-row"><div class="action-ico">' + icon('database') + '</div>' +
      '<div class="action-text"><b>Reimportar dados de exemplo</b><span>Recoloca os produtos de demonstração que estiverem faltando.</span></div>' +
      '<button type="button" class="btn btn-secondary btn-sm" data-action="reimport-seed">Reimportar</button></div>' +
      '</div>' +
      '<input type="file" id="importFile" accept=".json,application/json" hidden>' +
      '</div>' +

      /* Armazenamento */
      '<div class="card"><div class="card-head"><div>' +
      '<div class="card-title">Armazenamento</div>' +
      '<div class="card-sub">Limite aproximado do navegador</div></div>' +
      '<span class="badge ' + (ratio > 0.85 ? 'badge-accent' : 'badge-gray') + '">' + Math.round(ratio * 100) + '%</span></div>' +
      '<div class="meter ' + meterClass + '"><span style="width:' + Math.max(2, Math.round(ratio * 100)) + '%"></span></div>' +
      '<div class="small muted">' + App.formatBytes(usage.bytes) + ' de ~' + App.formatBytes(usage.quota) + ' usados</div>' +
      '<div class="kv mt-16"><span>Produtos</span><b>' + data.products.length + '</b></div>' +
      '<div class="kv"><span>Vendas</span><b>' + data.sales.length + '</b></div>' +
      '<div class="kv"><span>Última alteração</span><b>' + esc(updated) + '</b></div>' +
      '<div class="note mt-16" style="font-size:11.5px;color:var(--muted-2);line-height:1.5">' +
      'O backup é a única forma de levar os dados para outro computador. Baixe uma cópia de vez em quando.' +
      '<button type="button" class="link" style="border:0;background:none;padding:0;margin-top:8px;display:block" data-action="clear-all">Apagar todos os dados</button>' +
      '</div></div>' +

      /* Como funciona */
      '<div class="card span-2"><div class="card-head"><div>' +
      '<div class="card-title">Como o preço é calculado</div>' +
      '<div class="card-sub">Custo de produção, taxa de marketplace e margem em um só lugar</div></div></div>' +
      '<div class="formula-grid">' +
      '<div class="formula"><div class="lbl">Custo por peça</div><div class="expr">filamento + energia + máquina + falhas + extras</div>' +
      '<p>O filamento é R$/kg × gramas ÷ 1000. A energia é potência ÷ 1000 × horas × R$/kWh. A taxa de falha incide sobre o custo de produção.</p></div>' +
      '<div class="formula"><div class="lbl">Preço de venda</div><div class="expr">custo × (1 + margem) ÷ (1 − taxa)</div>' +
      '<p>A taxa do marketplace é descontada do preço final, então o preço sobe para preservar a margem. O lucro líquido já desconta custo e taxa.</p></div>' +
      '</div>' +
      '<ul class="tips">' +
      '<li>O custo é salvo em cada venda: mudar um produto depois não altera o histórico.</li>' +
      '<li>Use a margem para definir quanto quer ganhar sobre o custo. A margem real é o lucro dividido pelo preço.</li>' +
      '<li>Preço manual: preencha o campo no produto quando quiser fixar um valor de venda.</li>' +
      '<li>Backup recomendado antes de limpar o navegador ou trocar de computador.</li>' +
      '</ul></div>' +

      '</div>';

    return html;
  }

  /* ---------------- Exportações ---------------- */

  function fileSlug() {
    const name = (Store.all().settings && Store.all().settings.storeName) || 'loja3d';
    return String(name).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'loja3d';
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(Store.all(), null, 2)], { type: 'application/json' });
    App.download(blob, fileSlug() + '-backup-' + App.todayISO() + '.json');
    App.toast('Backup completo baixado.');
  }

  function exportProductsCSV() {
    const rows = [['SKU', 'Nome', 'Categoria', 'Status', 'Filamento (R$/kg)', 'Gramas', 'Horas', 'Custo (R$)', 'Preço sugerido (R$)', 'Lucro (R$)', 'Margem (%)', 'Taxa (%)']];
    Store.all().products.forEach(function (p) {
      const q = Calc.quote(p);
      rows.push([
        p.sku || '', p.name || '', p.category || '', p.status === 'paused' ? 'Pausado' : 'Ativo',
        App.csvNumber(p.filamentPricePerKg), App.csvNumber(p.grams), App.csvNumber(p.hours),
        App.csvNumber(q.cost), App.csvNumber(q.price), App.csvNumber(q.profit),
        App.csvNumber(q.profitMargin, 1), App.csvNumber(q.fee, 1)
      ]);
    });
    App.download(new Blob([App.toCSV(rows)], { type: 'text/csv;charset=utf-8' }), fileSlug() + '-produtos-' + App.todayISO() + '.csv');
    App.toast('Produtos exportados em CSV.');
  }

  function exportSalesCSV() {
    const rows = [['Data', 'Produto', 'SKU', 'Qtd', 'Preço unitário (R$)', 'Total (R$)', 'Taxa (%)', 'Custo (R$)', 'Lucro (R$)', 'Extras (R$)', 'Observação']];
    Store.all().sales.forEach(function (s) {
      rows.push([
        s.date, s.productName || '', s.sku || '', App.csvNumber(s.qty, 0),
        App.csvNumber(s.unitPrice), App.csvNumber(s.total), App.csvNumber(s.feePercent, 1),
        App.csvNumber(App.num(s.unitCost) * App.num(s.qty)), App.csvNumber(s.profit), App.csvNumber(s.extraCost), s.note || ''
      ]);
    });
    App.download(new Blob([App.toCSV(rows)], { type: 'text/csv;charset=utf-8' }), fileSlug() + '-vendas-' + App.todayISO() + '.csv');
    App.toast('Vendas exportadas em CSV.');
  }

  /* ---------------- Importação ---------------- */

  function importBackupFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function () {
      let parsed;
      try {
        parsed = JSON.parse(reader.result);
      } catch (err) {
        App.toast('Arquivo inválido: não parece um backup JSON.', 'error');
        return;
      }
      if (!parsed || !Array.isArray(parsed.products)) {
        App.toast('Backup inválido: não encontrei a lista de produtos.', 'error');
        return;
      }
      App.confirmDialog({
        title: 'Restaurar este backup?',
        message: 'Os dados atuais serão substituídos por ' + parsed.products.length + ' produto(s)' +
          (Array.isArray(parsed.sales) ? ' e ' + parsed.sales.length + ' venda(s)' : '') + '. O backup atual será perdido.',
        confirmLabel: 'Restaurar backup',
        danger: true
      }).then(function (confirmed) {
        if (!confirmed) return;
        if (!Store.replace(parsed)) {
          App.toast('Não foi possível restaurar: armazenamento cheio.', 'error');
          return;
        }
        App.toast('Backup restaurado.');
        App.render();
      });
    };
    reader.onerror = function () { App.toast('Não foi possível ler o arquivo.', 'error'); };
    reader.readAsText(file, 'utf-8');
  }

  function reimportSeed() {
    const existing = Store.all().products.map(function (p) { return p.sku; });
    const seedProducts = Seed.build().products;
    let added = 0;
    seedProducts.forEach(function (p) {
      if (existing.indexOf(p.sku) < 0) {
        p.id = Store.uid('p');
        Store.all().products.unshift(p);
        added++;
      }
    });
    if (!added) {
      App.toast('Os produtos de demonstração já estão no catálogo.');
      return;
    }
    Store.save();
    App.toast(added + ' produto(s) de demonstração reimportado(s).');
    App.render();
  }

  async function clearAll() {
    const confirmed = await App.confirmDialog({
      title: 'Apagar todos os dados?',
      message: 'Produtos, fotos, vendas e configurações serão removidos deste navegador. Baixe um backup antes se quiser guardar.',
      confirmLabel: 'Apagar tudo',
      danger: true
    });
    if (!confirmed) return;
    Store.empty();
    App.toast('Dados apagados. O catálogo está vazio.');
    location.hash = '#/painel';
    App.render();
  }

  /* ---------------- Bind ---------------- */

  function bindConfig() {
    const form = document.getElementById('settingsForm');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const storeName = String(form.elements.storeName.value || '').trim() || 'NOME DA SUA LOJA';
        const settings = {
          storeName: storeName,
          filamentPricePerKg: Calc.num(form.elements.filamentPricePerKg.value),
          hourlyRate: Calc.num(form.elements.hourlyRate.value),
          printerWatts: Calc.num(form.elements.printerWatts.value),
          energyPriceKwh: Calc.num(form.elements.energyPriceKwh.value),
          failureRate: Calc.num(form.elements.failureRate.value),
          packaging: Calc.num(form.elements.packaging.value),
          marketplaceFee: Calc.num(form.elements.marketplaceFee.value),
          margin: Calc.num(form.elements.margin.value)
        };
        if (!Store.updateSettings(settings)) {
          App.toast('Não foi possível salvar as configurações.', 'error');
          return;
        }
        App.toast('Padrões atualizados.');
        App.render();
      });
    }

    const file = document.getElementById('importFile');
    if (file) {
      file.addEventListener('change', function () {
        importBackupFile(file.files && file.files[0]);
        file.value = '';
      });
    }
  }

  App.viewConfig = viewConfig;
  App.bindConfig = bindConfig;

  App.addActions({
    'backup': exportBackup,
    'export-backup': exportBackup,
    'export-products': exportProductsCSV,
    'export-sales': exportSalesCSV,
    'import-backup': function () {
      const input = document.getElementById('importFile');
      if (input) input.click();
    },
    'reimport-seed': reimportSeed,
    'clear-all': clearAll
  });
})();

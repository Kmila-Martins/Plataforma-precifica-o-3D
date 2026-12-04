/* Plataforma de precificação 3D · catálogo, calculadora e editor de produto */
(function () {
  'use strict';

  const App = window.App;
  const { icon, esc, money, pct } = App;

  /* ---------------- Lista ---------------- */

  function filteredProducts() {
    const list = Store.all().products.slice();
    const query = App.state.productQuery.trim().toLowerCase();
    let result = list;

    if (query) {
      result = result.filter(function (p) {
        return [p.name, p.sku, p.category].join(' ').toLowerCase().indexOf(query) >= 0;
      });
    }
    if (App.state.productStatus !== 'all') {
      result = result.filter(function (p) { return p.status === App.state.productStatus; });
    }

    const sort = App.state.productSort;
    result.sort(function (a, b) {
      if (sort === 'name') return String(a.name || a.sku).localeCompare(String(b.name || b.sku), 'pt-BR');
      if (sort === 'price') return Calc.quote(b).price - Calc.quote(a).price;
      if (sort === 'profit') return Calc.quote(b).profit - Calc.quote(a).profit;
      if (sort === 'margin') return Calc.quote(b).profitMargin - Calc.quote(a).profitMargin;
      return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
    });
    return result;
  }

  function statusBadge(status) {
    if (status === 'paused') {
      return '<span class="badge badge-gray"><span class="badge-dot"></span>Pausado</span>';
    }
    return '<span class="badge badge-green"><span class="badge-dot"></span>Ativo</span>';
  }

  function tableHTML(list) {
    if (!list.length) {
      return App.emptyState('search', 'Nenhum produto encontrado', 'Tente outro termo ou limpe os filtros.',
        '<button type="button" class="btn btn-secondary" data-action="clear-filters">Limpar filtros</button>');
    }

    const rows = list.map(function (p) {
      const q = Calc.quote(p);
      return '<tr class="clickable" data-action="edit-product" data-id="' + esc(p.id) + '">' +
        '<td><div class="prod-cell">' + App.thumb(p) +
        '<div style="min-width:0"><div class="prod-name">' + esc(p.name || p.sku || 'Sem nome') + '</div>' +
        '<div class="prod-sku">' + esc(p.sku || '—') + '</div></div></div></td>' +
        '<td>' + (p.category ? esc(p.category) : '<span class="muted">—</span>') + '</td>' +
        '<td class="num">' + money(q.cost) + '</td>' +
        '<td class="num"><span class="money-strong">' + money(q.price) + '</span>' + (q.isOverride ? '<div class="prod-sku">manual</div>' : '') + '</td>' +
        '<td class="num money-strong ' + (q.profit >= 0 ? 'green' : 'red') + '">' + money(q.profit) + '</td>' +
        '<td class="num">' + pct(q.profitMargin) + '</td>' +
        '<td>' + statusBadge(p.status) + '</td>' +
        '<td class="actions">' +
        '<button type="button" class="icon-btn" title="Editar" aria-label="Editar" data-action="edit-product" data-id="' + esc(p.id) + '">' + icon('edit') + '</button>' +
        '<button type="button" class="icon-btn" title="Duplicar" aria-label="Duplicar" data-action="duplicate-product" data-id="' + esc(p.id) + '">' + icon('copy') + '</button>' +
        '<button type="button" class="icon-btn danger" title="Excluir" aria-label="Excluir" data-action="delete-product" data-id="' + esc(p.id) + '">' + icon('trash') + '</button>' +
        '</td></tr>';
    }).join('');

    return '<div class="table-wrap"><table class="table"><thead><tr>' +
      '<th>Produto</th><th>Categoria</th><th class="num">Custo</th><th class="num">Preço sugerido</th>' +
      '<th class="num">Lucro líq.</th><th class="num">Margem</th><th>Status</th><th class="actions">Ações</th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function viewProdutos() {
    const data = Store.all();
    let html = App.pageHead(
      'Catálogo',
      'Produtos',
      'Cada peça com seu custo real e o preço de venda já com margem e taxa.',
      '<button type="button" class="btn btn-secondary" data-action="print-prices">' + icon('printer') + ' Tabela de preços</button>' +
      '<button type="button" class="btn btn-primary" data-action="new-product">' + icon('plus') + ' Novo produto</button>'
    );

    if (!data.products.length) {
      html += '<div class="card">' + App.emptyState('box', 'Nenhum produto cadastrado',
        'Cadastre a primeira peça para calcular custo e preço de venda.',
        '<button type="button" class="btn btn-primary" data-action="new-product">' + icon('plus') + ' Cadastrar produto</button>') + '</div>';
      return html;
    }

    const list = filteredProducts();
    const statusOptions = [['all', 'Todos'], ['active', 'Ativos'], ['paused', 'Pausados']];
    const sortOptions = [['recent', 'Mais recentes'], ['name', 'Nome (A–Z)'], ['price', 'Maior preço'], ['profit', 'Maior lucro'], ['margin', 'Maior margem']];

    html += '<div class="toolbar">' +
      '<div class="search-box">' + icon('search') +
      '<input class="input" id="productSearch" type="search" placeholder="Buscar por nome, SKU ou categoria" value="' + esc(App.state.productQuery) + '">' +
      '</div>' +
      '<select class="select select-sm" id="productStatus" aria-label="Filtrar por status">' +
      statusOptions.map(function (o) {
        return '<option value="' + o[0] + '"' + (App.state.productStatus === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
      }).join('') + '</select>' +
      '<select class="select select-sm" id="productSort" aria-label="Ordenar">' +
      sortOptions.map(function (o) {
        return '<option value="' + o[0] + '"' + (App.state.productSort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
      }).join('') + '</select>' +
      '<div class="spacer"></div>' +
      '<span class="small muted" id="productsCount">' + list.length + ' de ' + data.products.length + ' produtos</span>' +
      '</div>' +
      '<div class="card"><div id="productsTableWrap">' + tableHTML(list) + '</div></div>';

    return html;
  }

  function refreshProducts() {
    const wrap = document.getElementById('productsTableWrap');
    if (!wrap) return;
    const list = filteredProducts();
    wrap.innerHTML = tableHTML(list);
    const count = document.getElementById('productsCount');
    if (count) count.textContent = list.length + ' de ' + Store.all().products.length + ' produtos';
  }

  function bindProdutos() {
    const search = document.getElementById('productSearch');
    const status = document.getElementById('productStatus');
    const sort = document.getElementById('productSort');

    if (search) {
      search.addEventListener('input', function () {
        App.state.productQuery = search.value;
        refreshProducts();
      });
    }
    if (status) {
      status.addEventListener('change', function () {
        App.state.productStatus = status.value;
        refreshProducts();
      });
    }
    if (sort) {
      sort.addEventListener('change', function () {
        App.state.productSort = sort.value;
        refreshProducts();
      });
    }
  }

  /* ---------------- Editor ---------------- */

  function newDraft() {
    const settings = Store.all().settings;
    return Seed.product({
      id: Store.uid('p'),
      sku: Store.nextSku(),
      filamentPricePerKg: settings.filamentPricePerKg,
      hourlyRate: settings.hourlyRate,
      printerWatts: settings.printerWatts,
      energyPriceKwh: settings.energyPriceKwh,
      failureRate: settings.failureRate,
      packaging: settings.packaging,
      marketplaceFee: settings.marketplaceFee,
      margin: settings.margin
    });
  }

  function fieldNum(label, name, value, suffix, step, hint) {
    return '<label class="field"><span>' + esc(label) +
      (hint ? ' <span class="hint">' + esc(hint) + '</span>' : '') + '</span>' +
      '<div class="input-suffix"><input class="input" type="number" min="0" step="' + (step || 'any') + '" name="' + name + '" value="' + esc(value) + '">' +
      '<span class="suffix">' + esc(suffix || '') + '</span></div></label>';
  }

  function fieldText(label, name, value, placeholder, hint) {
    return '<label class="field"><span>' + esc(label) +
      (hint ? ' <span class="hint">' + esc(hint) + '</span>' : '') + '</span>' +
      '<input class="input" type="text" name="' + name + '" value="' + esc(value) + '" placeholder="' + esc(placeholder || '') + '"></label>';
  }

  function photoPlaceholder() {
    return '<span class="ph-inner">' + icon('camera') + 'Foto</span>';
  }

  function editorHTML(draft, isNew) {
    const marketplaces = Seed.MARKETPLACES.map(function (m) {
      return '<option value="' + esc(m.name) + '"' + (draft.marketplace === m.name ? ' selected' : '') + '>' + esc(m.name) + '</option>';
    }).join('');

    return '<div class="modal" role="dialog" aria-modal="true" aria-label="' + (isNew ? 'Novo produto' : 'Editar produto') + '">' +
      '<div class="modal-head"><div>' +
      '<h2>' + (isNew ? 'Novo produto' : 'Editar produto') + '</h2>' +
      '<div class="modal-sub">' + (isNew ? 'Preencha os custos e veja o preço sugerido em tempo real.' : esc(draft.name || draft.sku || 'Ajuste os custos e a margem.')) + '</div>' +
      '</div><button type="button" class="icon-btn" data-action="close-modal" aria-label="Fechar">' + icon('x') + '</button></div>' +
      '<div class="modal-body"><form id="productForm" autocomplete="off">' +
      '<div class="editor-grid">' +
      '<div class="editor-form">' +

      '<div class="photo-row">' +
      '<button type="button" class="photo-drop" id="photoDrop" aria-label="Adicionar foto">' +
      (draft.photo ? '<img src="' + esc(draft.photo) + '" alt="">' : photoPlaceholder()) +
      '</button>' +
      '<div class="photo-info">' +
      fieldText('Nome do produto', 'name', draft.name, 'Ex.: Chaveiro coração') +
      '<div class="field-row">' +
      fieldText('SKU', 'sku', draft.sku, '3D0101') +
      '<label class="field"><span>Categoria</span><input class="input" name="category" list="catList" value="' + esc(draft.category) + '" placeholder="Escolha ou digite"></label>' +
      '</div>' +
      '<div class="note">JPG ou PNG · otimizada automaticamente · <button type="button" class="link" id="removePhoto"' + (draft.photo ? '' : ' hidden') + '>Remover foto</button></div>' +
      '</div></div>' +
      '<datalist id="catList">' + Seed.CATEGORIES.map(function (c) { return '<option value="' + esc(c) + '"></option>'; }).join('') + '</datalist>' +
      '<input type="file" id="photoFile" accept="image/*" hidden>' +

      '<label class="field" style="margin-bottom:22px"><span>Descrição <span class="hint">opcional</span></span>' +
      '<textarea class="textarea" name="description" rows="2" placeholder="Detalhes, cores, medidas...">' + esc(draft.description) + '</textarea></label>' +

      '<fieldset class="fieldset"><div class="legend">' + icon('box') + 'Material</div>' +
      '<div class="field-row">' +
      fieldNum('Valor do filamento', 'filamentPricePerKg', draft.filamentPricePerKg, 'R$/kg', '0.01') +
      fieldNum('Gramas usadas', 'grams', draft.grams, 'g', '0.01') +
      '</div></fieldset>' +

      '<fieldset class="fieldset"><div class="legend">' + icon('settings') + 'Máquina e energia</div>' +
      '<div class="field-row">' +
      fieldNum('Horas de impressão', 'hours', draft.hours, 'h', '0.01') +
      fieldNum('Valor da hora', 'hourlyRate', draft.hourlyRate, 'R$/h', '0.01') +
      '</div>' +
      '<div class="field-row mt-8">' +
      fieldNum('Potência da impressora', 'printerWatts', draft.printerWatts, 'W', '1') +
      fieldNum('Energia', 'energyPriceKwh', draft.energyPriceKwh, 'R$/kWh', '0.01') +
      '</div></fieldset>' +

      '<fieldset class="fieldset"><div class="legend">' + icon('plus') + 'Custos extras</div>' +
      '<div class="field-row-3">' +
      fieldNum('Embalagem', 'packaging', draft.packaging, 'R$', '0.01') +
      fieldNum('Outros custos', 'extras', draft.extras, 'R$', '0.01') +
      fieldNum('Taxa de falha', 'failureRate', draft.failureRate, '%', '0.1') +
      '</div></fieldset>' +

      '<fieldset class="fieldset"><div class="legend">' + icon('tag') + 'Venda</div>' +
      '<div class="field-row">' +
      '<label class="field"><span>Marketplace</span><select class="select" name="marketplace">' + marketplaces + '</select></label>' +
      fieldNum('Taxa do marketplace', 'marketplaceFee', draft.marketplaceFee, '%', '0.1') +
      '</div>' +
      '<div class="field-row mt-8">' +
      fieldNum('Margem de lucro', 'margin', draft.margin, '%', '0.1') +
      fieldNum('Preço manual', 'priceOverride', draft.priceOverride, 'R$', '0.01', '0 = automático') +
      '</div>' +
      '<div class="field-row mt-8">' +
      '<label class="field"><span>Status</span><select class="select" name="status">' +
      '<option value="active"' + (draft.status === 'active' ? ' selected' : '') + '>Ativo (aparece na tabela de preços)</option>' +
      '<option value="paused"' + (draft.status === 'paused' ? ' selected' : '') + '>Pausado</option>' +
      '</select></label>' +
      '<div></div>' +
      '</div></fieldset>' +

      '</div>' +
      '<aside class="preview" id="previewBox"></aside>' +
      '</div></form></div>' +
      '<div class="modal-foot">' +
      (!isNew ? '<button type="button" class="btn btn-danger left" data-action="delete-product" data-id="' + esc(draft.id) + '">' + icon('trash') + ' Excluir</button>' : '') +
      '<button type="button" class="btn btn-secondary" data-action="close-modal">Cancelar</button>' +
      '<button type="button" class="btn btn-primary" id="saveProduct">' + icon('check') + (isNew ? ' Salvar produto' : ' Salvar alterações') + '</button>' +
      '</div></div>';
  }

  function previewHTML(p) {
    const q = Calc.quote(p);
    const b = q.breakdown;

    let rows = [
      ['Filamento', money(b.filament)],
      ['Energia elétrica', money(b.energy)],
      ['Hora máquina', money(b.machine)],
      ['Falhas (' + pct(Calc.num(p.failureRate)) + ')', money(b.failure)]
    ];
    if (b.packaging > 0) rows.push(['Embalagem', money(b.packaging)]);
    if (b.extras > 0) rows.push(['Outros custos', money(b.extras)]);

    return '<div class="preview-label">Custo por peça</div>' +
      '<div class="breakdown">' + rows.map(function (r) {
        return '<div class="breakdown-row"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>';
      }).join('') + '</div>' +
      '<div class="breakdown-total"><span>Custo total</span><b>' + money(q.cost) + '</b></div>' +

      '<div class="preview-label" style="margin-top:20px">Preço de venda</div>' +
      '<div class="price-big">' + money(q.price) + '</div>' +
      '<div class="price-cap">' + (q.isOverride ? 'preço manual' : 'sugerido · margem ' + pct(q.margin) + ' · taxa ' + pct(q.fee)) + '</div>' +
      (q.isOverride ? '<div class="small muted mt-8">Sugerido pela margem: <b>' + money(q.suggested) + '</b></div>' : '') +

      '<div class="preview-split">' +
      '<div class="breakdown-row"><span>Taxa do marketplace</span><b class="red">− ' + money(q.feeValue) + '</b></div>' +
      '<div class="breakdown-row"><span>Lucro líquido</span><b class="profit">' + money(q.profit) + '</b></div>' +
      '<div class="breakdown-row"><span>Margem real</span><b>' + pct(q.profitMargin) + '</b></div>' +
      '</div>' +
      '<div class="preview-note">Preço = custo × (1 + margem) ÷ (1 − taxa). A taxa é descontada do preço de venda, não do custo.</div>';
  }

  function readForm(form, base) {
    const val = function (name) { return form.elements[name] ? form.elements[name].value : ''; };
    return Object.assign({}, base, {
      name: val('name').trim(),
      sku: val('sku').trim(),
      category: val('category').trim(),
      description: val('description'),
      status: val('status') === 'paused' ? 'paused' : 'active',
      marketplace: val('marketplace'),
      filamentPricePerKg: Calc.num(val('filamentPricePerKg')),
      grams: Calc.num(val('grams')),
      hours: Calc.num(val('hours')),
      hourlyRate: Calc.num(val('hourlyRate')),
      printerWatts: Calc.num(val('printerWatts')),
      energyPriceKwh: Calc.num(val('energyPriceKwh')),
      packaging: Calc.num(val('packaging')),
      extras: Calc.num(val('extras')),
      failureRate: Calc.num(val('failureRate')),
      marketplaceFee: Calc.num(val('marketplaceFee')),
      margin: Calc.num(val('margin')),
      priceOverride: Calc.num(val('priceOverride'))
    });
  }

  function compressPhoto(file, done) {
    if (!file || file.type.indexOf('image') !== 0) {
      done(null);
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      const img = new Image();
      img.onload = function () {
        const max = 720;
        let width = img.width;
        let height = img.height;
        const scale = Math.min(1, max / Math.max(width, height));
        width = Math.round(width * scale);
        height = Math.round(height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFDF8';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        let quality = 0.75;
        let data = canvas.toDataURL('image/jpeg', quality);
        while (data.length > 150000 && quality > 0.4) {
          quality -= 0.1;
          data = canvas.toDataURL('image/jpeg', quality);
        }
        done(data);
      };
      img.onerror = function () { done(null); };
      img.src = reader.result;
    };
    reader.onerror = function () { done(null); };
    reader.readAsDataURL(file);
  }

  function saveProduct(draft, form, isNew) {
    const product = readForm(form, draft);
    if (!product.name && !product.sku) {
      App.toast('Dê um nome ou um SKU ao produto.', 'error');
      if (form.elements.name) form.elements.name.focus();
      return;
    }
    if (!product.name) product.name = product.sku;
    if (!product.sku) product.sku = Store.nextSku();

    if (!Store.upsertProduct(product)) {
      App.toast('Não foi possível salvar. Faça um backup e remova fotos pesadas.', 'error');
      return;
    }
    App.closeModal();
    App.toast(isNew ? 'Produto cadastrado com sucesso.' : 'Produto atualizado.');
    App.render();
  }

  function bindEditor(draft, isNew) {
    const form = document.getElementById('productForm');
    if (!form) return;

    function update() {
      draft = readForm(form, draft);
      const box = document.getElementById('previewBox');
      if (box) box.innerHTML = previewHTML(draft);
    }

    form.addEventListener('input', update);
    form.addEventListener('change', function (e) {
      if (e.target.name === 'marketplace') {
        const preset = Seed.MARKETPLACES.filter(function (m) { return m.name === e.target.value; })[0];
        if (preset && preset.fee !== null && preset.fee !== undefined) {
          form.elements.marketplaceFee.value = preset.fee;
        }
      }
      update();
    });

    const file = document.getElementById('photoFile');
    const drop = document.getElementById('photoDrop');

    function setPhoto(data) {
      draft.photo = data;
      const el = document.getElementById('photoDrop');
      if (el) el.innerHTML = '<img src="' + esc(data) + '" alt="">';
      const remove = document.getElementById('removePhoto');
      if (remove) remove.hidden = false;
      update();
    }

    function handleFile(f) {
      compressPhoto(f, function (data) {
        if (!data) {
          App.toast('Não foi possível ler essa imagem.', 'error');
          return;
        }
        setPhoto(data);
      });
    }

    if (drop) {
      drop.addEventListener('click', function () { file.click(); });
      drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.style.borderColor = '#B08A6C'; });
      drop.addEventListener('dragleave', function () { drop.style.borderColor = ''; });
      drop.addEventListener('drop', function (e) {
        e.preventDefault();
        drop.style.borderColor = '';
        if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]);
      });
    }
    if (file) {
      file.addEventListener('change', function () {
        if (file.files && file.files[0]) handleFile(file.files[0]);
      });
    }

    const remove = document.getElementById('removePhoto');
    if (remove) {
      remove.addEventListener('click', function () {
        draft.photo = '';
        if (drop) drop.innerHTML = photoPlaceholder();
        remove.hidden = true;
        update();
      });
    }

    const save = document.getElementById('saveProduct');
    if (save) save.addEventListener('click', function () { saveProduct(draft, form, isNew); });

    form.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
        if (save) save.click();
      }
    });

    const preview = document.getElementById('previewBox');
    if (preview) preview.innerHTML = previewHTML(draft);

    if (form.elements.name && isNew) form.elements.name.focus();
  }

  function openProductEditor(id) {
    const existing = id ? Store.findProduct(id) : null;
    const draft = existing ? JSON.parse(JSON.stringify(existing)) : newDraft();
    App.openModal(editorHTML(draft, !existing));
    App.hydrateIcons(App.activeOverlay());
    bindEditor(draft, !existing);
  }

  /* ---------------- Ações ---------------- */

  function duplicateProduct(id) {
    const source = Store.findProduct(id);
    if (!source) return;
    const copy = JSON.parse(JSON.stringify(source));
    copy.id = Store.uid('p');
    copy.sku = Store.nextSku();
    copy.name = (source.name || source.sku || 'Produto') + ' (cópia)';
    copy.createdAt = new Date().toISOString();
    copy.updatedAt = copy.createdAt;
    if (!Store.upsertProduct(copy)) {
      App.toast('Não foi possível duplicar. Verifique o espaço de armazenamento.', 'error');
      return;
    }
    App.toast('Produto duplicado.');
    App.render();
  }

  async function deleteProductFlow(id) {
    const product = Store.findProduct(id);
    if (!product) return;
    const editorOpen = !!document.getElementById('productForm');
    const confirmed = await App.confirmDialog({
      title: 'Excluir produto?',
      message: '"' + (product.name || product.sku) + '" sai do catálogo. As vendas já registradas continuam no histórico.',
      confirmLabel: 'Excluir produto',
      danger: true
    });
    if (!confirmed) {
      if (editorOpen) openProductEditor(id);
      return;
    }
    Store.removeProduct(id);
    App.toast('Produto excluído.');
    App.render();
  }

  function printPrices() {
    const products = Store.all().products.filter(function (p) { return p.status === 'active'; });
    if (!products.length) {
      App.toast('Nenhum produto ativo para imprimir.', 'error');
      return;
    }
    const rows = products.map(function (p) {
      const q = Calc.quote(p);
      return '<tr><td>' + esc(p.sku || '—') + '</td><td><b>' + esc(p.name || 'Sem nome') + '</b></td><td>' + esc(p.category || '—') + '</td>' +
        '<td class="r">' + money(q.cost) + '</td><td class="r"><b>' + money(q.price) + '</b></td></tr>';
    }).join('');

    const win = window.open('', '_blank');
    if (!win) {
      App.toast('Permita pop-ups neste navegador para imprimir.', 'error');
      return;
    }
    const storeName = (App.storeName ? App.storeName() : 'NOME DA SUA LOJA');
    const html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Tabela de preços · ' + esc(storeName) + '</title>' +
      '<style>' +
      'body{font-family:"Segoe UI",Arial,sans-serif;color:#141210;margin:36px;font-size:13px}' +
      'header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #141210;padding-bottom:12px;margin-bottom:22px}' +
      'h1{font-family:Georgia,serif;font-size:26px;margin:0;font-weight:600}' +
      '.brand{font-weight:800;letter-spacing:.14em;font-size:13px;text-transform:uppercase}' +
      '.meta{font-size:11px;color:#6F655A;margin-top:4px}' +
      'table{width:100%;border-collapse:collapse}' +
      'th{text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:.08em;border-bottom:1px solid #141210;padding:8px 10px}' +
      'td{padding:9px 10px;border-bottom:1px solid #E2D6C6}' +
      '.r{text-align:right;white-space:nowrap}' +
      'footer{margin-top:22px;font-size:10px;color:#6F655A;display:flex;justify-content:space-between}' +
      '@media print{body{margin:14mm}}' +
      '</style></head><body>' +
      '<header><div><div class="brand">' + esc(storeName) + '</div><h1>Tabela de preços</h1>' +
      '<div class="meta">Preços sugeridos com a margem e a taxa de cada produto · ' + App.dateBR(App.todayISO()) + '</div></div>' +
      '<div class="meta">' + products.length + (products.length === 1 ? ' produto ativo' : ' produtos ativos') + '</div></header>' +
      '<table><thead><tr><th>SKU</th><th>Produto</th><th>Categoria</th><th class="r">Custo</th><th class="r">Preço</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<footer><span>Valores de venda sugeridos. Taxas de marketplace já consideradas no preço.</span><span>' + esc(storeName) + '</span></footer>' +
      '<scr' + 'ipt>window.onload=function(){setTimeout(function(){window.print()},350)}</scr' + 'ipt>' +
      '</body></html>';
    win.document.open();
    win.document.write(html);
    win.document.close();
  }

  App.viewProdutos = viewProdutos;
  App.bindProdutos = bindProdutos;
  App.openProductEditor = openProductEditor;

  App.addActions({
    'new-product': function () { openProductEditor(null); },
    'edit-product': function (el) { openProductEditor(el.getAttribute('data-id')); },
    'duplicate-product': function (el) { duplicateProduct(el.getAttribute('data-id')); },
    'delete-product': function (el) { deleteProductFlow(el.getAttribute('data-id')); },
    'clear-filters': function () {
      App.state.productQuery = '';
      App.state.productStatus = 'all';
      App.state.productSort = 'recent';
      App.render();
    },
    'print-prices': printPrices,
    'close-modal': function () { App.closeModal(); }
  });
})();

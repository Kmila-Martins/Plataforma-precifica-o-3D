# Plataforma de Precificação 3D

Aplicação web para pequenos negócios de impressão 3D calcularem o **custo real** de cada peça, formarem o **preço de venda** com margem e acompanharem **faturamento e lucro** em um painel simples.

> Projeto de portfólio com dados fictícios. Nenhum dado real de cliente, empresa ou planilha comercial está incluído.

![Visão geral da plataforma](screenshots/painel.png)

## Demonstração

Depois de publicar no GitHub Pages, o endereço ficará assim:

```
https://seu-usuario.github.io/precificacao-3d/
```

## Sobre o projeto

Quem vende impressão 3D costuma precificar no "chute" ou em planilhas difíceis de manter. Esta plataforma organiza o processo em um só lugar:

- cadastro dos produtos e SKUs;
- cálculo do custo por peça (filamento, energia, máquina, falhas, embalagem e extras);
- formação de preço com margem e taxa de marketplace;
- registro das vendas com o custo do momento da venda;
- painel com faturamento, lucro, margem, ticket médio e evolução mensal.

Tudo funciona **offline, no navegador**, sem backend, banco de dados ou instalação.

## Funcionalidades

| Tela | Recursos |
|---|---|
| **Visão geral** | KPIs de faturamento, lucro, custos, ticket médio e margem; gráfico dos últimos 6 meses; ranking de produtos; últimas vendas. |
| **Produtos** | Catálogo com busca, filtro por status e ordenação; foto com compressão automática; cálculo ao vivo; preço manual; duplicar, excluir e imprimir tabela de preços. |
| **Vendas** | Registro com preço e taxa preenchidos automaticamente; resumo de lucro em tempo real; histórico por período; custo congelado no momento da venda. |
| **Configurações** | Padrões de cálculo; presets de marketplace; backup e restauração em JSON; exportação de produtos e vendas em CSV; reimportação dos dados de exemplo. |

### Detalhes que valem citar

- **Custo congelado:** cada venda guarda o custo do produto naquele momento. Alterar o produto depois não reescreve o histórico.
- **Preço com taxa embutida:** a taxa do marketplace é descontada do preço final, preservando a margem.
- **Fotos leves:** as imagens são redimensionadas e comprimidas no próprio navegador para caber no `localStorage`.
- **Backup portátil:** um arquivo JSON leva produtos, fotos, vendas e configurações para outro computador.
- **Interface responsiva:** layout adaptado para desktop, tablet e celular.

## Como o preço é calculado

**Custo por peça**

```
filamento + energia + hora máquina + falhas + embalagem + outros custos
```

- Filamento = R$/kg × gramas ÷ 1000
- Energia = potência (W) ÷ 1000 × horas × R$/kWh
- Hora máquina = horas × valor da hora
- Falhas = percentual sobre o custo de produção
- Embalagem e extras entram diretamente no custo

**Preço de venda**

```
preço = custo × (1 + margem%) ÷ (1 − taxa%)
```

A taxa é descontada do preço final. O lucro líquido já considera custo + taxa:

```
lucro = preço − custo − (preço × taxa%)
```

### Exemplo com um produto de demonstração

Produto **Vaso Ondas**: 180 g, 6,5 h, filamento a R$ 110/kg, máquina a R$ 6/h, energia a R$ 0,92/kWh, falhas de 4%, embalagem de R$ 3,50, margem de 35% e taxa de 14%.

| Item | Valor |
|---|---:|
| Filamento | R$ 19,80 |
| Energia | R$ 0,90 |
| Hora máquina | R$ 39,00 |
| Falhas (4%) | R$ 2,39 |
| Embalagem | R$ 3,50 |
| **Custo total** | **R$ 65,58** |
| **Preço sugerido** | **R$ 102,95** |
| Taxa do marketplace | R$ 14,41 |
| **Lucro líquido** | **R$ 22,96** (22,3% do preço) |

> Margem sobre o custo não é a mesma coisa que margem sobre o preço final. A plataforma mostra as duas leituras para evitar confusão.

## Capturas de tela

| Produtos | Vendas |
|---|---|
| ![Catálogo de produtos](screenshots/produtos.png) | ![Histórico de vendas](screenshots/vendas.png) |

| Configurações |
|---|
| ![Configurações e backup](screenshots/configuracoes.png) |

## Como rodar localmente

Não há build nem dependências.

**Opção 1 — abrir direto**

Dê um duplo clique em `index.html` (ou em `Abrir Plataforma.bat`) e use Chrome, Edge ou Firefox.

**Opção 2 — servidor local**

```bash
# na raiz do projeto
python -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Publicar no GitHub Pages

1. Crie um repositório público (sugestão de nome: `precificacao-3d`).
2. Envie os arquivos **na raiz** do repositório — o `index.html` precisa ficar na primeira camada.
3. No GitHub, abra **Settings → Pages**.
4. Em **Build and deployment**, escolha **Deploy from a branch**.
5. Selecione a branch `main` e a pasta `/ (root)`.
6. Aguarde alguns minutos e acesse o endereço exibido.

Exemplo de comandos:

```bash
cd precificacao-3d
git init
git add .
git commit -m "feat: plataforma de precificação 3D"
git branch -M main
git remote add origin https://github.com/seu-usuario/precificacao-3d.git
git push -u origin main
```

> Evite manter o repositório dentro de pastas sincronizadas pelo OneDrive: a sincronização pode corromper a pasta `.git`. Prefira algo como `C:\dev\precificacao-3d`.

## Dados e privacidade

Os dados ficam no **armazenamento local do navegador** (`localStorage`, chave `loja3d.v1`).

- Não há login, servidor ou envio de informações para a nuvem.
- Cada navegador tem seus próprios dados.
- Limpar os dados de navegação apaga o conteúdo.
- O backup JSON é a forma de guardar ou transferir os dados.

Na primeira abertura, a plataforma carrega **produtos e vendas fictícios** para demonstrar o funcionamento. Em **Configurações**, é possível:

- baixar um backup completo;
- restaurar um backup;
- exportar produtos e vendas em CSV;
- reimportar os dados de exemplo;
- apagar todos os dados.

## Estrutura do projeto

```
.
├── index.html
├── Abrir Plataforma.bat
├── css/
│   └── app.css
├── js/
│   ├── seed.js       dados fictícios de demonstração
│   ├── calc.js       motor de custo e formação de preço
│   ├── store.js      persistência em localStorage
│   ├── ui.js         componentes, modais e formatação
│   ├── products.js   catálogo, editor e tabela de preços
│   ├── sales.js      registro e histórico de vendas
│   ├── config.js     configurações, backup e CSV
│   └── app.js        rotas e visão geral
├── assets/
│   ├── logo.svg
│   └── icone.svg
├── screenshots/
└── README.md
```

## Stack e decisões técnicas

- **HTML5 + CSS3 + JavaScript puro** — sem frameworks, sem bundler, sem dependências.
- **SPA com rotas por hash** (`#/painel`, `#/produtos`, …), compatível com hospedagem estática e com abertura via `file://`.
- **`localStorage`** como camada de persistência, com migração de dados e controle de espaço.
- **SVG gerado manualmente** para o gráfico mensal.
- **Canvas** para compressão das fotos antes de salvar.
- **`Intl.NumberFormat`** para valores em real e datas em pt-BR.

## Limitações

- Uso local e individual: não sincroniza entre dispositivos.
- Sem autenticação ou multiusuário.
- Limite aproximado de 5 MB do `localStorage` (as fotos são comprimidas para reduzir o consumo).
- Valores em BRL e interface em português.

## Próximos passos possíveis

- Backend com login e banco de dados para acesso em qualquer lugar.
- Controle de estoque de filamento.
- Ordens de serviço e status de produção.
- Relatórios fiscais e integração com marketplaces.
- Testes automatizados e PWA para instalação no celular.

## Personalização

O nome **HOMELAB 3D** é um placeholder. Para usar outra marca:

1. Troque o título e os textos em `index.html`.
2. Substitua `assets/logo.svg` e `assets/icone.svg`.
3. Ajuste as cores no topo de `css/app.css`.
4. Atualize este README.

## Licença

Distribuído sob a licença **MIT**. Consulte [LICENSE](LICENSE).

## Autor

**Kamila Martins**

- GitHub: https://github.com/Kmila-Martins

- LinkedIn: https://www.linkedin.com/in/kamila-martins-67b042246/

---

Projeto de estudo e portfólio. Marcas e produtos citados são fictícios.

const BUDGET_CATEGORIES = [
  {
    code: 'A',
    title: 'Coordenação e gestão',
    action: 'Gestão e acompanhamento',
    items: ['Coordenação geral', 'Produção executiva', 'Gestão de projeto', 'Gestão administrativa', 'Contabilidade', 'Apoio jurídico', 'Documentação']
  },
  {
    code: 'B',
    title: 'Desenvolvimento e pré-produção',
    action: 'Desenvolvimento e preparação',
    items: ['Roteiro', 'Direção', 'Storyboard', 'Concept', 'Casting', 'Produção', 'Pesquisa', 'Direção de arte', 'Planejamento técnico']
  },
  {
    code: 'C',
    title: 'Produção',
    action: 'Produção física e captação',
    items: ['Equipe de câmera', 'Fotografia', 'Iluminação', 'Som direto', 'Performers / atores', 'Espaços e locações', 'Locação de equipamentos', 'Transporte', 'Alimentação', 'Hospedagem', 'Fabricação', 'Materiais', 'Figurino', 'Cenografia']
  },
  {
    code: 'D',
    title: 'Produção digital',
    action: 'Produção e integração digital',
    items: ['Modelagem 3D', 'Animação', 'Scanning / fotogrametria', 'VFX', 'Motion tracking', 'Rotoscopia', 'Composição digital', 'Simulações', 'Renderização']
  },
  {
    code: 'E',
    title: 'Pós-produção',
    action: 'Pós-produção e finalização',
    items: ['Montagem', 'Edição', 'Correção de cor', 'Sound design', 'Composição musical', 'Mixagem', 'Masterização', 'Legendagem', 'Acessibilidade']
  },
  {
    code: 'F',
    title: 'Kit Festival',
    action: 'Preparação do produto para circulação',
    items: ['Masters', 'DCP, se necessário', 'Legendas PT / EN', 'Stills oficiais', 'Cartaz / key art', 'Teaser', 'Trailer', 'Ficha técnica', 'Biografias', 'EPK', 'Armazenamento', 'Inscrições', 'Preparação documental']
  },
  {
    code: 'G',
    title: 'Certificação e portfólios',
    action: 'Desenvolvimento profissional e comprovação',
    items: ['Emissão de certificados', 'Design dos certificados', 'Gestão dos créditos', 'Preparação de kits individuais', 'Organização dos materiais', 'Disponibilização dos materiais']
  },
  {
    code: 'H',
    title: 'Acervo — constituição',
    action: 'Tratamento inicial do acervo',
    items: ['Catalogação', 'Organização', 'Ingestão', 'Metadados', 'Armazenamento inicial', 'Backups iniciais', 'Documentação de direitos']
  },
  {
    code: 'I',
    title: 'Acervo — manutenção 24 meses',
    action: 'Preservação e gestão continuada',
    items: ['Armazenamento', 'Cloud / servidor', 'Discos', 'Redundância', 'Manutenção', 'Migração de formatos', 'Gestão do acervo', 'Horas técnicas']
  },
  {
    code: 'J',
    title: 'Distribuição e circulação',
    action: 'Circulação e internacionalização',
    items: ['Inscrições em festivais', 'Festivais e mostras', 'Comunicação', 'Relações internacionais', 'Viagens', 'Transporte de materiais', 'Materiais promocionais']
  }
];

const FUNDING_ROWS = [
  ['Mecenato', 'Em dinheiro'],
  ['Mecenato', 'Em espécie'],
  ['Parceria', 'Cessão de equipamento'],
  ['Parceria', 'Cessão de espaço'],
  ['Parceria', 'Recursos humanos cedidos'],
  ['Parceria', 'Serviços'],
  ['Projeto', 'Recursos próprios'],
  ['Projeto', 'Parceiros'],
  ['Projeto', 'Outros financiamentos']
];

const BRAZIL_FUNDING_ROWS = [
  ['Apoio financeiro', 'Recursos monetários'],
  ['Apoio', 'Em espécie'],
  ['Parceria', 'Cessão de equipamento'],
  ['Parceria', 'Cessão de espaço'],
  ['Parceria', 'Recursos humanos cedidos'],
  ['Parceria', 'Serviços'],
  ['Projeto', 'Recursos próprios'],
  ['Projeto', 'Parceiros'],
  ['Projeto', 'Outros financiamentos']
];

const STATUS_CLASS = {
  'Confirmado': 'status-confirmado',
  'Estimativa': 'status-estimativa',
  'A confirmar': 'status-a-confirmar',
  'Apoio em espécie': 'status-apoio-em-especie',
  'Financiado': 'status-financiado',
  'A captar': 'status-a-captar'
};

function createCell(text, className = '') {
  const cell = document.createElement('td');
  cell.textContent = text;
  if (className) cell.className = className;
  return cell;
}

function createStatusBadge(status) {
  const badge = document.createElement('span');
  badge.className = `status-badge ${STATUS_CLASS[status] || 'status-a-confirmar'}`;
  badge.textContent = status;
  return badge;
}

function getRowData(country, category, item, index) {
  const isPortugalCoordination = country === 'portugal' && category.code === 'A' && index === 0;
  const archiveCategory = category.code === 'H' || category.code === 'I';
  const nucleus = archiveCategory
    ? 'FabLab Acousmonium / a validar'
    : country === 'brasil'
      ? 'Cidade / território a definir'
      : 'Território a definir';

  if (isPortugalCoordination) {
    return {
      quantity: '1',
      unit: 'Serviço global / 6 meses',
      unitValue: '€ 8.000',
      total: '€ 8.000',
      nucleus: 'Projeto internacional',
      source: 'Referência inicial do projeto',
      status: 'Estimativa',
      notes: 'Valor global de coordenação durante seis meses; não corresponde automaticamente a remuneração mensal.'
    };
  }

  return {
    quantity: '—',
    unit: 'A definir',
    unitValue: 'A confirmar',
    total: '—',
    nucleus,
    source: '—',
    status: 'A confirmar',
    notes: 'Valor de mercado em processo de validação.'
  };
}

function renderBudgetTable() {
  const body = document.querySelector('#budget-table-body');
  if (!body) return;

  const country = document.body.dataset.budgetCountry;
  const columnCount = 11;

  BUDGET_CATEGORIES.forEach((category) => {
    const categoryRow = document.createElement('tr');
    categoryRow.className = 'category-row';
    const heading = document.createElement('th');
    heading.colSpan = columnCount;
    heading.scope = 'rowgroup';
    heading.textContent = `${category.code}. ${category.title}`;
    categoryRow.appendChild(heading);
    body.appendChild(categoryRow);

    category.items.forEach((item, index) => {
      const values = getRowData(country, category, item, index);
      const row = document.createElement('tr');
      row.dataset.category = category.code;
      row.dataset.status = values.status;

      row.append(
        createCell(`${category.code}.${String(index + 1).padStart(2, '0')}`, 'code-cell'),
        createCell(item, 'rubric-cell'),
        createCell(`${category.action}: ${item.toLocaleLowerCase('pt-BR')}.`),
        createCell(values.quantity),
        createCell(values.unit),
        createCell(values.unitValue, 'value-cell'),
        createCell(values.total, 'value-cell'),
        createCell(values.nucleus),
        createCell(values.source),
        createCell('', 'status-cell'),
        createCell(values.notes)
      );

      row.querySelector('.status-cell').appendChild(createStatusBadge(values.status));
      body.appendChild(row);
    });
  });
}

function renderFundingTable() {
  const body = document.querySelector('#funding-table-body');
  if (!body) return;

  const rows = document.body.dataset.budgetCountry === 'brasil' ? BRAZIL_FUNDING_ROWS : FUNDING_ROWS;
  rows.forEach(([source, modality]) => {
    const row = document.createElement('tr');
    row.append(
      createCell(source, 'rubric-cell'),
      createCell(modality),
      createCell('A confirmar', 'value-cell'),
      createCell('', 'status-cell'),
      createCell('Nenhum recurso declarado como confirmado nesta versão.')
    );
    row.querySelector('.status-cell').appendChild(createStatusBadge('A confirmar'));
    body.appendChild(row);
  });
}

function renderMemoryCards() {
  const container = document.querySelector('#memory-grid');
  if (!container) return;

  const fields = ['Fonte do preço', 'Profissional consultado', 'Orçamento recebido', 'Referência de mercado', 'Data da consulta', 'Observações'];

  BUDGET_CATEGORIES.forEach((category) => {
    const details = document.createElement('details');
    details.className = 'memory-item';

    const summary = document.createElement('summary');
    const code = document.createElement('span');
    code.textContent = category.code;
    const title = document.createElement('strong');
    title.textContent = category.title;
    summary.append(code, title);

    const fieldGrid = document.createElement('div');
    fieldGrid.className = 'memory-fields';
    fields.forEach((field) => {
      const item = document.createElement('div');
      const label = document.createElement('span');
      label.textContent = field;
      const value = document.createElement('p');
      value.textContent = 'A registrar';
      item.append(label, value);
      fieldGrid.appendChild(item);
    });

    details.append(summary, fieldGrid);
    container.appendChild(details);
  });
}

function initializeBudgetDocument() {
  if (!document.body.dataset.budgetCountry) return;
  renderBudgetTable();
  renderFundingTable();
  renderMemoryCards();
}

initializeBudgetDocument();

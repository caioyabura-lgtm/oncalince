/*
 * SEGURANÇA
 * Esta primeira versão NÃO possui autenticação segura.
 * Não inserir informações pessoais sensíveis, contratos,
 * documentos jurídicos ou dados privados nesta página.
 *
 * PROVISÓRIO:
 * substituir futuramente por autenticação + banco de dados.
 */

const STORAGE_KEY = 'laboratorio-painel-producao-v1';

const PRODUCTIONS = [
  {
    id: 'geral',
    code: 'GERAL',
    title: 'Laboratório',
    format: 'Tarefas compartilhadas do ciclo',
    status: 'ciclo ativo'
  },
  {
    id: 'p01',
    code: 'P01',
    title: 'Microcurta de ficção',
    format: 'Até 1 minuto',
    status: 'desenvolvimento'
  },
  {
    id: 'p02',
    code: 'P02',
    title: 'Produção 02',
    format: 'Formato a definir',
    status: 'a definir'
  },
  {
    id: 'p03',
    code: 'P03',
    title: 'Produção 03',
    format: 'Formato a definir',
    status: 'a definir'
  }
];

const AREA_DEFINITIONS = [
  { id: 'institucional', code: '01', label: 'Preparação institucional', description: 'Acordos, estrutura e condições do ciclo.', open: true },
  { id: 'desenvolvimento', code: '02', label: 'Desenvolvimento', description: 'Pesquisa artística, roteiro e desenho de produção.', open: true },
  { id: 'casting', code: '03', label: 'Casting', description: 'Seleção, documentação e preparação do elenco.', open: true, featured: true },
  { id: 'producao', code: '04', label: 'Produção', description: 'Planejamento e realização das filmagens.', open: false },
  { id: 'pos-producao', code: '05', label: 'Pós-produção', description: 'Montagem, finalização e masters.', open: false },
  { id: 'distribuicao', code: '06', label: 'Pacote de distribuição', description: 'Materiais obrigatórios de cada uma das três obras.', open: false, featured: true },
  { id: 'circulacao', code: '07', label: 'Circulação', description: 'Festivais, inscrições, seleções e exibições.', open: false },
  { id: 'publicacao', code: '08', label: 'Disponibilização pública', description: 'Publicação após a janela prioritária de festivais.', open: false },
  { id: 'memoria', code: '09', label: 'Memória do Laboratório', description: 'Registro técnico, econômico e histórico do ciclo.', open: false }
];

const STATUS_OPTIONS = [
  { id: 'pendente', label: 'Pendente' },
  { id: 'andamento', label: 'Em andamento' },
  { id: 'aguardando', label: 'Aguardando' },
  { id: 'concluida', label: 'Concluída' }
];

const MONTHS = [
  { id: '2026-11', label: 'NOV', year: '2026' },
  { id: '2026-12', label: 'DEZ', year: '2026' },
  { id: '2027-01', label: 'JAN', year: '2027' },
  { id: '2027-02', label: 'FEV', year: '2027' },
  { id: '2027-03', label: 'MAR', year: '2027' },
  { id: '2027-04', label: 'ABR', year: '2027' }
];

const TASK_TITLES = {
  institucional: [
    'Finalizar Regulamento',
    'Definir Coordenação',
    'Validar procedimentos com consultoria jurídica',
    'Definir os três produtos audiovisuais',
    'Consolidar cronograma',
    'Organizar contatos dos territórios',
    'Estruturar banco de participantes',
    'Registrar competências disponíveis',
    'Estruturar registro de bens e serviços'
  ],
  desenvolvimento: [
    'Definir proposta artística',
    'Definir direção',
    'Desenvolver argumento',
    'Desenvolver roteiro',
    'Definir necessidades técnicas',
    'Definir locações',
    'Definir equipamentos',
    'Definir equipe',
    'Criar cronograma de produção',
    'Avaliar materiais de terceiros e direitos envolvidos'
  ],
  casting: [
    'Definir perfil dos personagens',
    'Definir perfil dos intérpretes',
    'Elaborar chamada de casting',
    'Definir procedimento de inscrições',
    'Organizar banco de atores e atrizes',
    'Realizar seleção inicial',
    'Realizar teste de câmera',
    'Registrar disponibilidade',
    'Definir elenco',
    'Consultar orientação jurídica',
    'Providenciar contratos e autorizações',
    'Registrar nome artístico e nome para créditos',
    'Produzir fotografias individuais do elenco'
  ],
  producao: [
    'Criar plano de filmagem',
    'Confirmar equipe',
    'Confirmar elenco',
    'Confirmar locações',
    'Conferir autorizações',
    'Realizar filmagem',
    'Realizar gravação de som',
    'Registrar making of',
    'Produzir stills',
    'Registrar equipamentos utilizados',
    'Registrar serviços utilizados',
    'Registrar bens e recursos mobilizados'
  ],
  'pos-producao': [
    'Realizar montagem',
    'Realizar correção e tratamento de imagem',
    'Realizar edição de som',
    'Realizar mixagem',
    'Definir música, quando aplicável',
    'Preparar créditos finais',
    'Realizar revisão',
    'Gerar master final',
    'Gerar cópia de distribuição',
    'Realizar legendagem',
    'Revisar legendas'
  ],
  distribuicao: [
    'Produzir capa ou cartaz oficial',
    'Preparar logline',
    'Preparar sinopse curta',
    'Preparar sinopse ampliada',
    'Padronizar ficha técnica',
    'Consolidar créditos oficiais',
    'Selecionar stills em alta qualidade',
    'Organizar fotografias individuais do elenco',
    'Organizar fotografias individuais da equipe técnica',
    'Preparar arquivo de legendas',
    'Preparar versão em português',
    'Preparar versão em inglês',
    'Redigir texto de divulgação',
    'Redigir biografia dos principais realizadores',
    'Redigir statement da direção',
    'Consolidar informações técnicas',
    'Identificar titulares dos direitos',
    'Definir contato oficial para distribuição',
    'Organizar documentos de autorização',
    'Organizar comprovantes de direitos'
  ],
  circulacao: [
    'Mapear festivais',
    'Verificar duração aceita',
    'Verificar categorias',
    'Verificar requisitos de estreia',
    'Verificar restrições de publicação online',
    'Registrar prazo de inscrição',
    'Preparar materiais',
    'Realizar inscrição',
    'Registrar festival',
    'Registrar status da inscrição',
    'Registrar seleção',
    'Registrar premiação',
    'Registrar exibição',
    'Registrar despesas de inscrição',
    'Acompanhar exigências técnicas',
    'Preparar arquivo de exibição',
    'Preservar janela estratégica de circulação'
  ],
  publicacao: [
    'Avaliar encerramento da janela de festivais',
    'Definir data de publicação',
    'Preparar versão para YouTube',
    'Preparar descrição',
    'Inserir créditos completos',
    'Inserir legendas',
    'Preparar thumbnail',
    'Inserir links institucionais',
    'Disponibilizar teaser',
    'Disponibilizar obra integral quando autorizado',
    'Registrar URL final da obra'
  ],
  memoria: [
    'Consolidar ficha técnica final',
    'Registrar participantes',
    'Organizar fotos',
    'Organizar making of',
    'Registrar equipamentos utilizados',
    'Registrar espaços utilizados',
    'Registrar horas de trabalho',
    'Registrar serviços mobilizados',
    'Registrar bens mobilizados',
    'Registrar valores estimados',
    'Registrar parceiros',
    'Registrar festivais inscritos',
    'Registrar seleções e premiações',
    'Registrar produtos derivados',
    'Produzir relatório final do ciclo'
  ]
};

function buildTaskLibrary() {
  const library = [];

  const addMany = (area, production, titles, idPrefix = area) => {
    titles.forEach((title, index) => {
      library.push({
        id: `${idPrefix}-${String(index + 1).padStart(3, '0')}`,
        area,
        production,
        title,
        responsible: '',
        deadline: '',
        status: 'pendente',
        notes: '',
        completed: false
      });
    });
  };

  addMany('institucional', 'geral', TASK_TITLES.institucional, 'inst');
  addMany('desenvolvimento', 'p01', TASK_TITLES.desenvolvimento, 'des');
  addMany('casting', 'p01', TASK_TITLES.casting, 'cast');
  addMany('producao', 'p01', TASK_TITLES.producao, 'prod');
  addMany('pos-producao', 'p01', TASK_TITLES['pos-producao'], 'pos');

  PRODUCTIONS.filter((production) => production.id !== 'geral').forEach((production) => {
    addMany('distribuicao', production.id, TASK_TITLES.distribuicao, `dist-${production.id}`);
  });

  addMany('circulacao', 'geral', TASK_TITLES.circulacao, 'circ');
  addMany('publicacao', 'geral', TASK_TITLES.publicacao, 'pub');
  addMany('memoria', 'geral', TASK_TITLES.memoria, 'mem');
  return library;
}

const tasks = buildTaskLibrary();

const uiState = {
  filters: {
    status: 'todas',
    production: 'todas',
    area: 'todas',
    search: ''
  },
  savedTasks: {},
  savedAt: null,
  saveTimers: new Map()
};

function loadLocalState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    uiState.savedTasks = parsed.tasks && typeof parsed.tasks === 'object' ? parsed.tasks : {};
    uiState.savedAt = parsed.savedAt ?? null;
  } catch (error) {
    console.warn('[Painel] Não foi possível ler o estado local.', error);
    setStorageStatus('Armazenamento local indisponível', true);
  }
}

function saveLocalState() {
  try {
    const payload = {
      version: 1,
      savedAt: new Date().toISOString(),
      tasks: uiState.savedTasks
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    uiState.savedAt = payload.savedAt;
    setStorageStatus('Alterações salvas neste navegador');
  } catch (error) {
    console.warn('[Painel] Não foi possível salvar o estado local.', error);
    setStorageStatus('Não foi possível salvar localmente', true);
  }
}

function currentTasks() {
  return tasks.map((task) => ({
    ...task,
    ...(uiState.savedTasks[task.id] ?? {})
  }));
}

function updateTask(taskId, changes, { rerender = false } = {}) {
  const baseTask = tasks.find((task) => task.id === taskId);
  if (!baseTask) return;
  const current = { ...baseTask, ...(uiState.savedTasks[taskId] ?? {}) };
  const next = { ...current, ...changes };
  next.completed = next.status === 'concluida';

  uiState.savedTasks[taskId] = {
    production: next.production,
    responsible: next.responsible,
    deadline: next.deadline,
    status: next.status,
    notes: next.notes,
    completed: next.completed
  };
  saveLocalState();
  updateDashboard();
  if (rerender) renderTaskAreas();
}

function scheduleTextSave(taskId, field, value) {
  const timerKey = `${taskId}:${field}`;
  window.clearTimeout(uiState.saveTimers.get(timerKey));
  const timer = window.setTimeout(() => {
    updateTask(taskId, { [field]: value });
    uiState.saveTimers.delete(timerKey);
  }, 350);
  uiState.saveTimers.set(timerKey, timer);
}

function filteredTasks() {
  const query = normalizeText(uiState.filters.search);
  return currentTasks().filter((task) => {
    if (uiState.filters.status !== 'todas' && task.status !== uiState.filters.status) return false;
    if (uiState.filters.production !== 'todas' && task.production !== uiState.filters.production) return false;
    if (uiState.filters.area !== 'todas' && task.area !== uiState.filters.area) return false;
    if (query) {
      const haystack = normalizeText(`${task.title} ${task.responsible} ${task.notes} ${task.id}`);
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

function renderTaskAreas() {
  const container = document.querySelector('#task-areas');
  if (!container) return;
  const previouslyOpen = new Set(
    [...container.querySelectorAll('details[open]')].map((details) => details.dataset.area)
  );
  const visibleTasks = filteredTasks();

  const sections = AREA_DEFINITIONS.map((area) => {
    const areaTasks = visibleTasks.filter((task) => task.area === area.id);
    if (!areaTasks.length) return '';
    const allAreaTasks = currentTasks().filter((task) => task.area === area.id);
    const concluded = allAreaTasks.filter((task) => task.status === 'concluida').length;
    const shouldOpen = previouslyOpen.has(area.id)
      || (previouslyOpen.size === 0 && area.open)
      || uiState.filters.area === area.id
      || uiState.filters.search.length > 0;

    return `
      <details class="area-block${area.featured ? ' featured' : ''}" data-area="${area.id}" ${shouldOpen ? 'open' : ''}>
        <summary>
          <span class="area-code">${area.code}</span>
          <span class="area-title"><strong>${area.label}</strong><small>${area.description}</small></span>
          <span class="area-progress"><b>${concluded}/${allAreaTasks.length}</b><i><span style="width:${percentage(concluded, allAreaTasks.length)}%"></span></i></span>
          <span class="area-visible">${areaTasks.length} visíveis</span>
          <span class="summary-toggle" aria-hidden="true"></span>
        </summary>
        <div class="task-table">
          <div class="task-table-head" aria-hidden="true">
            <span></span><span>Tarefa</span><span>Obra</span><span>Status</span><span>Responsável</span><span>Prazo</span><span>Observações</span>
          </div>
          <div class="task-rows">${areaTasks.map(renderTaskRow).join('')}</div>
        </div>
      </details>`;
  }).join('');

  container.innerHTML = sections || `
    <div class="empty-state">
      <span>∅</span>
      <h3>Nenhuma tarefa encontrada</h3>
      <p>Ajuste os filtros ou limpe a busca para voltar à visão geral.</p>
      <button type="button" data-clear-filters>Limpar filtros</button>
    </div>`;

  updateVisibleCount(visibleTasks.length);
}

function renderTaskRow(task) {
  const productionOptions = PRODUCTIONS.map((production) => `
    <option value="${production.id}" ${task.production === production.id ? 'selected' : ''}>${production.code}</option>`).join('');
  const statusOptions = STATUS_OPTIONS.map((status) => `
    <option value="${status.id}" ${task.status === status.id ? 'selected' : ''}>${status.label}</option>`).join('');
  const month = task.deadline ? task.deadline.slice(0, 7) : '';
  const deadlineClass = MONTHS.some((item) => item.id === month) ? ` deadline-${month.replace('-', '')}` : '';

  return `
    <article class="task-row status-${task.status}${deadlineClass}" data-task-id="${task.id}">
      <label class="check-control" title="Marcar tarefa como concluída">
        <input class="task-checkbox" type="checkbox" ${task.status === 'concluida' ? 'checked' : ''} aria-label="Concluir ${escapeHTML(task.title)}">
        <span></span>
      </label>
      <div class="task-name"><small>${task.id.toUpperCase()}</small><strong>${escapeHTML(task.title)}</strong></div>
      <label class="task-control production-control"><span>Obra</span><select class="task-production" aria-label="Produção de ${escapeHTML(task.title)}">${productionOptions}</select></label>
      <label class="task-control status-control"><span>Status</span><select class="task-status" aria-label="Status de ${escapeHTML(task.title)}">${statusOptions}</select></label>
      <label class="task-control"><span>Responsável</span><input class="task-responsible" type="text" value="${escapeAttribute(task.responsible)}" placeholder="não definido" aria-label="Responsável por ${escapeHTML(task.title)}"></label>
      <label class="task-control"><span>Prazo</span><input class="task-deadline" type="date" value="${escapeAttribute(task.deadline)}" aria-label="Prazo de ${escapeHTML(task.title)}"></label>
      <label class="task-control"><span>Observações</span><input class="task-notes" type="text" value="${escapeAttribute(task.notes)}" placeholder="adicionar nota" aria-label="Observações de ${escapeHTML(task.title)}"></label>
    </article>`;
}

function updateDashboard() {
  const allTasks = currentTasks();
  const counts = {
    total: allTasks.length,
    concluida: allTasks.filter((task) => task.status === 'concluida').length,
    andamento: allTasks.filter((task) => task.status === 'andamento').length,
    pendente: allTasks.filter((task) => task.status === 'pendente').length,
    aguardando: allTasks.filter((task) => task.status === 'aguardando').length
  };
  const completion = percentage(counts.concluida, counts.total);

  setText('#metric-total', counts.total);
  setText('#metric-done', counts.concluida);
  setText('#metric-progress', counts.andamento);
  setText('#metric-pending', counts.pendente);
  setText('#metric-percent', `${completion}%`);
  document.querySelector('.overall-progress span')?.style.setProperty('width', `${completion}%`);
  document.querySelector('.overall-progress')?.setAttribute('aria-valuenow', String(completion));

  renderProductionCards(allTasks);
  updateTimeline(allTasks);
}

function renderProductionCards(allTasks = currentTasks()) {
  const container = document.querySelector('#production-cards');
  if (!container) return;
  container.innerHTML = PRODUCTIONS.filter((production) => production.id !== 'geral').map((production) => {
    const productionTasks = allTasks.filter((task) => task.production === production.id);
    const completed = productionTasks.filter((task) => task.status === 'concluida').length;
    const progress = percentage(completed, productionTasks.length);
    return `
      <article class="production-card production-${production.id}">
        <header><span>${production.code}</span><small>${production.status}</small></header>
        <h3>${production.title}</h3>
        <p>${production.format}</p>
        <div class="production-data"><span><b>${productionTasks.length}</b> tarefas</span><span><b>${completed}</b> concluídas</span><strong>${progress}%</strong></div>
        <div class="production-progress" aria-label="${progress}% concluído"><span style="width:${progress}%"></span></div>
      </article>`;
  }).join('');
}

function updateTimeline(allTasks = currentTasks()) {
  MONTHS.forEach((month) => {
    const monthTasks = allTasks.filter((task) => task.deadline?.startsWith(month.id));
    const concluded = monthTasks.filter((task) => task.status === 'concluida').length;
    const node = document.querySelector(`[data-month="${month.id}"]`);
    if (!node) return;
    node.querySelector('.month-count').textContent = `${monthTasks.length} ${monthTasks.length === 1 ? 'prazo' : 'prazos'}`;
    node.querySelector('.month-dot').classList.toggle('active', monthTasks.length > 0);
    node.querySelector('.month-dot').classList.toggle('complete', monthTasks.length > 0 && concluded === monthTasks.length);
  });
}

function setupFilters() {
  const status = document.querySelector('#filter-status');
  const production = document.querySelector('#filter-production');
  const area = document.querySelector('#filter-area');
  const search = document.querySelector('#filter-search');

  if (production) {
    production.innerHTML = '<option value="todas">Todas</option>' + PRODUCTIONS.map((item) => `
      <option value="${item.id}">${item.code === 'GERAL' ? 'Geral' : item.code}</option>`).join('');
  }

  status?.addEventListener('change', () => { uiState.filters.status = status.value; renderTaskAreas(); });
  production?.addEventListener('change', () => { uiState.filters.production = production.value; renderTaskAreas(); });
  area?.addEventListener('change', () => { uiState.filters.area = area.value; renderTaskAreas(); });
  search?.addEventListener('input', () => {
    uiState.filters.search = search.value.trim();
    renderTaskAreas();
  });
}

function setupTaskEvents() {
  const container = document.querySelector('#task-areas');
  if (!container) return;

  container.addEventListener('change', (event) => {
    const row = event.target.closest('[data-task-id]');
    if (!row) return;
    const taskId = row.dataset.taskId;

    if (event.target.matches('.task-checkbox')) {
      updateTask(taskId, { status: event.target.checked ? 'concluida' : 'pendente' }, { rerender: true });
    }
    if (event.target.matches('.task-status')) {
      updateTask(taskId, { status: event.target.value }, { rerender: true });
    }
    if (event.target.matches('.task-production')) {
      updateTask(taskId, { production: event.target.value }, { rerender: true });
    }
    if (event.target.matches('.task-deadline')) {
      updateTask(taskId, { deadline: event.target.value });
      row.className = row.className.replace(/\sdeadline-\d{6}/g, '');
      if (MONTHS.some((month) => month.id === event.target.value.slice(0, 7))) {
        row.classList.add(`deadline-${event.target.value.slice(0, 7).replace('-', '')}`);
      }
    }
    if (event.target.matches('.task-responsible')) {
      updateTask(taskId, { responsible: event.target.value });
    }
    if (event.target.matches('.task-notes')) {
      updateTask(taskId, { notes: event.target.value });
    }
  });

  container.addEventListener('input', (event) => {
    const row = event.target.closest('[data-task-id]');
    if (!row) return;
    if (event.target.matches('.task-responsible')) scheduleTextSave(row.dataset.taskId, 'responsible', event.target.value);
    if (event.target.matches('.task-notes')) scheduleTextSave(row.dataset.taskId, 'notes', event.target.value);
  });

  container.addEventListener('click', (event) => {
    if (event.target.matches('[data-clear-filters]')) clearFilters();
  });
}

function setupPanelActions() {
  document.querySelector('[data-clear-filters]')?.addEventListener('click', clearFilters);
  document.querySelector('[data-expand-all]')?.addEventListener('click', () => {
    document.querySelectorAll('.area-block').forEach((details) => { details.open = true; });
  });
  document.querySelector('[data-collapse-all]')?.addEventListener('click', () => {
    document.querySelectorAll('.area-block').forEach((details) => { details.open = false; });
  });
}

function clearFilters() {
  uiState.filters = { status: 'todas', production: 'todas', area: 'todas', search: '' };
  document.querySelector('#filter-status').value = 'todas';
  document.querySelector('#filter-production').value = 'todas';
  document.querySelector('#filter-area').value = 'todas';
  document.querySelector('#filter-search').value = '';
  renderTaskAreas();
}

function setStorageStatus(message, error = false) {
  const node = document.querySelector('#storage-status');
  if (!node) return;
  node.textContent = message;
  node.classList.toggle('error', error);
}

function updateVisibleCount(count) {
  const node = document.querySelector('#visible-count');
  if (node) node.textContent = `${count} ${count === 1 ? 'tarefa visível' : 'tarefas visíveis'}`;
}

function setText(selector, value) {
  const node = document.querySelector(selector);
  if (node) node.textContent = String(value);
}

function percentage(value, total) {
  return total ? Math.round((value / total) * 100) : 0;
}

function normalizeText(value) {
  return String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function escapeHTML(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function escapeAttribute(value) {
  return escapeHTML(value).replaceAll('`', '&#096;');
}

function initPanel() {
  loadLocalState();
  setupFilters();
  setupTaskEvents();
  setupPanelActions();
  updateDashboard();
  renderTaskAreas();

  if (uiState.savedAt) {
    const savedDate = new Date(uiState.savedAt);
    setStorageStatus(`Último salvamento local: ${savedDate.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}`);
  }
}

initPanel();

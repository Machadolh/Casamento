(() => {
  "use strict";

  const STORAGE_KEY = "casamento_planner_carolina_luiz_v1";
  const WEDDING_DATE = new Date("2028-06-24T12:00:00");
  const CURRENCY = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" });
  const state = { data: null, view: "dashboard", search: "", filter: "all", toastTimer: null };
  const root = document.getElementById("view-root");
  const dialog = document.getElementById("record-dialog");

  const VIEW_TITLES = {
    dashboard: "Painel geral",
    tasks: "Tarefas e cronograma",
    budget: "Orçamento",
    guests: "Convidados e RSVP",
    vendors: "Fornecedores",
    photographers: "Comparar fotógrafos",
    seating: "Mesas e lugares",
    messages: "Mensagens e convites",
    backup: "Dados e cópias de segurança"
  };

  const TASK_STARTER = [
    ["Definir o orçamento total e as prioridades", "Planeamento", "2026-12-01", "Alta"],
    ["Preparar a lista inicial de convidados", "Convidados", "2027-01-15", "Alta"],
    ["Pesquisar e reservar os fornecedores principais", "Fornecedores", "2027-03-01", "Alta"],
    ["Escolher o estilo, as cores e a decoração", "Decoração", "2027-05-01", "Média"],
    ["Escolher o vestido e o fato", "Trajes", "2027-08-01", "Média"],
    ["Enviar os convites e pedir confirmações", "Convites", "2027-11-24", "Alta"],
    ["Selecionar menu e recolher restrições alimentares", "Receção", "2028-01-24", "Alta"],
    ["Rever contratos e pagamentos pendentes", "Fornecedores", "2028-03-24", "Média"],
    ["Fechar a distribuição dos convidados pelas mesas", "Convidados", "2028-05-10", "Alta"],
    ["Confirmar horários e logística com fornecedores", "Cronograma", "2028-06-10", "Alta"],
    ["Preparar kit de emergência e itens pessoais", "Preparativos", "2028-06-20", "Baixa"]
  ].map(([title, category, dueDate, priority]) => ({
    id: makeId(), title, category, dueDate, priority, status: "Pendente", notes: ""
  }));

  const FORM_FIELDS = {
    task: [
      { name: "title", label: "Tarefa", required: true, full: true },
      { name: "category", label: "Categoria", type: "select", options: ["Planeamento", "Convidados", "Fornecedores", "Decoração", "Trajes", "Convites", "Receção", "Cronograma", "Preparativos", "Outra"] },
      { name: "dueDate", label: "Prazo", type: "date" },
      { name: "priority", label: "Prioridade", type: "select", options: ["Alta", "Média", "Baixa"] },
      { name: "status", label: "Estado", type: "select", options: ["Pendente", "Em curso", "Concluída"] },
      { name: "notes", label: "Notas", type: "textarea", full: true }
    ],
    expense: [
      { name: "title", label: "Despesa", required: true, full: true },
      { name: "category", label: "Categoria", type: "select", options: ["Espaço", "Catering", "Fotografia e vídeo", "Flores e decoração", "Trajes e beleza", "Música", "Convites e papelaria", "Transporte", "Alianças", "Outros"] },
      { name: "vendor", label: "Fornecedor" },
      { name: "planned", label: "Valor previsto (€)", type: "number", min: 0, step: "0.01" },
      { name: "paid", label: "Valor pago (€)", type: "number", min: 0, step: "0.01" },
      { name: "dueDate", label: "Data de pagamento", type: "date" },
      { name: "notes", label: "Notas", type: "textarea", full: true }
    ],
    guest: [
      { name: "name", label: "Nome", required: true, full: true },
      { name: "phone", label: "Telefone / WhatsApp", type: "tel" },
      { name: "email", label: "E-mail", type: "email" },
      { name: "status", label: "Confirmação", type: "select", options: ["Pendente", "Confirmado", "Recusado"] },
      { name: "adults", label: "Adultos (incluindo titular)", type: "number", min: 1, step: "1" },
      { name: "children", label: "Crianças", type: "number", min: 0, step: "1" },
      { name: "tableId", label: "Mesa", type: "table" },
      { name: "dietary", label: "Restrições alimentares", type: "textarea", full: true },
      { name: "notes", label: "Notas", type: "textarea", full: true }
    ],
    vendor: [
      { name: "name", label: "Empresa / fornecedor", required: true, full: true },
      { name: "category", label: "Serviço", type: "select", options: ["Espaço", "Catering", "Fotografia e vídeo", "Flores e decoração", "Música", "Trajes e beleza", "Transporte", "Bolo e doces", "Convites", "Outro"] },
      { name: "contact", label: "Pessoa de contacto" },
      { name: "phone", label: "Telefone", type: "tel" },
      { name: "email", label: "E-mail", type: "email" },
      { name: "amount", label: "Valor acordado (€)", type: "number", min: 0, step: "0.01" },
      { name: "status", label: "Estado", type: "select", options: ["A pesquisar", "Contactado", "Proposta recebida", "Reservado", "Contrato assinado", "Pago"] },
      { name: "notes", label: "Notas / contrato", type: "textarea", full: true }
    ],
    photographer: [
      { name: "name", label: "Fotógrafo / empresa", required: true, full: true },
      { name: "price", label: "Preço da proposta (€)", type: "number", min: 0, step: "0.01", required: true },
      { name: "coverageHours", label: "Horas de cobertura", type: "number", min: 0, step: "0.5" },
      { name: "teamSize", label: "Número de fotógrafos", type: "number", min: 1, step: "1" },
      { name: "album", label: "Álbum incluído?", type: "select", options: ["Não informado", "Sim", "Não"] },
      { name: "video", label: "Vídeo incluído?", type: "select", options: ["Não informado", "Sim", "Não"] },
      { name: "deliveryDays", label: "Prazo de entrega (dias)", type: "number", min: 0, step: "1" },
      { name: "travelFee", label: "Deslocação (€)", type: "number", min: 0, step: "0.01" },
      { name: "portfolioRating", label: "Avaliação pessoal do portefólio (1–5)", type: "select", options: ["", "1", "2", "3", "4", "5"] },
      { name: "contractRating", label: "Clareza das condições (1–5)", type: "select", options: ["", "1", "2", "3", "4", "5"] },
      { name: "portfolioUrl", label: "Link do portefólio", type: "url", full: true },
      { name: "contact", label: "Contacto / telefone / e-mail", full: true },
      { name: "notes", label: "Notas da proposta", type: "textarea", full: true }
    ],
    table: [
      { name: "name", label: "Nome da mesa", required: true },
      { name: "capacity", label: "Lugares", type: "number", min: 1, step: "1", required: true }
    ],
    message: [
      { name: "title", label: "Título", required: true, full: true },
      { name: "body", label: "Texto da mensagem", type: "textarea", full: true, required: true }
    ]
  };

  const COLLECTIONS = {
    task: "tasks", expense: "expenses", guest: "guests",
    vendor: "vendors", photographer: "photographers",
    table: "tables", message: "messages"
  };

  const DEFAULT_COMPARISON_WEIGHTS = {
    price: 35, portfolio: 25, coverage: 20, deliverables: 10, conditions: 10
  };
  const COMPARISON_CRITERIA = [
    ["price", "Preço total"],
    ["portfolio", "Portefólio"],
    ["coverage", "Cobertura"],
    ["deliverables", "Serviços incluídos"],
    ["conditions", "Condições"]
  ];

  function makeId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function starterData() {
    return {
      version: 1,
      weddingDate: "2028-06-24",
      tasks: TASK_STARTER.map(task => ({ ...task, id: makeId() })),
      expenses: [],
      guests: [],
      vendors: [],
      photographers: [],
      comparisonWeights: { ...DEFAULT_COMPARISON_WEIGHTS },
      tables: [],
      messages: [
        { id: makeId(), title: "Convite", body: "Olá, {nome}! Temos uma notícia muito especial: vamos casar no dia 24 de junho de 2028. Gostaríamos muito de celebrar este dia contigo. Em breve enviaremos mais detalhes. Com carinho, Carolina & Luiz." },
        { id: makeId(), title: "Lembrete de confirmação", body: "Olá, {nome}! Estamos a organizar os últimos detalhes do nosso casamento, no dia 24 de junho de 2028. Podes confirmar a tua presença? Agradecemos a resposta até 24 de maio. Um abraço, Carolina & Luiz." },
        { id: makeId(), title: "Informações do dia", body: "Olá, {nome}! O nosso casamento está quase a chegar: 24 de junho de 2028. Cerimónia às 11:00 na Capela de Santa Marta e Santo Amaro, Loureira. Celebração às 14:00 na Quinta da Ramila, Fátima. Esperamos por ti!" },
        { id: makeId(), title: "Agradecimento", body: "Olá, {nome}! Obrigado por fazeres parte de um dia tão especial para nós. A tua presença e carinho tornaram a celebração ainda mais bonita. Com amor, Carolina & Luiz." }
      ]
    };
  }

  function loadData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        state.data = starterData();
        saveData(false);
        return;
      }
      const parsed = JSON.parse(saved);
      if (!isValidData(parsed)) throw new Error("O ficheiro de dados guardado não tem o formato esperado.");
      parsed.photographers ??= [];
      parsed.comparisonWeights = {
        ...DEFAULT_COMPARISON_WEIGHTS,
        ...(parsed.comparisonWeights || {})
      };
      state.data = parsed;
    } catch (error) {
      state.data = starterData();
      showToast(`Não foi possível ler os dados guardados: ${error.message}`, true);
    }
  }

  function isValidData(data) {
    return data && data.version === 1 &&
      ["tasks", "expenses", "guests", "vendors", "tables", "messages"].every(key => Array.isArray(data[key])) &&
      (data.photographers === undefined || Array.isArray(data.photographers)) &&
      (data.comparisonWeights === undefined || (
        typeof data.comparisonWeights === "object" &&
        Object.values(data.comparisonWeights).every(value => Number.isFinite(Number(value)) && Number(value) >= 0)
      ));
  }

  function saveData(notify = true) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
      if (notify) showToast("Alterações guardadas neste dispositivo.");
      return true;
    } catch (error) {
      showToast(`Não foi possível guardar os dados. Verifique o espaço disponível no navegador. (${error.message})`, true);
      return false;
    }
  }

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  function money(value) {
    return CURRENCY.format(Number(value) || 0);
  }

  function dateLabel(value, options = { day: "2-digit", month: "short", year: "numeric" }) {
    if (!value) return "Sem prazo";
    const date = new Date(`${value}T12:00:00`);
    return Number.isNaN(date.getTime()) ? "Sem prazo" : date.toLocaleDateString("pt-PT", options);
  }

  function showToast(message, isError = false) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.toggle("error", isError);
    toast.classList.add("show");
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => toast.classList.remove("show"), 3600);
  }

  function render() {
    document.getElementById("page-title").textContent = VIEW_TITLES[state.view];
    document.getElementById("today-label").textContent = new Date().toLocaleDateString("pt-PT", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    }).toUpperCase();
    document.querySelectorAll("[data-view-link]").forEach(button => {
      button.classList.toggle("active", button.dataset.viewLink === state.view);
    });
    const pages = {
      dashboard: renderDashboard,
      tasks: renderTasks,
      budget: renderBudget,
      guests: renderGuests,
      vendors: renderVendors,
      photographers: renderPhotographers,
      seating: renderSeating,
      messages: renderMessages,
      backup: renderBackup
    };
    root.innerHTML = pages[state.view]();
  }

  function daysUntilWedding() {
    return Math.max(0, Math.ceil((WEDDING_DATE.getTime() - Date.now()) / 86400000));
  }

  function renderDashboard() {
    const { tasks, expenses, guests } = state.data;
    const done = tasks.filter(task => task.status === "Concluída").length;
    const taskPercent = tasks.length ? Math.round(done / tasks.length * 100) : 0;
    const confirmed = guests.filter(guest => guest.status === "Confirmado");
    const people = confirmed.reduce((sum, guest) => sum + Number(guest.adults || 1) + Number(guest.children || 0), 0);
    const planned = expenses.reduce((sum, expense) => sum + Number(expense.planned || 0), 0);
    const paid = expenses.reduce((sum, expense) => sum + Number(expense.paid || 0), 0);
    const upcoming = tasks.filter(task => task.status !== "Concluída")
      .sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999")).slice(0, 5);
    const countdown = daysUntilWedding();
    const dd = Math.floor(countdown / 365);
    const mm = Math.floor((countdown % 365) / 30);
    const days = countdown % 30;

    return `
      <section class="hero-card">
        <div class="hero-copy">
          <div class="eyebrow">O GRANDE DIA ESTÁ A CHEGAR</div>
          <h2>Um dia para recordar para sempre</h2>
          <p>Carolina & Luiz <span aria-hidden="true">·</span> 24 de junho de 2028</p>
          <p class="hero-sub">Cada pequeno detalhe faz parte da vossa história.</p>
        </div>
        <div class="countdown" aria-label="${countdown} dias até ao casamento">
          <div class="count-unit"><strong>${dd}</strong><span>anos</span></div>
          <div class="count-unit"><strong>${mm}</strong><span>meses</span></div>
          <div class="count-unit"><strong>${days}</strong><span>dias</span></div>
        </div>
      </section>
      <div class="metrics-grid">
        <article class="metric-card"><div class="metric-head">Tarefas concluídas <span class="metric-symbol">✓</span></div><div class="metric-value">${done}<span class="muted"> / ${tasks.length}</span></div><div class="metric-foot">${taskPercent}% do planeamento concluído</div></article>
        <article class="metric-card"><div class="metric-head">Convidados confirmados <span class="metric-symbol">♧</span></div><div class="metric-value">${people}</div><div class="metric-foot">${confirmed.length} confirmações recebidas</div></article>
        <article class="metric-card"><div class="metric-head">Orçamento previsto <span class="metric-symbol">€</span></div><div class="metric-value">${money(planned)}</div><div class="metric-foot">${money(paid)} pagos até agora</div></article>
        <article class="metric-card"><div class="metric-head">Fornecedores reservados <span class="metric-symbol">◇</span></div><div class="metric-value">${state.data.vendors.filter(v => ["Reservado", "Contrato assinado", "Pago"].includes(v.status)).length}</div><div class="metric-foot">${state.data.vendors.length} fornecedores registados</div></article>
      </div>
      <div class="dashboard-grid">
        <section class="panel">
          <div class="panel-header"><h3>Próximas tarefas</h3><button class="text-link" data-view-link="tasks">Ver cronograma →</button></div>
          ${upcoming.length ? upcoming.map(task => `
            <div class="task-preview">
              <button class="task-check" data-action="toggle-task" data-id="${escapeHtml(task.id)}" aria-label="Concluir ${escapeHtml(task.title)}"></button>
              <div><strong>${escapeHtml(task.title)}</strong><small>${escapeHtml(task.category || "Geral")} · ${escapeHtml(task.priority || "Média")} prioridade</small></div>
              <span class="task-date">${escapeHtml(dateLabel(task.dueDate))}</span>
            </div>`).join("") : `<div class="empty-row">Não há tarefas pendentes. Excelente trabalho!</div>`}
        </section>
        <section class="panel">
          <div class="panel-header"><h3>Visão do planeamento</h3><button class="text-link" data-view-link="backup">Dados →</button></div>
          <div class="progress-wrap">
            <div class="progress-top"><span>Progresso das tarefas</span><strong>${taskPercent}%</strong></div>
            <div class="progress-track"><div class="progress-fill" style="width:${taskPercent}%"></div></div>
            <div class="budget-snapshot"><div><small>Saldo previsto</small><strong>${money(planned - paid)}</strong></div><div><small>Mesas criadas</small><strong>${state.data.tables.length}</strong></div></div>
          </div>
        </section>
      </div>`;
  }

  function heading(title, description, actionLabel, type) {
    return `<div class="view-heading"><div><h2>${title}</h2><p>${description}</p></div><button class="button button-primary" data-action="add" data-type="${type}">＋ ${actionLabel}</button></div>`;
  }

  function searchFilter(items, getText) {
    const query = state.search.trim().toLocaleLowerCase("pt-PT");
    return items.filter(item => (!query || getText(item).toLocaleLowerCase("pt-PT").includes(query)) &&
      (state.filter === "all" || item.status === state.filter));
  }

  function filterControls(placeholder, options = []) {
    return `<div class="filter-bar"><input class="search-input" type="search" data-search placeholder="${placeholder}" value="${escapeHtml(state.search)}" aria-label="${placeholder}">
      ${options.length ? `<select class="filter-select" data-filter aria-label="Filtrar por estado"><option value="all">Todos os estados</option>${options.map(value => `<option value="${escapeHtml(value)}" ${state.filter === value ? "selected" : ""}>${escapeHtml(value)}</option>`).join("")}</select>` : ""}</div>`;
  }

  function statusBadge(status) {
    const className = status === "Concluída" || status === "Confirmado" || status === "Reservado" || status === "Pago" || status === "Contrato assinado"
      ? "badge-green" : status === "Em curso" || status === "Pendente" || status === "Proposta recebida"
        ? "badge-amber" : status === "Recusado" ? "badge-red" : "badge-blue";
    return `<span class="badge ${className}">${escapeHtml(status || "Pendente")}</span>`;
  }

  function actionButtons(type, id, extra = "") {
    return `<div class="row-actions">${extra}<button class="table-action" data-action="edit" data-type="${type}" data-id="${escapeHtml(id)}">Editar</button><button class="table-action delete" data-action="delete" data-type="${type}" data-id="${escapeHtml(id)}">Apagar</button></div>`;
  }

  function renderTasks() {
    const items = searchFilter(state.data.tasks, task => `${task.title} ${task.category} ${task.priority}`);
    return `${heading("Um passo de cada vez", "Organize os preparativos e acompanhe os prazos importantes.", "Adicionar tarefa", "task")}
      ${filterControls("Pesquisar tarefas...", ["Pendente", "Em curso", "Concluída"])}
      <div class="table-wrap"><table><thead><tr><th>Tarefa</th><th>Categoria</th><th>Prazo</th><th>Prioridade</th><th>Estado</th><th></th></tr></thead><tbody>
      ${items.length ? items.map(task => `<tr><td><strong>${escapeHtml(task.title)}</strong>${task.notes ? `<div class="muted">${escapeHtml(task.notes)}</div>` : ""}</td><td>${escapeHtml(task.category || "—")}</td><td>${escapeHtml(dateLabel(task.dueDate))}</td><td>${escapeHtml(task.priority || "Média")}</td><td>${statusBadge(task.status)}</td><td>${actionButtons("task", task.id, `<button class="table-action" data-action="toggle-task" data-id="${escapeHtml(task.id)}">${task.status === "Concluída" ? "Reabrir" : "Concluir"}</button>`)}</td></tr>`).join("") : `<tr><td class="empty-row" colspan="6">Não foram encontradas tarefas.</td></tr>`}
      </tbody></table></div>`;
  }

  function renderBudget() {
    const expenses = searchFilter(state.data.expenses, item => `${item.title} ${item.category} ${item.vendor}`);
    const planned = state.data.expenses.reduce((sum, item) => sum + Number(item.planned || 0), 0);
    const paid = state.data.expenses.reduce((sum, item) => sum + Number(item.paid || 0), 0);
    const remaining = planned - paid;
    return `${heading("Orçamento e despesas", "Registe estimativas, pagamentos e o saldo de cada despesa.", "Adicionar despesa", "expense")}
      <div class="budget-summary">
        <div class="budget-card"><span>Orçamento previsto</span><strong>${money(planned)}</strong></div>
        <div class="budget-card"><span>Total pago</span><strong>${money(paid)}</strong></div>
        <div class="budget-card ${remaining < 0 ? "over" : ""}"><span>${remaining < 0 ? "Acima do previsto" : "Por pagar"}</span><strong>${money(Math.abs(remaining))}</strong></div>
      </div>
      ${filterControls("Pesquisar despesas...")}
      <div class="table-wrap"><table><thead><tr><th>Despesa</th><th>Categoria</th><th>Fornecedor</th><th>Previsto</th><th>Pago</th><th>Por pagar</th><th>Data</th><th></th></tr></thead><tbody>
      ${expenses.length ? expenses.map(item => `<tr><td><strong>${escapeHtml(item.title)}</strong></td><td>${escapeHtml(item.category || "—")}</td><td>${escapeHtml(item.vendor || "—")}</td><td>${money(item.planned)}</td><td>${money(item.paid)}</td><td>${money(Number(item.planned || 0) - Number(item.paid || 0))}</td><td>${escapeHtml(dateLabel(item.dueDate))}</td><td>${actionButtons("expense", item.id)}</td></tr>`).join("") : `<tr><td class="empty-row" colspan="8">Ainda não há despesas registadas.</td></tr>`}
      </tbody></table></div>`;
  }

  function tableName(id) {
    return state.data.tables.find(table => table.id === id)?.name || "Sem mesa";
  }

  function renderGuests() {
    const guests = searchFilter(state.data.guests, guest => `${guest.name} ${guest.phone} ${guest.email} ${guest.dietary} ${tableName(guest.tableId)}`);
    const confirmed = state.data.guests.filter(guest => guest.status === "Confirmado").length;
    const pending = state.data.guests.filter(guest => guest.status === "Pendente").length;
    const declined = state.data.guests.filter(guest => guest.status === "Recusado").length;
    return `${heading("Lista de convidados", "Acompanhe confirmações, necessidades e distribuição pelas mesas.", "Adicionar convidado", "guest")}
      <div class="budget-summary">
        <div class="budget-card"><span>Confirmados</span><strong>${confirmed}</strong></div>
        <div class="budget-card"><span>A aguardar resposta</span><strong>${pending}</strong></div>
        <div class="budget-card"><span>Não poderão comparecer</span><strong>${declined}</strong></div>
      </div>
      ${filterControls("Pesquisar convidados...", ["Pendente", "Confirmado", "Recusado"])}
      <div class="table-wrap"><table><thead><tr><th>Convidado</th><th>Contacto</th><th>Estado</th><th>Adultos</th><th>Crianças</th><th>Restrições alimentares</th><th>Mesa</th><th></th></tr></thead><tbody>
      ${guests.length ? guests.map(guest => `<tr><td><strong>${escapeHtml(guest.name)}</strong></td><td>${escapeHtml(guest.phone || guest.email || "—")}</td><td>${statusBadge(guest.status)}</td><td>${Number(guest.adults || 1)}</td><td>${Number(guest.children || 0)}</td><td>${escapeHtml(guest.dietary || "—")}</td><td>${escapeHtml(tableName(guest.tableId))}</td><td>${actionButtons("guest", guest.id)}</td></tr>`).join("") : `<tr><td class="empty-row" colspan="8">Adicione os convidados para começar a gerir as confirmações.</td></tr>`}
      </tbody></table></div>
      <p class="muted" style="font-size:9px;margin-top:10px">Esta lista é gerida manualmente e não recebe automaticamente as respostas RSVP do site do casamento.</p>`;
  }

  function renderVendors() {
    const vendors = searchFilter(state.data.vendors, vendor => `${vendor.name} ${vendor.category} ${vendor.contact} ${vendor.phone}`);
    return `${heading("Os parceiros do vosso dia", "Organize contactos, propostas, contratos e pagamentos.", "Adicionar fornecedor", "vendor")}
      ${filterControls("Pesquisar fornecedores...", ["A pesquisar", "Contactado", "Proposta recebida", "Reservado", "Contrato assinado", "Pago"])}
      <div class="table-wrap"><table><thead><tr><th>Fornecedor</th><th>Serviço</th><th>Contacto</th><th>Telefone / e-mail</th><th>Valor</th><th>Estado</th><th>Notas</th><th></th></tr></thead><tbody>
      ${vendors.length ? vendors.map(vendor => `<tr><td><strong>${escapeHtml(vendor.name)}</strong></td><td>${escapeHtml(vendor.category || "—")}</td><td>${escapeHtml(vendor.contact || "—")}</td><td>${escapeHtml(vendor.phone || vendor.email || "—")}</td><td>${money(vendor.amount)}</td><td>${statusBadge(vendor.status)}</td><td>${escapeHtml(vendor.notes || "—")}</td><td>${actionButtons("vendor", vendor.id)}</td></tr>`).join("") : `<tr><td class="empty-row" colspan="8">Adicione fornecedores para manter os contactos e acordos num só lugar.</td></tr>`}
      </tbody></table></div>`;
  }

  function scaledScore(value, values, lowerIsBetter = false) {
    if (value === null || value === undefined || !Number.isFinite(Number(value))) return null;
    const numbers = values.map(Number).filter(Number.isFinite);
    if (!numbers.length) return null;
    const min = Math.min(...numbers);
    const max = Math.max(...numbers);
    if (min === max) return 100;
    const score = lowerIsBetter
      ? (max - Number(value)) / (max - min) * 100
      : (Number(value) - min) / (max - min) * 100;
    return Math.max(0, Math.min(100, score));
  }

  function photographerScores() {
    const photographers = state.data.photographers;
    const priceValue = photographer => {
      const price = Number(photographer.price);
      return Number.isFinite(price) && price > 0
        ? price + Math.max(0, Number(photographer.travelFee) || 0)
        : null;
    };
    const prices = photographers.map(priceValue).filter(value => value !== null);
    if (photographers.length < 2 || prices.length < 2) {
      return photographers.map(photographer => ({ photographer, score: null, criteriaCount: 0 }));
    }

    const hours = photographers.map(item => Number(item.coverageHours)).filter(value => Number.isFinite(value) && value > 0);
    const teamSizes = photographers.map(item => Number(item.teamSize)).filter(value => Number.isFinite(value) && value > 0);
    const deliveries = photographers.map(item => Number(item.deliveryDays)).filter(value => Number.isFinite(value) && value > 0);
    const weights = state.data.comparisonWeights;

    return photographers.map(photographer => {
      const criteria = {};
      const price = priceValue(photographer);
      if (price !== null) criteria.price = scaledScore(price, prices, true);

      const portfolio = Number(photographer.portfolioRating);
      if (portfolio >= 1 && portfolio <= 5) criteria.portfolio = (portfolio - 1) * 25;

      const coverageParts = [];
      const photographerHours = Number(photographer.coverageHours);
      const photographerTeam = Number(photographer.teamSize);
      if (photographerHours > 0) coverageParts.push(scaledScore(photographerHours, hours));
      if (photographerTeam > 0) coverageParts.push(scaledScore(photographerTeam, teamSizes));
      if (coverageParts.length) criteria.coverage = coverageParts.reduce((sum, score) => sum + score, 0) / coverageParts.length;

      const deliverableParts = [];
      if (photographer.album === "Sim" || photographer.album === "Não") deliverableParts.push(photographer.album === "Sim" ? 100 : 0);
      if (photographer.video === "Sim" || photographer.video === "Não") deliverableParts.push(photographer.video === "Sim" ? 100 : 0);
      if (deliverableParts.length) criteria.deliverables = deliverableParts.reduce((sum, score) => sum + score, 0) / deliverableParts.length;

      const contract = Number(photographer.contractRating);
      if (contract >= 1 && contract <= 5) criteria.conditions = (contract - 1) * 25;

      const activeCriteria = Object.entries(criteria).filter(([criterion]) => Number(weights[criterion]) > 0);
      const weightTotal = activeCriteria.reduce((sum, [criterion]) => sum + Number(weights[criterion]), 0);
      const criteriaCount = Object.keys(criteria).length;
      const isComparable = price !== null && criteriaCount >= 3 && weightTotal > 0;
      const score = isComparable
        ? Math.round(activeCriteria.reduce((sum, [criterion, value]) => sum + value * Number(weights[criterion]), 0) / weightTotal)
        : null;
      return { photographer, score, criteriaCount };
    });
  }

  function photographerTotalPrice(photographer) {
    return Number(photographer.price || 0) + Number(photographer.travelFee || 0);
  }

  function renderPhotographers() {
    const scores = photographerScores().sort((a, b) => {
      if (a.score === null && b.score === null) return a.photographer.name.localeCompare(b.photographer.name, "pt");
      if (a.score === null) return 1;
      if (b.score === null) return -1;
      return b.score - a.score;
    });
    const winner = scores.find(item => item.score !== null);
    const bestPrice = state.data.photographers
      .filter(item => Number(item.price) > 0)
      .sort((a, b) => photographerTotalPrice(a) - photographerTotalPrice(b))[0];
    const weights = state.data.comparisonWeights;
    const weightTotal = Object.values(weights).reduce((sum, value) => sum + Number(value || 0), 0);
    const weightControls = COMPARISON_CRITERIA.map(([key, label]) => `
      <label class="weight-control" for="weight-${key}">
        <span>${label}</span>
        <input id="weight-${key}" type="range" min="0" max="100" step="5" value="${Number(weights[key]) || 0}" data-weight="${key}" aria-label="Peso de ${label}">
        <strong data-weight-value="${key}">${Number(weights[key]) || 0}%</strong>
      </label>`).join("");
    const winnerCard = winner
      ? `<div class="recommendation-card"><div class="recommendation-icon">✧</div><div><div class="eyebrow">MELHOR CUSTO-BENEFÍCIO INDICATIVO</div><strong>${escapeHtml(winner.photographer.name)}</strong><p>${winner.score}/100 pontos · ${money(photographerTotalPrice(winner.photographer))} com deslocação${bestPrice?.id === winner.photographer.id ? " · também é a proposta mais barata" : ""}</p></div></div>`
      : `<div class="recommendation-card recommendation-neutral"><div class="recommendation-icon">i</div><div><div class="eyebrow">RECOMENDAÇÃO AINDA INDISPONÍVEL</div><strong>${state.data.photographers.length < 2 ? "Adicione pelo menos duas propostas" : "Complete mais dados para comparar"}</strong><p>Para classificar uma proposta, registe o preço e pelo menos 3 dos 5 critérios.</p></div></div>`;
    const rows = scores.map(({ photographer, score, criteriaCount }) => {
      const portfolioUrl = safeExternalUrl(photographer.portfolioUrl);
      const portfolio = portfolioUrl
        ? `<a href="${escapeHtml(portfolioUrl)}" target="_blank" rel="noopener noreferrer">Ver portefólio</a>`
        : "—";
      const scoreLabel = score === null
        ? `<span class="muted">Dados insuficientes (${criteriaCount}/5)</span>`
        : `<span class="score-pill ${score >= 70 ? "score-strong" : score >= 40 ? "score-medium" : "score-low"}">${score}/100</span>`;
      return `<tr>
        <td><strong>${escapeHtml(photographer.name)}</strong><div class="muted">${escapeHtml(photographer.contact || "")}</div></td>
        <td><strong>${money(photographerTotalPrice(photographer))}</strong><div class="muted">Base ${money(photographer.price)} · deslocação ${photographer.travelFee === "" || photographer.travelFee === undefined ? "—" : money(photographer.travelFee)}</div></td>
        <td>${photographer.coverageHours ? `${escapeHtml(photographer.coverageHours)} h` : "—"}<div class="muted">${photographer.teamSize ? `${escapeHtml(photographer.teamSize)} fotógrafo(s)` : "Equipa —"}</div></td>
        <td>${photographer.album === "Sim" ? "Sim" : photographer.album === "Não" ? "Não" : "—"}</td>
        <td>${photographer.video === "Sim" ? "Sim" : photographer.video === "Não" ? "Não" : "—"}</td>
        <td>${photographer.deliveryDays ? `${escapeHtml(photographer.deliveryDays)} dias` : "—"}</td>
        <td>${portfolio}</td>
        <td>${scoreLabel}</td>
        <td>${actionButtons("photographer", photographer.id)}</td>
      </tr>`;
    }).join("");

    return `${heading("Compare as propostas lado a lado", "A pontuação é indicativa: ajuste os pesos para refletir o que mais importa para vocês.", "Adicionar fotógrafo", "photographer")}
      <div class="comparison-intro">
        <strong>Como interpretar</strong>
        <span>O preço inclui a deslocação indicada; horas e equipa maiores pontuam melhor; portefólio e contrato são avaliações pessoais. Dados em falta não contam como nota zero, mas podem deixar a proposta sem classificação.</span>
      </div>
      <div class="recommendation-slot">${winnerCard}</div>
      <section class="panel comparison-panel">
        <div class="panel-header"><div><h3>O que pesa mais na decisão?</h3><span class="muted">Ajuste os pesos de 0 a 100; são normalizados automaticamente.</span></div><span class="badge">${weightTotal ? "Pesos ativos" : "Ative pelo menos um peso"}</span></div>
        <div class="weight-grid">${weightControls}</div>
      </section>
      ${state.data.photographers.length ? `<div class="comparison-table-wrap"><div class="table-wrap"><table class="comparison-table"><thead><tr><th>Fotógrafo</th><th>Preço total</th><th>Cobertura</th><th>Álbum</th><th>Vídeo</th><th>Entrega</th><th>Portefólio</th><th>Pontuação</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>
      <p class="comparison-footnote">Classificação de custo-benefício para apoiar a decisão, não uma garantia de qualidade. Compare também o contrato e confirme por escrito os serviços incluídos.</p>`
        : `<div class="empty-state"><div class="empty-symbol">✧</div><h3>Ainda não há propostas de fotografia</h3><p>Adicione pelo menos duas para ver a comparação e a recomendação indicativa.</p></div>`}`;
  }

  function refreshPhotographerScores() {
    const temporaryRoot = document.createElement("div");
    temporaryRoot.innerHTML = renderPhotographers();
    const recommendation = temporaryRoot.querySelector(".recommendation-slot");
    const tableBody = temporaryRoot.querySelector(".comparison-table tbody");
    if (recommendation) root.querySelector(".recommendation-slot").innerHTML = recommendation.innerHTML;
    if (tableBody) root.querySelector(".comparison-table tbody").innerHTML = tableBody.innerHTML;
  }

  function safeExternalUrl(value) {
    try {
      const url = new URL(String(value || ""));
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function renderSeating() {
    const tables = state.data.tables;
    const assigned = tables.reduce((sum, table) => sum + state.data.guests.filter(guest => guest.tableId === table.id && guest.status !== "Recusado")
      .reduce((people, guest) => people + Number(guest.adults || 1) + Number(guest.children || 0), 0), 0);
    const tableCards = tables.map(table => {
      const guests = state.data.guests.filter(guest => guest.tableId === table.id && guest.status !== "Recusado");
      const people = guests.reduce((sum, guest) => sum + Number(guest.adults || 1) + Number(guest.children || 0), 0);
      const percent = table.capacity ? Math.min(100, Math.round(people / table.capacity * 100)) : 0;
      return `<article class="seating-card"><div class="seating-card-head"><div><strong>${escapeHtml(table.name)}</strong><div class="muted" style="font-size:9px;margin-top:4px">${people} de ${Number(table.capacity)} lugares ocupados</div></div>${actionButtons("table", table.id)}</div>
        <ul>${guests.length ? guests.map(guest => `<li>${escapeHtml(guest.name)} <span class="muted">(${Number(guest.adults || 1)} adulto(s), ${Number(guest.children || 0)} criança(s))</span></li>`).join("") : `<li class="muted">Ainda sem convidados atribuídos</li>`}</ul>
        <div class="capacity-track"><span class="${percent >= 100 ? "full" : ""}" style="width:${percent}%"></span></div></article>`;
    }).join("");
    const unassigned = state.data.guests.filter(guest => guest.status === "Confirmado" && !guest.tableId);
    return `${heading("Distribuição dos convidados", "Crie mesas e atribua convidados a partir da respetiva ficha.", "Adicionar mesa", "table")}
      <div class="budget-summary"><div class="budget-card"><span>Mesas criadas</span><strong>${tables.length}</strong></div><div class="budget-card"><span>Lugares ocupados</span><strong>${assigned}</strong></div><div class="budget-card"><span>Convidados confirmados sem mesa</span><strong>${unassigned.length}</strong></div></div>
      ${tables.length ? `<div class="table-card-grid">${tableCards}</div>` : `<div class="empty-state"><div class="empty-symbol">⌑</div><h3>Comece por criar as mesas</h3><p>Depois, atribua cada convidado confirmado à mesa correspondente na lista de convidados.</p></div>`}
      ${unassigned.length ? `<h3 class="section-title">Confirmados ainda sem mesa</h3><div class="panel">${unassigned.map(guest => `<div class="task-preview"><span class="nav-icon">♧</span><div><strong>${escapeHtml(guest.name)}</strong><small>${Number(guest.adults || 1) + Number(guest.children || 0)} lugar(es)</small></div><button class="table-action" data-action="edit" data-type="guest" data-id="${escapeHtml(guest.id)}">Atribuir mesa</button></div>`).join("")}</div>` : ""}`;
  }

  function renderMessages() {
    return `${heading("Palavras para partilhar", "Personalize as mensagens e copie-as para enviar por WhatsApp ou e-mail.", "Criar modelo", "message")}
      <div class="message-grid">${state.data.messages.map(message => `<article class="message-card">
        <h3>${escapeHtml(message.title)}</h3><p>Use {nome} para inserir o nome do convidado.</p>
        <textarea data-message-body="${escapeHtml(message.id)}" aria-label="Texto de ${escapeHtml(message.title)}">${escapeHtml(message.body)}</textarea>
        <div class="message-tools"><input type="text" data-message-name="${escapeHtml(message.id)}" placeholder="Nome do convidado" aria-label="Nome do convidado"><div class="row-actions"><button class="table-action" data-action="save-message" data-id="${escapeHtml(message.id)}">Guardar</button><button class="button button-outline button-small" data-action="copy-message" data-id="${escapeHtml(message.id)}">Copiar</button><button class="table-action delete" data-action="delete" data-type="message" data-id="${escapeHtml(message.id)}">Apagar</button></div></div>
      </article>`).join("") || `<div class="empty-state"><h3>Sem modelos de mensagem</h3><p>Crie um modelo para começar.</p></div>`}</div>`;
  }

  function renderBackup() {
    const updated = localStorage.getItem(STORAGE_KEY) ? "Os dados estão guardados neste navegador." : "A cópia local ainda não foi criada.";
    return `<div class="view-heading"><div><h2>Os vossos dados, sempre à mão</h2><p>Exporte uma cópia ou recupere uma cópia anterior quando necessário.</p></div></div>
      <div class="backup-grid">
        <article class="backup-card"><h3>Exportar para Excel</h3><p>Descarregue um livro Excel com folhas separadas para tarefas, orçamento, convidados, fornecedores, mesas e mensagens.</p><button class="button button-primary" data-action="export-xlsx">Descarregar ficheiro .xlsx</button></article>
        <article class="backup-card"><h3>Cópia de segurança completa</h3><p>Guarde tarefas, orçamento, convidados, fornecedores, comparação de fotógrafos, mesas e mensagens num ficheiro JSON.</p><button class="button button-outline" data-action="export-json">Descarregar cópia JSON</button></article>
        <article class="backup-card"><h3>Restaurar uma cópia</h3><p>Substitua os dados atuais pelo conteúdo de uma cópia JSON exportada anteriormente.</p><button class="button button-outline" data-action="import-json">Escolher ficheiro JSON</button></article>
        <article class="backup-card"><h3>Recomeçar o planeamento</h3><p>Apague os registos guardados e volte à lista inicial de tarefas sugeridas. Esta ação não pode ser desfeita.</p><button class="button button-danger" data-action="reset-data">Apagar os meus dados</button></article>
      </div>
      <div class="storage-note"><strong>Armazenamento local:</strong> ${escapeHtml(updated)} Os dados não são enviados para um servidor nem sincronizados com outros dispositivos. Limpar os dados do navegador também os pode apagar; mantenha uma cópia de segurança.</div>`;
  }

  function formField(field, value = "") {
    const fullClass = field.full ? " full-width" : "";
    let control;
    const safeValue = escapeHtml(value);
    if (field.type === "select") {
      const options = field.options.map(option => `<option value="${escapeHtml(option)}" ${String(value) === option ? "selected" : ""}>${escapeHtml(option)}</option>`).join("");
      control = `<select class="field-control" id="field-${field.name}" name="${field.name}" ${field.required ? "required" : ""}>${options}</select>`;
    } else if (field.type === "table") {
      control = `<select class="field-control" id="field-${field.name}" name="${field.name}"><option value="">Sem mesa atribuída</option>${state.data.tables.map(table => `<option value="${escapeHtml(table.id)}" ${value === table.id ? "selected" : ""}>${escapeHtml(table.name)}</option>`).join("")}</select>`;
    } else if (field.type === "textarea") {
      control = `<textarea class="field-control" id="field-${field.name}" name="${field.name}" ${field.required ? "required" : ""}>${safeValue}</textarea>`;
    } else {
      const type = field.type || "text";
      const minimum = field.min !== undefined ? ` min="${field.min}"` : "";
      const step = field.step ? ` step="${field.step}"` : "";
      control = `<input class="field-control" id="field-${field.name}" type="${type}" name="${field.name}" value="${safeValue}"${minimum}${step} ${field.required ? "required" : ""}>`;
    }
    return `<div class="form-field${fullClass}"><label for="field-${field.name}">${field.label}${field.required ? " *" : ""}</label>${control}</div>`;
  }

  function openForm(type, id = "") {
    const fields = FORM_FIELDS[type];
    if (!fields) return;
    const collection = state.data[COLLECTIONS[type]];
    const current = collection.find(item => item.id === id) || {};
    document.getElementById("dialog-title").textContent = `${id ? "Editar" : "Adicionar"} ${type === "task" ? "tarefa" : type === "expense" ? "despesa" : type === "guest" ? "convidado" : type === "vendor" ? "fornecedor" : type === "table" ? "mesa" : "modelo de mensagem"}`;
    document.getElementById("dialog-fields").innerHTML = fields.map(field => formField(field, current[field.name] ?? (type === "guest" && field.name === "adults" ? 1 : ""))).join("");
    const form = document.getElementById("record-form");
    form.dataset.type = type;
    form.dataset.id = id;
    dialog.showModal();
  }

  function saveForm(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const type = form.dataset.type;
    const id = form.dataset.id;
    const fields = FORM_FIELDS[type];
    const values = Object.fromEntries(new FormData(form).entries());
    const record = { id: id || makeId() };
    fields.forEach(field => {
      const value = values[field.name] ?? "";
      record[field.name] = field.type === "number" ? (value === "" ? (field.required ? 0 : "") : Number(value)) : value.trim();
    });
    const collection = state.data[COLLECTIONS[type]];
    const index = collection.findIndex(item => item.id === id);
    if (index >= 0) collection[index] = { ...collection[index], ...record };
    else collection.push(record);
    saveData();
    dialog.close();
    render();
  }

  function deleteRecord(type, id) {
    const collectionName = COLLECTIONS[type];
    const collection = collectionName && state.data[collectionName];
    const record = collection?.find(item => item.id === id);
    if (!record) return;
    if (!window.confirm(`Apagar "${record.name || record.title}"? Esta ação não pode ser desfeita.`)) return;
    collection.splice(collection.indexOf(record), 1);
    if (type === "table") state.data.guests.forEach(guest => { if (guest.tableId === id) guest.tableId = ""; });
    saveData();
    render();
  }

  function toggleTask(id) {
    const task = state.data.tasks.find(item => item.id === id);
    if (!task) return;
    task.status = task.status === "Concluída" ? "Pendente" : "Concluída";
    saveData();
    render();
  }

  function csvSafe(value) {
    return String(value ?? "").replace(/"/g, '""');
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function exportJson() {
    const payload = { ...state.data, exportedAt: new Date().toISOString() };
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" }), `planeamento-casamento-${new Date().toISOString().slice(0, 10)}.json`);
    showToast("Cópia de segurança JSON descarregada.");
  }

  function importJson(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!isValidData(parsed)) throw new Error("O ficheiro não é uma cópia válida deste planeador.");
        if (!window.confirm("A importação vai substituir os dados atuais. Deseja continuar?")) return;
        state.data = {
          version: 1, weddingDate: parsed.weddingDate || "2028-06-24",
          tasks: parsed.tasks, expenses: parsed.expenses, guests: parsed.guests,
          vendors: parsed.vendors, photographers: parsed.photographers || [],
          comparisonWeights: { ...DEFAULT_COMPARISON_WEIGHTS, ...(parsed.comparisonWeights || {}) },
          tables: parsed.tables, messages: parsed.messages
        };
        saveData();
        render();
        showToast("Cópia restaurada com sucesso.");
      } catch (error) {
        showToast(`Não foi possível importar a cópia: ${error.message}`, true);
      }
    };
    reader.onerror = () => showToast("Não foi possível ler o ficheiro selecionado.", true);
    reader.readAsText(file);
  }

  function worksheetRows(headers, items, mapper) {
    return [headers, ...items.map(mapper)];
  }

  function exportXlsx() {
    if (!window.XLSX) {
      showToast("A exportação Excel precisa de uma ligação à internet para carregar a biblioteca. Tente novamente quando estiver online.", true);
      return;
    }
    const data = state.data;
    const book = XLSX.utils.book_new();
    const sheets = [
      ["Resumo", [
        ["Planeamento de casamento — Carolina & Luiz"],
        ["Data do casamento", "24/06/2028"],
        ["Data de exportação", new Date().toLocaleDateString("pt-PT")],
        ["Tarefas concluídas", data.tasks.filter(item => item.status === "Concluída").length],
        ["Total de tarefas", data.tasks.length],
        ["Convidados confirmados", data.guests.filter(item => item.status === "Confirmado").length],
        ["Orçamento previsto (€)", data.expenses.reduce((sum, item) => sum + Number(item.planned || 0), 0)],
        ["Total pago (€)", data.expenses.reduce((sum, item) => sum + Number(item.paid || 0), 0)]
      ]],
      ["Tarefas", worksheetRows(["Tarefa", "Categoria", "Prazo", "Prioridade", "Estado", "Notas"], data.tasks, x => [x.title, x.category, x.dueDate, x.priority, x.status, x.notes])],
      ["Orçamento", worksheetRows(["Despesa", "Categoria", "Fornecedor", "Previsto (€)", "Pago (€)", "Por pagar (€)", "Data", "Notas"], data.expenses, x => [x.title, x.category, x.vendor, Number(x.planned || 0), Number(x.paid || 0), Number(x.planned || 0) - Number(x.paid || 0), x.dueDate, x.notes])],
      ["Convidados", worksheetRows(["Nome", "Telefone", "E-mail", "Estado RSVP", "Adultos", "Crianças", "Restrições alimentares", "Mesa", "Notas"], data.guests, x => [x.name, x.phone, x.email, x.status, Number(x.adults || 1), Number(x.children || 0), x.dietary, tableName(x.tableId), x.notes])],
      ["Fornecedores", worksheetRows(["Fornecedor", "Serviço", "Contacto", "Telefone", "E-mail", "Valor (€)", "Estado", "Notas / contrato"], data.vendors, x => [x.name, x.category, x.contact, x.phone, x.email, Number(x.amount || 0), x.status, x.notes])],
      ["Fotógrafos", worksheetRows(["Fotógrafo", "Preço base (€)", "Deslocação (€)", "Preço total (€)", "Horas de cobertura", "Fotógrafos", "Álbum", "Vídeo", "Entrega (dias)", "Portefólio (1–5)", "Condições (1–5)", "Pontuação (0–100)", "Critérios preenchidos", "Link", "Contacto", "Notas"], photographerScores(), x => [
        x.photographer.name, Number(x.photographer.price || 0), Number(x.photographer.travelFee || 0),
        photographerTotalPrice(x.photographer), Number(x.photographer.coverageHours || 0), Number(x.photographer.teamSize || 0),
        x.photographer.album, x.photographer.video, Number(x.photographer.deliveryDays || 0),
        Number(x.photographer.portfolioRating || 0), Number(x.photographer.contractRating || 0),
        x.score ?? "", x.criteriaCount, x.photographer.portfolioUrl, x.photographer.contact, x.photographer.notes
      ])],
      ["Pesos comparação", [
        ["Critério", "Peso definido (%)", "Regra de pontuação"],
        ["Preço total", Number(data.comparisonWeights.price), "Menor preço (incluindo deslocação) pontua melhor"],
        ["Portefólio", Number(data.comparisonWeights.portfolio), "Avaliação pessoal de 1 a 5"],
        ["Cobertura", Number(data.comparisonWeights.coverage), "Mais horas e maior equipa pontuam melhor"],
        ["Serviços incluídos", Number(data.comparisonWeights.deliverables), "Álbum e vídeo incluídos"],
        ["Condições", Number(data.comparisonWeights.conditions), "Avaliação pessoal da clareza contratual de 1 a 5"]
      ]],
      ["Mesas", worksheetRows(["Mesa", "Capacidade", "Convidados atribuídos"], data.tables, table => [table.name, Number(table.capacity || 0), data.guests.filter(x => x.tableId === table.id).map(x => x.name).join(", ")])],
      ["Mensagens", worksheetRows(["Modelo", "Texto"], data.messages, x => [x.title, x.body])]
    ];
    sheets.forEach(([name, rows]) => {
      const sheet = XLSX.utils.aoa_to_sheet(rows);
      sheet["!cols"] = rows[0].map((_, index) => ({ wch: Math.min(42, Math.max(14, ...rows.slice(1, 25).map(row => String(row[index] ?? "").length + 2))) }));
      XLSX.utils.book_append_sheet(book, sheet, name);
    });
    XLSX.writeFile(book, `planeamento-casamento-${new Date().toISOString().slice(0, 10)}.xlsx`);
    showToast("Ficheiro Excel criado com sucesso.");
  }

  function saveMessage(id) {
    const message = state.data.messages.find(item => item.id === id);
    const textarea = document.querySelector(`[data-message-body="${CSS.escape(id)}"]`);
    if (!message || !textarea) return;
    message.body = textarea.value.trim();
    saveData();
  }

  async function copyMessage(id) {
    const message = state.data.messages.find(item => item.id === id);
    const textarea = document.querySelector(`[data-message-body="${CSS.escape(id)}"]`);
    const nameField = document.querySelector(`[data-message-name="${CSS.escape(id)}"]`);
    if (!message || !textarea) return;
    const text = textarea.value.replaceAll("{nome}", nameField?.value.trim() || " [nome]");
    try {
      await navigator.clipboard.writeText(text);
      showToast("Mensagem copiada. Está pronta para colar.");
    } catch (error) {
      window.prompt("Copie a mensagem abaixo:", text);
    }
  }

  root.addEventListener("input", event => {
    if (event.target.matches("[data-weight]")) {
      const { weight } = event.target.dataset;
      state.data.comparisonWeights[weight] = Number(event.target.value);
      root.querySelector(`[data-weight-value="${weight}"]`).textContent = `${event.target.value}%`;
      refreshPhotographerScores();
      return;
    }
    if (event.target.matches("[data-search]")) {
      state.search = event.target.value;
      const position = event.target.selectionStart;
      render();
      const input = root.querySelector("[data-search]");
      input?.focus();
      input?.setSelectionRange(position, position);
    }
  });

  root.addEventListener("change", event => {
    if (event.target.matches("[data-filter]")) {
      state.filter = event.target.value;
      render();
    } else if (event.target.matches("[data-weight]")) {
      saveData(false);
    }
  });

  document.addEventListener("click", event => {
    const viewLink = event.target.closest("[data-view-link]");
    if (viewLink) {
      state.view = viewLink.dataset.viewLink;
      state.search = "";
      state.filter = "all";
      render();
      return;
    }
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const { action, type, id } = button.dataset;
    if (action === "add") openForm(type);
    else if (action === "edit") openForm(type, id);
    else if (action === "delete") deleteRecord(type, id);
    else if (action === "toggle-task") toggleTask(id);
    else if (action === "close-dialog") dialog.close();
    else if (action === "export-json") exportJson();
    else if (action === "export-xlsx") exportXlsx();
    else if (action === "import-json") document.getElementById("backup-file").click();
    else if (action === "reset-data") {
      if (window.confirm("Tem a certeza? Todas as tarefas, despesas, convidados, fornecedores, propostas de fotógrafos, mesas e mensagens guardados serão apagados.")) {
        state.data = starterData();
        saveData();
        render();
      }
    } else if (action === "save-message") saveMessage(id);
    else if (action === "copy-message") copyMessage(id);
  });

  document.getElementById("record-form").addEventListener("submit", saveForm);
  document.getElementById("backup-file").addEventListener("change", event => {
    const file = event.target.files?.[0];
    if (file) importJson(file);
    event.target.value = "";
  });

  loadData();
  render();
})();

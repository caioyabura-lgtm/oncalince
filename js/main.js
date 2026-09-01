document.documentElement.classList.add("js");

(() => {
  "use strict";

  const translations = {
    en: {
      document_title: "ONÇA-LINCE · International Co-Production",
      meta_description: "ONÇA-LINCE is a digital territory for artistic research and international co-production between Brazil, Germany and future partners.",
      skip_link: "Skip to the main territory",
      home_label: "ONÇA-LINCE · return to the beginning",
      primary_nav: "Primary navigation",
      language_selector: "Language selector",
      open_menu: "Open navigation",
      close_menu: "Close navigation",
      nav_territory: "Territory",
      nav_process: "Process",
      nav_documents: "Documents",
      nav_coproduction: "Co-production",
      nav_login: "Login",
      hero_kicker: "International co-production",
      hero_question: "How do different projects of modernity transform space, body, technology and collective life?",
      hero_cta: "Become a German Co-Producer",
      stage_loading: "Loading spatial engraving",
      stage_ready: "Spatial engraving active",
      stage_error: "Spatial model unavailable · graphic fallback active",
      stage_caption: "Pointer movement reveals depth",
      stage_description: "A layered black engraving of the ONÇA-LINCE figure. Its graphic front remains legible while subtle camera movement reveals the distance between its planes.",
      process_index: "01 — A territory in development",
      process_title: "Not a finished work. A shared field in formation.",
      process_lead: "ONÇA-LINCE makes its current structure visible while leaving artistic and productive decisions open to transformation through co-production.",
      process_research_title: "Investigation",
      process_research_body: "Space, body, technology and collective life are treated as questions, not conclusions.",
      process_space_title: "Spatial engraving",
      process_space_body: "The figure remains graphic from the front; its layered construction emerges through movement.",
      process_shared_title: "Shared creation",
      process_shared_body: "The infrastructure is precise. The future of the work remains genuinely participatory.",
      pipeline_label: "Spatial model pipeline: SVG to curves, ONCA source, ONCA web, depth, GLB and Three.js",
      documents_index: "02 — Process memory",
      documents_lead: "Documents are published as coordinates in an evolving process—not as definitive versions of the work.",
      document_version: "Working Document / Version 01",
      document_open: "View document ↗",
      document_01_label: "View PDF Working Document 01, Initial Project Framework, Version 01; opens in a new tab",
      coproduction_index: "03 — An open position",
      coproduction_title: "A place is being kept open in the work.",
      coproduction_lead: "The German co-producer is invited to enter before the artistic, spatial and technological language is closed.",
      coproduction_body: "ONÇA-LINCE offers an initial framework for dialogue. Participation begins by transforming that framework—not by endorsing a completed proposal.",
      coproduction_cta_label: "Become a German Co-Producer; opens an email application",
      coproduction_note: "Entry into the co-production territory · opens your email application",
      footer_credit_lead: "Web environment developed by",
      footer_state: "Environment in development"
    },
    pt: {
      document_title: "ONÇA-LINCE · Coprodução Internacional",
      meta_description: "ONÇA-LINCE é um território digital de pesquisa artística e coprodução internacional entre Brasil, Alemanha e futuros parceiros.",
      skip_link: "Ir para o território principal",
      home_label: "ONÇA-LINCE · voltar ao início",
      primary_nav: "Navegação principal",
      language_selector: "Seletor de idiomas",
      open_menu: "Abrir navegação",
      close_menu: "Fechar navegação",
      nav_territory: "Território",
      nav_process: "Processo",
      nav_documents: "Documentos",
      nav_coproduction: "Coprodução",
      nav_login: "Login",
      hero_kicker: "Coprodução internacional",
      hero_question: "How do different projects of modernity transform space, body, technology and collective life?",
      hero_cta: "Become a German Co-Producer",
      stage_loading: "Carregando gravura espacial",
      stage_ready: "Gravura espacial ativa",
      stage_error: "Modelo espacial indisponível · fallback gráfico ativo",
      stage_caption: "O movimento do ponteiro revela a profundidade",
      stage_description: "Uma gravura preta e estratificada da figura ONÇA-LINCE. Sua leitura gráfica frontal permanece legível enquanto o movimento sutil da câmera revela a distância entre os planos.",
      process_index: "01 — Um território em desenvolvimento",
      process_title: "Não uma obra concluída. Um campo compartilhado em formação.",
      process_lead: "ONÇA-LINCE torna visível sua estrutura atual e mantém decisões artísticas e produtivas abertas à transformação pela coprodução.",
      process_research_title: "Investigação",
      process_research_body: "Espaço, corpo, tecnologia e vida coletiva são tratados como perguntas, não como conclusões.",
      process_space_title: "Gravura espacial",
      process_space_body: "A figura permanece gráfica de frente; sua construção estratificada emerge com o movimento.",
      process_shared_title: "Criação compartilhada",
      process_shared_body: "A infraestrutura é precisa. O futuro da obra permanece genuinamente participativo.",
      pipeline_label: "Pipeline do modelo espacial: SVG para curvas, fonte ONCA, ONCA web, profundidade, GLB e Three.js",
      documents_index: "02 — Memória do processo",
      documents_lead: "Os documentos são publicados como coordenadas de um processo em evolução — não como versões definitivas da obra.",
      document_version: "Documento de Trabalho / Versão 01",
      document_open: "Ver documento ↗",
      document_01_label: "Ver PDF Documento de Trabalho 01, Estrutura Inicial do Projeto, Versão 01; abre em nova aba",
      coproduction_index: "03 — Uma posição aberta",
      coproduction_title: "Um lugar está sendo mantido aberto na obra.",
      coproduction_lead: "O coprodutor alemão é convidado a entrar antes que a linguagem artística, espacial e tecnológica esteja fechada.",
      coproduction_body: "ONÇA-LINCE oferece uma estrutura inicial para o diálogo. Participar começa por transformar essa estrutura — não por endossar uma proposta concluída.",
      coproduction_cta_label: "Become a German Co-Producer; abre uma mensagem de e-mail",
      coproduction_note: "Entrada no território de coprodução · abre seu aplicativo de e-mail",
      footer_credit_lead: "Ambiente web desenvolvido por",
      footer_state: "Ambiente em desenvolvimento"
    },
    de: {
      document_title: "ONÇA-LINCE · Internationale Koproduktion",
      meta_description: "ONÇA-LINCE ist ein digitaler Raum für künstlerische Forschung und internationale Koproduktion zwischen Brasilien, Deutschland und zukünftigen Partnern.",
      skip_link: "Zum digitalen Hauptraum springen",
      home_label: "ONÇA-LINCE · zum Anfang",
      primary_nav: "Hauptnavigation",
      language_selector: "Sprachauswahl",
      open_menu: "Navigation öffnen",
      close_menu: "Navigation schließen",
      nav_territory: "Territorium",
      nav_process: "Prozess",
      nav_documents: "Dokumente",
      nav_coproduction: "Koproduktion",
      nav_login: "Login",
      hero_kicker: "Internationale Koproduktion",
      hero_question: "How do different projects of modernity transform space, body, technology and collective life?",
      hero_cta: "Become a German Co-Producer",
      stage_loading: "Räumliche Gravur wird geladen",
      stage_ready: "Räumliche Gravur aktiv",
      stage_error: "Raummodell nicht verfügbar · grafische Alternative aktiv",
      stage_caption: "Zeigerbewegung macht Tiefe sichtbar",
      stage_description: "Eine geschichtete schwarze Gravur der ONÇA-LINCE-Figur. Ihre frontale grafische Lesbarkeit bleibt erhalten, während eine subtile Kamerabewegung den Abstand zwischen den Ebenen sichtbar macht.",
      process_index: "01 — Ein Raum in Entwicklung",
      process_title: "Kein abgeschlossenes Werk. Ein gemeinsames Feld im Entstehen.",
      process_lead: "ONÇA-LINCE macht seine gegenwärtige Struktur sichtbar und hält künstlerische und produktionelle Entscheidungen für Veränderungen durch Koproduktion offen.",
      process_research_title: "Untersuchung",
      process_research_body: "Raum, Körper, Technologie und kollektives Leben werden als Fragen behandelt, nicht als Schlussfolgerungen.",
      process_space_title: "Räumliche Gravur",
      process_space_body: "Von vorn bleibt die Figur grafisch; ihre geschichtete Konstruktion tritt durch Bewegung hervor.",
      process_shared_title: "Gemeinsames Schaffen",
      process_shared_body: "Die Infrastruktur ist präzise. Die Zukunft des Werks bleibt wirklich partizipativ.",
      pipeline_label: "Pipeline des Raummodells: SVG zu Kurven, ONCA-Quelle, ONCA-Web, Tiefe, GLB und Three.js",
      documents_index: "02 — Prozessgedächtnis",
      documents_lead: "Dokumente werden als Koordinaten eines sich entwickelnden Prozesses veröffentlicht — nicht als endgültige Fassungen des Werks.",
      document_version: "Arbeitsdokument / Version 01",
      document_open: "Dokument ansehen ↗",
      document_01_label: "PDF Arbeitsdokument 01, Initial Project Framework, Version 01 ansehen; öffnet in einem neuen Tab",
      coproduction_index: "03 — Eine offene Position",
      coproduction_title: "Im Werk wird ein Platz offengehalten.",
      coproduction_lead: "Der deutsche Koproduktionspartner ist eingeladen einzutreten, bevor die künstlerische, räumliche und technologische Sprache abgeschlossen ist.",
      coproduction_body: "ONÇA-LINCE bietet einen ersten Rahmen für den Dialog. Beteiligung beginnt mit der Veränderung dieses Rahmens — nicht mit der Bestätigung eines fertigen Vorschlags.",
      coproduction_cta_label: "Become a German Co-Producer; öffnet eine E-Mail-Anwendung",
      coproduction_note: "Eintritt in den Koproduktionsraum · öffnet Ihre E-Mail-Anwendung",
      footer_credit_lead: "Webumgebung entwickelt von",
      footer_state: "Umgebung in Entwicklung"
    }
  };

  const supportedLanguages = Object.keys(translations);
  const header = document.querySelector("[data-site-header]");
  const nav = document.querySelector("[data-site-nav]");
  const menuButton = document.querySelector("[data-menu-toggle]");
  const stage = document.querySelector("[data-onca-stage]");
  const stageStatus = document.querySelector("#onca-status");
  let currentLanguage = "en";
  let sceneStatus = { state: "loading", progress: 0 };
  let sceneTimeout;

  function dictionary() {
    return translations[currentLanguage] || translations.en;
  }

  function renderSceneStatus() {
    if (!stage || !stageStatus) return;
    const dict = dictionary();
    stage.dataset.state = sceneStatus.state;

    if (sceneStatus.state === "ready") {
      stageStatus.textContent = dict.stage_ready;
      return;
    }

    if (sceneStatus.state === "error") {
      stageStatus.textContent = dict.stage_error;
      return;
    }

    const progress = Number.isFinite(sceneStatus.progress)
      ? Math.max(0, Math.min(100, Math.round(sceneStatus.progress)))
      : 0;
    stageStatus.textContent = `${dict.stage_loading} — ${progress}%`;
  }

  function updateMenuLabel() {
    if (!menuButton) return;
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    menuButton.setAttribute("aria-label", dictionary()[isOpen ? "close_menu" : "open_menu"]);
  }

  function setLanguage(language) {
    const nextLanguage = supportedLanguages.includes(language) ? language : "en";
    currentLanguage = nextLanguage;
    const dict = dictionary();

    document.documentElement.lang = nextLanguage === "pt" ? "pt-BR" : nextLanguage;
    document.title = dict.document_title;

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = dict[element.dataset.i18n];
      if (value !== undefined) element.textContent = value;
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
      const value = dict[element.dataset.i18nAriaLabel];
      if (value !== undefined) element.setAttribute("aria-label", value);
    });

    document.querySelectorAll("[data-i18n-content]").forEach((element) => {
      const value = dict[element.dataset.i18nContent];
      if (value !== undefined) element.setAttribute("content", value);
    });

    document.querySelectorAll("[data-lang]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.lang === nextLanguage));
    });

    try {
      localStorage.setItem("onca_lince_language", nextLanguage);
      localStorage.setItem("oncalince_lang", nextLanguage);
    } catch (_error) {
      // The language remains usable when storage is blocked.
    }

    renderSceneStatus();
    updateMenuLabel();
  }

  function preferredLanguage() {
    try {
      const stored = localStorage.getItem("onca_lince_language") || localStorage.getItem("oncalince_lang");
      if (supportedLanguages.includes(stored)) return stored;
    } catch (_error) {
      // Fall back to the browser language.
    }

    const browserLanguage = (navigator.language || "en").slice(0, 2).toLowerCase();
    return supportedLanguages.includes(browserLanguage) ? browserLanguage : "en";
  }

  function closeMenu({ restoreFocus = false } = {}) {
    if (!nav || !menuButton || !header) return;
    nav.classList.remove("is-open");
    header.classList.remove("is-menu-open");
    document.body.classList.remove("menu-open");
    menuButton.setAttribute("aria-expanded", "false");
    updateMenuLabel();
    if (restoreFocus) menuButton.focus();
  }

  function openMenu() {
    if (!nav || !menuButton || !header) return;
    nav.classList.add("is-open");
    header.classList.add("is-menu-open");
    document.body.classList.add("menu-open");
    menuButton.setAttribute("aria-expanded", "true");
    updateMenuLabel();
    nav.querySelector("a")?.focus();
  }

  function updateHeader() {
    header?.classList.toggle("is-scrolled", window.scrollY > 18);
  }

  function armSceneTimeout() {
    window.clearTimeout(sceneTimeout);
    sceneTimeout = window.setTimeout(() => {
      if (sceneStatus.state !== "loading") return;
      sceneStatus = { state: "error", progress: sceneStatus.progress };
      renderSceneStatus();
    }, 30000);
  }

  document.querySelectorAll("[data-lang]").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.lang));
  });

  menuButton?.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    if (isOpen) closeMenu();
    else openMenu();
  });

  nav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton?.getAttribute("aria-expanded") === "true") {
      closeMenu({ restoreFocus: true });
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1120) closeMenu();
  }, { passive: true });

  window.addEventListener("scroll", updateHeader, { passive: true });

  window.addEventListener("onca:status", (event) => {
    const detail = event.detail || {};
    if (!["loading", "ready", "error"].includes(detail.state)) return;
    sceneStatus = {
      state: detail.state,
      progress: Number.isFinite(detail.progress) ? detail.progress : sceneStatus.progress
    };
    renderSceneStatus();
    if (detail.state === "loading") armSceneTimeout();
    else window.clearTimeout(sceneTimeout);
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealElements = document.querySelectorAll(".reveal");

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8%", threshold: .08 });

    revealElements.forEach((element) => revealObserver.observe(element));
  }

  setLanguage(preferredLanguage());
  updateHeader();
  renderSceneStatus();
  armSceneTimeout();

  window.addEventListener("pagehide", () => window.clearTimeout(sceneTimeout), { once: true });
})();

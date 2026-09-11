const NUCLEI = Object.freeze([
  {
    id: 'belo-horizonte',
    short: 'BH',
    code: '001',
    city: 'Belo Horizonte',
    role: 'Território',
    people: [],
    accent: '#FC9000',
    href: '#belo-horizonte'
  },
  {
    id: 'goiania',
    short: 'GO',
    code: '002',
    city: 'Goiânia',
    role: 'Território',
    people: [],
    accent: '#61DF00',
    href: '#goiania'
  },
  {
    id: 'anapolis',
    short: 'AN',
    code: '003',
    city: 'Anápolis',
    role: 'Território',
    people: [],
    accent: '#E30041',
    href: '#anapolis'
  },
  {
    id: 'lisboa',
    short: 'LX',
    code: '004',
    city: 'Lisboa',
    role: 'Território',
    people: [],
    accent: '#065EA2',
    href: '#lisboa'
  },
  { id: 'berlim', short: 'BE', code: '005', city: 'Berlim', role: 'Território', people: [], accent: '#BAC5CE', href: '#berlim' },
  { id: 'acores', short: 'AZ', code: '006', city: 'Açores', role: 'Território', people: [], accent: '#033A64', href: '#acores' }
]);

window.NUCLEI = NUCLEI;

const territorySections = [...document.querySelectorAll('[data-territory]')];
const territoryNavList = document.querySelector('.territory-nav-inner > div');
let territoryLinks = [...document.querySelectorAll('[data-territory-link]')];
let highlightTimer = 0;

function registerNucleusData() {
  NUCLEI.forEach((nucleus) => {
    const section = territorySections.find((item) => item.id === nucleus.id);
    const stamp = document.querySelector(`[data-stamp-for="${nucleus.id}"]`);
    let link = territoryLinks.find((item) => item.dataset.territoryLink === nucleus.id);

    if (!link && territoryNavList && section) {
      link = document.createElement('a');
      link.href = nucleus.href;
      link.dataset.territoryLink = nucleus.id;
      link.innerHTML = `<b>${nucleus.code.slice(-2)}</b> ${nucleus.short}`;
      territoryNavList.append(link);
    }

    [section, stamp].forEach((element) => {
      if (!element) return;
      element.style.setProperty('--accent', nucleus.accent);
      element.dataset.nucleusCode = nucleus.code;
      element.dataset.nucleusCity = nucleus.city;
      element.dataset.nucleusRole = nucleus.role;
      element.dataset.nucleusPeople = nucleus.people.join(', ');
    });
  });

  territoryLinks = [...document.querySelectorAll('[data-territory-link]')];
}

function setActiveTerritory(id) {
  territoryLinks.forEach((link) => {
    const active = link.dataset.territoryLink === id;
    link.classList.toggle('is-active', active);
    if (active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function highlightHashTarget({ ensurePosition = false } = {}) {
  const hashId = decodeURIComponent(window.location.hash.slice(1));
  const id = hashId === 'sao-miguel' ? 'acores' : hashId;
  const target = territorySections.find((section) => section.id === id);
  const stamp = document.querySelector(`[data-stamp-for="${id}"]`);
  if (!target) return;

  window.clearTimeout(highlightTimer);
  document.querySelectorAll('.anchor-highlight').forEach((element) => element.classList.remove('anchor-highlight'));
  setActiveTerritory(id);

  window.requestAnimationFrame(() => {
    if (ensurePosition) {
      const root = document.documentElement;
      const previousBehavior = root.style.scrollBehavior;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - 124;
      root.style.scrollBehavior = 'auto';
      window.scrollTo(0, Math.max(0, targetTop));
      window.requestAnimationFrame(() => { root.style.scrollBehavior = previousBehavior; });
    }

    target.classList.add('anchor-highlight');
    if (stamp) stamp.classList.add('anchor-highlight');
    highlightTimer = window.setTimeout(() => {
      target.classList.remove('anchor-highlight');
      if (stamp) stamp.classList.remove('anchor-highlight');
    }, 2000);
  });
}

registerNucleusData();

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActiveTerritory(visible.target.id);
  }, {
    rootMargin: '-27% 0px -58% 0px',
    threshold: [0.01, 0.12, 0.3]
  });

  territorySections.forEach((section) => observer.observe(section));
} else if (territorySections[0]) {
  setActiveTerritory(territorySections[0].id);
}

window.addEventListener('hashchange', () => highlightHashTarget({ ensurePosition: true }));
window.addEventListener('pageshow', () => {
  window.setTimeout(() => highlightHashTarget({ ensurePosition: true }), 0);
}, { once: true });

// O conteúdo institucional permanece semântico no HTML. Esta estrutura concentra
// metadados e comportamentos repetidos, permitindo incorporar um quinto território sem
// reescrever a navegação, o observador ou o sistema de destaque.

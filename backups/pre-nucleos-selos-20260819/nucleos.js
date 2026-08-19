const territorySections = [...document.querySelectorAll('[data-territory]')];
const territoryLinks = [...document.querySelectorAll('[data-territory-link]')];
let highlightTimer = 0;

function setActiveTerritory(id) {
  territoryLinks.forEach((link) => {
    const active = link.dataset.territoryLink === id;
    link.classList.toggle('is-active', active);
    if (active) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

function highlightHashTarget({ ensurePosition = false } = {}) {
  const id = decodeURIComponent(window.location.hash.slice(1));
  const target = territorySections.find((section) => section.id === id);
  if (!target) return;

  window.clearTimeout(highlightTimer);
  territorySections.forEach((section) => section.classList.remove('anchor-highlight'));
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
    highlightTimer = window.setTimeout(() => target.classList.remove('anchor-highlight'), 1900);
  });
}

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (visible) setActiveTerritory(visible.target.id);
  }, {
    rootMargin: '-28% 0px -58% 0px',
    threshold: [0.01, 0.15, 0.35]
  });

  territorySections.forEach((section) => observer.observe(section));
} else if (territorySections[0]) {
  setActiveTerritory(territorySections[0].id);
}

window.addEventListener('hashchange', () => highlightHashTarget({ ensurePosition: true }));
window.addEventListener('load', () => {
  window.setTimeout(() => highlightHashTarget({ ensurePosition: true }), 0);
}, { once: true });

// FUTURO:
// participantes, competências, equipamentos, espaços, produções, parceiros e status
// poderão vir do banco de dados. O conteúdo institucional principal deve continuar
// indexável, semântico e acessível no HTML.

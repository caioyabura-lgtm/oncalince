(function () {
  async function ensureSession() {
    try {
      const response = await fetch('/api/session', { credentials: 'same-origin' });
      if (!response.ok) throw new Error('Unauthenticated');
    } catch (_error) {
      window.location.replace('index.html');
    }
  }

  async function logout() {
    try {
      await fetch('/api/logout', {
        method: 'POST',
        credentials: 'same-origin'
      });
    } finally {
      try {
        localStorage.clear();
        sessionStorage.clear();
      } catch (_error) {
        // Storage can be unavailable in hardened browser modes.
      }
      window.location.replace('index.html');
    }
  }

  function addLogoutButton() {
    if (document.querySelector('[data-auth-logout]')) return;
    document.querySelector('#login-open')?.remove();

    if (!document.querySelector('#auth-logout-style')) {
      const style = document.createElement('style');
      style.id = 'auth-logout-style';
      style.textContent = `
        .auth-logout {
          min-height: 34px;
          padding: 8px 12px;
          border: 1px solid rgba(255, 171, 59, .55);
          background: transparent;
          color: #ffab3b;
          cursor: pointer;
          font: 800 .62rem "Arial Narrow", "Helvetica Neue", Arial, sans-serif;
          letter-spacing: .14em;
          text-transform: uppercase;
        }
        .auth-logout:hover,
        .auth-logout:focus-visible {
          background: #ffab3b;
          color: #17120f;
          outline: none;
        }
      `;
      document.head.append(style);
    }

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'auth-logout';
    button.dataset.authLogout = 'true';
    button.textContent = 'Sair';
    button.addEventListener('click', logout);

    const target =
      document.querySelector('.portal-navigation') ||
      document.querySelector('.site-nav') ||
      document.querySelector('.panel-header') ||
      document.body;

    target.append(button);
  }

  ensureSession();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', addLogoutButton, { once: true });
  } else {
    addLogoutButton();
  }
})();

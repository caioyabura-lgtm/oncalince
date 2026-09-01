const crypto = require('node:crypto');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const sessionTtlMs = Number(process.env.SESSION_TTL_MS || 1000 * 60 * 60 * 8);
const password = process.env.LAB_ADMIN_PASSWORD;
const passwordHash = process.env.LAB_ADMIN_PASSWORD_SHA256;
const sessions = new Map();

const publicPaths = new Set([
  '/',
  '/index.html',
  '/login.css',
  '/login.js',
  '/api/login',
  '/api/session',
  '/api/logout'
]);

const mimeTypes = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.pdf', 'application/pdf'],
  ['.md', 'text/markdown; charset=utf-8'],
  ['.txt', 'text/plain; charset=utf-8']
]);

if (!password && !passwordHash) {
  console.error('Configure LAB_ADMIN_PASSWORD or LAB_ADMIN_PASSWORD_SHA256 before starting the protected site.');
  process.exit(1);
}

function parseCookies(header = '') {
  return Object.fromEntries(
    header
      .split(';')
      .map((cookie) => cookie.trim().split('='))
      .filter(([key, value]) => key && value)
      .map(([key, value]) => [key, decodeURIComponent(value)])
  );
}

function timingSafeEqualText(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  if (leftBuffer.length !== rightBuffer.length) return false;
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function isValidPassword(candidate) {
  if (typeof candidate !== 'string') return false;

  if (passwordHash) {
    const candidateHash = crypto.createHash('sha256').update(candidate).digest('hex');
    return timingSafeEqualText(candidateHash, passwordHash);
  }

  return timingSafeEqualText(candidate, password);
}

function createSession() {
  const token = crypto.randomBytes(32).toString('base64url');
  sessions.set(token, Date.now() + sessionTtlMs);
  return token;
}

function getSession(request) {
  const token = parseCookies(request.headers.cookie).lab_session;
  const expiresAt = token ? sessions.get(token) : null;

  if (!token || !expiresAt) return null;
  if (expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }

  sessions.set(token, Date.now() + sessionTtlMs);
  return token;
}

function send(response, status, body, headers = {}) {
  response.writeHead(status, headers);
  response.end(body);
}

function sendJson(response, status, payload, headers = {}) {
  send(response, status, JSON.stringify(payload), {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...headers
  });
}

function getCookieOptions(request, maxAge) {
  const secure = request.headers['x-forwarded-proto'] === 'https' || request.socket.encrypted;
  return `HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let body = '';
    request.on('data', (chunk) => {
      body += chunk;
      if (body.length > 2048) {
        request.destroy();
        reject(new Error('Payload too large'));
      }
    });
    request.on('end', () => {
      try {
        resolve(JSON.parse(body || '{}'));
      } catch (error) {
        reject(error);
      }
    });
    request.on('error', reject);
  });
}

function serveFile(response, requestPath) {
  const normalizedPath = requestPath === '/' ? '/index.html' : decodeURIComponent(requestPath);
  const filePath = path.normalize(path.join(root, normalizedPath));

  if (!filePath.startsWith(root)) {
    send(response, 403, 'Forbidden');
    return;
  }

  fs.stat(filePath, (statError, stat) => {
    if (statError || !stat.isFile()) {
      send(response, 404, 'Not found');
      return;
    }

    response.writeHead(200, {
      'Content-Type': mimeTypes.get(path.extname(filePath).toLowerCase()) || 'application/octet-stream',
      'Cache-Control': 'no-store'
    });
    fs.createReadStream(filePath).pipe(response);
  });
}

async function handleApi(request, response, pathname) {
  if (pathname === '/api/session') {
    const session = getSession(request);
    sendJson(response, session ? 200 : 401, { authenticated: Boolean(session) });
    return;
  }

  if (pathname === '/api/login' && request.method === 'POST') {
    try {
      const body = await readJson(request);

      if (!isValidPassword(body.password)) {
        sendJson(response, 401, { authenticated: false });
        return;
      }

      const token = createSession();
      sendJson(response, 200, { authenticated: true }, {
        'Set-Cookie': `lab_session=${encodeURIComponent(token)}; ${getCookieOptions(request, Math.floor(sessionTtlMs / 1000))}`
      });
    } catch (_error) {
      sendJson(response, 400, { error: 'Invalid request' });
    }
    return;
  }

  if (pathname === '/api/logout' && request.method === 'POST') {
    const token = parseCookies(request.headers.cookie).lab_session;
    if (token) sessions.delete(token);
    sendJson(response, 200, { authenticated: false }, {
      'Set-Cookie': `lab_session=; ${getCookieOptions(request, 0)}`
    });
    return;
  }

  sendJson(response, 404, { error: 'Not found' });
}

const server = http.createServer(async (request, response) => {
  const url = new URL(request.url, `http://${request.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  if (pathname.startsWith('/api/')) {
    await handleApi(request, response, pathname);
    return;
  }

  if (!publicPaths.has(pathname) && !getSession(request)) {
    response.writeHead(302, {
      Location: '/index.html',
      'Cache-Control': 'no-store'
    });
    response.end();
    return;
  }

  serveFile(response, pathname);
});

server.listen(port, () => {
  console.log(`Protected site running at http://localhost:${port}`);
});

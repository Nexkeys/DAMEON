import { createServer } from 'node:http';
import { appendFile, mkdir, readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(import.meta.url));
const staticRoot = resolve(root, 'dist');
const storePath = resolve(root, 'data/waitlist.jsonl');
const recentByIp = new Map();
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8', '.woff2': 'font/woff2'
};

async function handleWaitlist(req, res) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 4096) {
      res.writeHead(413, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'The request is too large.' }));
      return;
    }
  }

  let body;
  try { body = JSON.parse(raw || '{}'); }
  catch {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Please submit a valid form.' }));
    return;
  }

  if (typeof body.website === 'string' && body.website.trim()) {
    res.writeHead(202, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  const email = String(body.email || '').trim().toLowerCase();
  const interest = String(body.interest || 'Personal').trim().slice(0, 40);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    res.writeHead(422, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Enter a valid email address.' }));
    return;
  }

  const ip = req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const recent = (recentByIp.get(ip) || []).filter((time) => now - time < 3600000);
  if (recent.length >= 5) {
    res.writeHead(429, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Too many attempts. Please try again later.' }));
    return;
  }
  recent.push(now);
  recentByIp.set(ip, recent);

  await mkdir(resolve(root, 'data'), { recursive: true });
  let duplicate = false;
  try {
    const current = await readFile(storePath, 'utf8');
    duplicate = current.split('\n').some((line) => {
      if (!line.trim()) return false;
      try { return JSON.parse(line).email === email; } catch { return false; }
    });
  } catch {}

  if (!duplicate) {
    const record = { email, interest, createdAt: new Date().toISOString(), source: 'dameon-landing-page' };
    await appendFile(storePath, `${JSON.stringify(record)}\n`, { encoding: 'utf8', mode: 0o600 });
  }
  res.writeHead(duplicate ? 200 : 201, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ ok: true, duplicate }));
}

const server = createServer(async (req, res) => {
  if (req.url?.split('?')[0] === '/api/waitlist') {
    if (req.method !== 'POST') {
      res.writeHead(405, { Allow: 'POST', 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Method not allowed.' }));
      return;
    }
    try { await handleWaitlist(req, res); }
    catch (error) {
      console.error('Waitlist write failed:', error.message);
      if (!res.headersSent) res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'We could not save your request. Please try again.' }));
    }
    return;
  }

  let pathname = decodeURIComponent((req.url || '/').split('?')[0]);
  if (pathname === '/') pathname = '/index.html';
  const safePath = normalize(pathname).replace(/^([.][.][/\\])+/, '').replace(/^[/\\]+/, '');
  let filePath = resolve(staticRoot, safePath);
  if (!filePath.startsWith(staticRoot + sep) && filePath !== join(staticRoot, 'index.html')) {
    res.writeHead(403); res.end('Forbidden'); return;
  }
  try {
    const info = await stat(filePath);
    if (info.isDirectory()) filePath = join(filePath, 'index.html');
    const content = await readFile(filePath);
    res.writeHead(200, { 'Content-Type': types[extname(filePath)] || 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' });
    res.end(content);
  } catch {
    try {
      const content = await readFile(join(staticRoot, 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    } catch {
      res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Build the app first with npm run build.');
    }
  }
});

const port = Number(process.env.PORT || 4173);
server.listen(port, '0.0.0.0', () => console.log(`DAMEON landing page listening on http://localhost:${port}`));

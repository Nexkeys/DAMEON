import { defineConfig } from 'vite';
import { appendFile, mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';

const storePath = resolve('data/waitlist.jsonl');
const recentByIp = new Map();

async function persistWaitlistEntry(req, res) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 4096) {
      res.statusCode = 413;
      res.end(JSON.stringify({ error: 'The request is too large.' }));
      return;
    }
  }

  let body;
  try {
    body = JSON.parse(raw || '{}');
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Please submit a valid form.' }));
    return;
  }

  if (typeof body.website === 'string' && body.website.trim()) {
    res.statusCode = 202;
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  const email = String(body.email || '').trim().toLowerCase();
  const interest = String(body.interest || 'Personal').trim().slice(0, 40);
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email) || email.length > 254) {
    res.statusCode = 422;
    res.end(JSON.stringify({ error: 'Enter a valid email address.' }));
    return;
  }

  const ip = req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const recent = (recentByIp.get(ip) || []).filter((time) => now - time < 60 * 60 * 1000);
  if (recent.length >= 5) {
    res.statusCode = 429;
    res.end(JSON.stringify({ error: 'Too many attempts. Please try again later.' }));
    return;
  }
  recent.push(now);
  recentByIp.set(ip, recent);

  await mkdir(dirname(storePath), { recursive: true });
  let alreadyExists = false;
  try {
    const existing = await readFile(storePath, 'utf8');
    alreadyExists = existing.split('\n').some((line) => {
      if (!line.trim()) return false;
      try { return JSON.parse(line).email === email; } catch { return false; }
    });
  } catch {
    // No store exists yet. The first submission will create it.
  }

  if (alreadyExists) {
    res.statusCode = 200;
    res.end(JSON.stringify({ ok: true, duplicate: true }));
    return;
  }

  const record = { email, interest, createdAt: new Date().toISOString(), source: 'dameon-landing-page' };
  await appendFile(storePath, `${JSON.stringify(record)}\n`, { encoding: 'utf8', mode: 0o600 });
  res.statusCode = 201;
  res.end(JSON.stringify({ ok: true }));
}

function waitlistPlugin() {
  return {
    name: 'dameon-waitlist-endpoint',
    configureServer(server) {
      server.middlewares.use('/api/waitlist', (req, res, next) => {
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.setHeader('Allow', 'POST');
          res.end('Method not allowed');
          return;
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        persistWaitlistEntry(req, res).catch((error) => {
          console.error('Waitlist write failed:', error.message);
          if (!res.headersSent) res.statusCode = 500;
          res.end(JSON.stringify({ error: 'We could not save your request. Please try again.' }));
        });
      });
    }
  };
}

export default defineConfig({
  plugins: [react({ jsxRuntime: 'classic' }), waitlistPlugin()],
  server: { host: '0.0.0.0', port: 5173 },
  preview: { host: '0.0.0.0', port: 4173 },
  build: { outDir: 'dist', assetsDir: 'assets', sourcemap: false }
});

import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
const root = process.cwd();
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'};
const server = createServer(async (req,res) => {
  if (req.url?.startsWith('/api/waitlist')) {res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'The waitlist endpoint is available after deployment to Vercel.'}));return;}
  try {
    let pathname = decodeURIComponent((req.url || '/').split('?')[0]);
    if (pathname === '/') pathname = '/index.html';
    const publicPath = pathname.startsWith('/assets/') || pathname === '/favicon.svg';
    const file = normalize(join(root, publicPath ? 'public' : '.', pathname.replace(/^\//, '')));
    if (!file.startsWith(root)) throw new Error('Invalid path');
    const info = await stat(file);
    if (!info.isFile()) throw new Error('Not a file');
    const body = await readFile(file);
    res.writeHead(200, {'Content-Type':types[extname(file)] || 'application/octet-stream'});
    res.end(body);
  } catch {res.writeHead(404,{'Content-Type':'text/plain'});res.end('Not found');}
});
const port = Number(process.env.PORT || 4173);
server.listen(port, '0.0.0.0', () => console.log(`DAMEON preview: http://localhost:${port}`));

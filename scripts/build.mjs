import { cp, mkdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = resolve(process.cwd());
const out = resolve(root, 'dist');
await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
for (const file of ['index.html', 'styles.css', 'app.js', 'favicon.svg']) {
  await cp(resolve(root, file === 'favicon.svg' ? 'public/favicon.svg' : file), resolve(out, file));
}
await cp(resolve(root, 'public/assets'), resolve(out, 'assets'), { recursive: true });
console.log('DAMEON static site built in dist/.');

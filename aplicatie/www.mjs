// Copies the game into www/: index.html and exactly the scripts it names. The game itself is not changed.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), src = path.join(here, '..'), out = path.join(here, 'www');
const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8'), files = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/g)].map(m => m[1]);
if (!files.length || files.some(f => !/^[\w.]+$/.test(f))) throw new Error('unexpected scripts: ' + files);
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
for (const f of ['index.html', ...files]) fs.copyFileSync(path.join(src, f), path.join(out, f));
console.log(files.length + ' scripts copied into www');

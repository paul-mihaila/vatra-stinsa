// Builds the password-locked copy of the game: site/index.html (the gate) and site/game-<hash>.bin (the game, packed and encrypted).
// Use: VS_PASS='...' node build.mjs      The password is never written to disk.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { webcrypto as C } from 'node:crypto'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), src = [path.join(here, '..'), path.join(here, '../vatra-stinsa')].find(d => fs.existsSync(path.join(d, 'world.js'))), out = path.join(here, 'site'), pass = (process.env.VS_PASS || '').trim(), ROUNDS = 1000000;
if (!pass) throw new Error('VS_PASS is empty');
let n = 0; const html = fs.readFileSync(path.join(src, 'index.html'), 'utf8').replace(/<script src="([\w.]+)"><\/script>/g, (_, f) => { n++; return '<script>' + fs.readFileSync(path.join(src, f), 'utf8').replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--') + '\n</script>'; });
if (/<script\b[^>]*\bsrc\s*=/i.test(html.replace(/<script>[\s\S]*?<\/script>/g, ''))) throw new Error('a script was not packed');
fs.mkdirSync(out, { recursive: true });
// the salt stays the same between builds, so a phone that has the password once is not asked again after an update
const sf = path.join(here, 'salt.bin'); if (!fs.existsSync(sf)) fs.writeFileSync(sf, C.getRandomValues(new Uint8Array(16)));
const salt = fs.readFileSync(sf), iv = C.getRandomValues(new Uint8Array(12)), base = await C.subtle.importKey('raw', new TextEncoder().encode(pass), 'PBKDF2', false, ['deriveKey']);
const key = await C.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ROUNDS }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const box = Buffer.from(await C.subtle.encrypt({ name: 'AES-GCM', iv }, key, zlib.gzipSync(html, { level: 9 }))); const bin = Buffer.concat([salt, iv, box]), sum = Buffer.from(await C.subtle.digest('SHA-256', bin)).toString('hex'), name = 'game-' + sum.slice(0, 12) + '.bin';
for (const f of fs.readdirSync(out)) if (/^game.*\.bin$/.test(f)) fs.unlinkSync(path.join(out, f)); fs.writeFileSync(path.join(out, name), bin);
fs.writeFileSync(path.join(out, 'index.html'), fs.readFileSync(path.join(here, 'gate.html'), 'utf8').replace('__ROUNDS__', ROUNDS).replace('__BIN__', name).replace('__SUM__', sum).replace(/__(SAT|FOC2?|FUM)__/g, (_, k) => 'data:image/webp;base64,' + fs.readFileSync(path.join(here, 'art', k.toLowerCase() + '.webp'), 'base64'))); fs.writeFileSync(path.join(out, '.nojekyll'), '');
console.log(n + ' scripts, ' + name + ' ' + (bin.length / 1024 | 0) + ' KB');

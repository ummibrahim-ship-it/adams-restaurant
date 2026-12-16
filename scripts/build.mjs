/**
 * Build: copies site/ to dist/, fills {{v}} (cache version) and {{url}},
 * then packs everything into worker/files.generated.js for a single-file deploy.
 *   npm run build      npm run deploy
 */
import { readFile, writeFile, readdir, rm, cp, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'site'), DIST = path.join(ROOT, 'dist');
const URL = 'https://adams-restaurant.abdulrahmanalisalat.workers.dev';
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };

async function walk(d) { const o = []; for (const e of await readdir(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? o.push(...await walk(p)) : o.push(p); } return o; }

await rm(DIST, { recursive: true, force: true });
await mkdir(DIST, { recursive: true });
await cp(SITE, DIST, { recursive: true });
const v = createHash('md5').update(await readFile(path.join(SITE, 'css/styles.css'))).update(await readFile(path.join(SITE, 'js/main.js'))).update(await readFile(path.join(ROOT, 'data/menu.json'))).digest('hex').slice(0, 8);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
// Menu: rendered from data/menu.json (edit prices and dishes there)
const menu = JSON.parse(await readFile(path.join(ROOT, 'data/menu.json'), 'utf8'));
const { photos } = JSON.parse(await readFile(path.join(ROOT, 'data/photos.json'), 'utf8'));
// Unsplash photo URL at a given size (Unsplash's CDN resizes and serves WebP/AVIF automatically)
const ph = (key, w, h = w) => {
  if (!photos[key]) throw new Error('No photo for: ' + key);
  return `${photos[key].raw}&w=${w}&h=${h}&fit=crop&auto=format&q=70`;
};
const imgTag = (key, w, h, cls, extra = '') =>
  `<img${cls ? ` class="${cls}"` : ''} src="${esc(ph(key, w, h))}" srcset="${esc(ph(key, w * 2, h * 2))} 2x" width="${w}" height="${h}" alt="${esc(photos[key].alt || '')}"${extra}>`;
// Wide photo for full-width bands: the browser picks the size that fits the screen
const wideTag = (key) => {
  const p = photos[key]; if (!p) throw new Error('No photo for: ' + key);
  const u = (w) => `${p.raw}&w=${w}&auto=format&fit=max&q=65`;
  return `<img src="${esc(u(1280))}" srcset="${[640, 960, 1280, 1800, 2400].map((w) => esc(u(w)) + ' ' + w + 'w').join(', ')}" sizes="100vw" width="1600" height="1000" alt="${esc(p.alt || '')}" loading="lazy" decoding="async">`;
};
const ksh = (n) => 'KSh ' + n.toLocaleString('en-US');
const tagClass = { Veg: ' tag--veg', Popular: ' tag--hot', New: ' tag--new' };
const ids = new Set();
const menuTabs = menu.categories.map((c, i) =>
  `      <button role="tab" id="t-${c.id}" aria-controls="p-${c.id}" aria-selected="${i === 0}"${i ? ' tabindex="-1"' : ''}>${esc(c.name)}</button>`).join('\n');
const menuPanels = menu.categories.map((c) => `      <div class="panel" role="tabpanel" id="p-${c.id}" aria-labelledby="t-${c.id}">
        <h3 class="panel__title">${esc(c.name)}</h3>
        <ul class="items">
${c.items.map((it) => {
  if (ids.has(it.id)) throw new Error('Duplicate menu id: ' + it.id);
  ids.add(it.id);
  return `          <li class="item" data-item="${esc(it.id)}" data-name="${esc(it.name)}" data-price="${it.price}" data-img="${esc(ph(it.id, 96))}">
            <div class="item__img">${imgTag(it.id, 96, 96, '', ' loading="lazy" decoding="async"')}<span class="item__qty" data-qty hidden></span></div>
            <div class="item__body">
              <h4>${esc(it.name)}${it.tag ? ` <em class="tag${tagClass[it.tag] || ''}">${esc(it.tag)}</em>` : ''}</h4>
              <p>${esc(it.desc)}</p>
              <div class="item__foot"><span class="item__price">${ksh(it.price)}</span><button class="add" type="button" data-add="${esc(it.id)}">Add<span class="sr"> ${esc(it.name)} to order</span></button></div>
            </div>
          </li>`;
}).join('\n')}
        </ul>
      </div>`).join('\n');
const utm = '?utm_source=pixel_protocol_photos&utm_medium=referral';
const seen = new Set();
const credits = Object.values(photos).filter((p) => !seen.has(p.user) && seen.add(p.user))
  .map((p) => `<a href="${esc(p.ulink + utm)}" target="_blank" rel="noopener">${esc(p.user)}</a>`).join(', ');
const deliveryOptions = menu.delivery.areas.map((a) =>
  `            <option value="${esc(a.name)}" data-fee="${a.fee}">${esc(a.name)} · ${ksh(a.fee)}</option>`).join('\n');

const html = (await readFile(path.join(SITE, 'index.html'), 'utf8'))
  .replace(/\{\{photo:([a-z0-9-]+):(\d+)x(\d+):?([a-z0-9_ -]*)\}\}/g, (_, k, w, h, cls) => imgTag(k, +w, +h, cls.trim(), k === 'hero' ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'))
  .replace(/\{\{photo_wide:([a-z0-9-]+)\}\}/g, (_, k) => wideTag(k))
  .replace('{{photo_credits}}', credits)
  .replace('{{menu_tabs}}', menuTabs).replace('{{menu_panels}}', menuPanels).replace('{{delivery_options}}', deliveryOptions)
  .replaceAll('{{v}}', v).replaceAll('{{url}}', URL);
for (const m of html.matchAll(/data-add="([^"]+)"/g)) if (!ids.has(m[1])) throw new Error('Button adds unknown menu id: ' + m[1]);
await writeFile(path.join(DIST, 'index.html'), html);
await writeFile(path.join(DIST, 'robots.txt'), 'User-agent: *\nDisallow:\n');

const files = {};
for (const f of await walk(DIST)) {
  const rel = '/' + path.relative(DIST, f).split(path.sep).join('/');
  const buf = await readFile(f);
  files[rel] = { type: TYPES[path.extname(f)] || 'application/octet-stream', etag: '"' + createHash('md5').update(buf).digest('hex').slice(0, 16) + '"', b64: buf.toString('base64') };
}
await writeFile(path.join(ROOT, 'worker/files.generated.js'), '// AUTO-GENERATED by scripts/build.mjs\nexport default ' + JSON.stringify(files) + ';\n');
console.log(`Built ${Object.keys(files).length} files (v ${v})`);

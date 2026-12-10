#!/usr/bin/env node
/* Renders every drawing of a unit to PNG contact sheets for a visual check (macOS: qlmanage + ImageMagick).
   Usage: node tools/render-unit.js <unitId> [outDir]
   Fonts are approximations of the site's (Fira Sans / Fira Sans Extra Condensed), so allow a little slack on text width. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), { execFileSync } = require('child_process');
const id = process.argv[2];
if (!id) { console.error('usage: node tools/render-unit.js <unitId> [outDir]'); process.exit(2); }
const out = path.resolve(process.argv[3] || path.join(require('os').tmpdir(), `render-${id}`));
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'svg'), { recursive: true });
const root = path.join(__dirname, '..', 'assets');
const ctx = { console, Math, JSON }; ctx.window = ctx; ctx.matchMedia = () => ({ matches: false });
vm.createContext(ctx);
for (const f of ['core.js', `units/${id}.js`]) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const U = ctx.F7.units[id], meta = ctx.F7.META.find(m => m.id === id);
const css = `text{font:500 14px 'Fira Sans','Helvetica Neue',Helvetica,sans-serif;fill:#111;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}
.b{font-weight:800}.s{font-size:13px}.big{font:800 24px 'Fira Sans Extra Condensed','Avenir Next Condensed','Helvetica Neue',sans-serif;font-stretch:condensed}
.huge{font:900 46px 'Fira Sans Extra Condensed','Avenir Next Condensed','Helvetica Neue',sans-serif;font-stretch:condensed}
.lab{font:800 13px 'Fira Sans','Helvetica Neue',sans-serif;fill:#fff;stroke:none}.labb{font:900 30px 'Fira Sans Extra Condensed','Avenir Next Condensed',sans-serif;fill:#FFD60A;stroke:none}
.red{fill:#FF3B30}.blue{fill:#2F6BFF}`;
const files = [];
function emit(name, vb, body, bg) {
  const [, , w, h] = vb.split(/\s+/).map(Number), k = 600 / w;
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${Math.round(w * k)}" height="${Math.round(h * k)}"><style>${css}</style><rect x="${vb.split(/\s+/)[0]}" y="${vb.split(/\s+/)[1]}" width="${w}" height="${h}" fill="${bg}" stroke="#bbb" stroke-width="1"/>${body}</svg>`;
  const f = path.join(out, 'svg', name + '.svg'); fs.writeFileSync(f, s); files.push(f);
}
const safe = (n, f) => { try { return f(); } catch (e) { return `<text x="10" y="30" class="b red">${n}: ${String(e.message).replace(/[<&]/g, '')}</text>`; } };
const notes = [];
emit('00-cover', U.cover.vb || '0 0 300 190', safe('cover', U.cover.fig), meta ? meta.c : '#FFD60A');
U.cards.forEach((c, i) => {
  const n = String(i + 1).padStart(2, '0') + '-' + c.id;
  if (c.type === 'law') emit(n + '-law', '0 0 120 110', safe(n, c.fig), '#FFFCF2');
  if (c.type === 'task' && c.fig) emit(n, '0 0 240 150', safe(n, c.fig), '#FFFCF2');
  if (c.type === 'sim') {
    const v = {}; c.ctl.forEach(k => { v[k.k] = k.val; });
    const T = c.T ? c.T(v) : 0;
    [['a-start', 0, false, false], ['b-mid', T / 2, true, false], ['c-end', T, false, true]].forEach(([tag, t, live, done]) => {
      if (!c.T && tag !== 'a-start') return;
      emit(`${n}-${tag}`, c.vb || '0 0 340 250', safe(n, () => c.draw({ ...v }, t, live, done)), '#FFFCF2');
      if (c.read) notes.push(`${n} ${tag}: ${safe(n, () => c.read({ ...v }, t, done, live)).replace(/<[^>]+>/g, ' | ').replace(/\s*\|\s*(\|\s*)+/g, ' | ')}`);
    });
  }
});
fs.writeFileSync(path.join(out, 'readouts.txt'), notes.join('\n') + '\n');
execFileSync('qlmanage', ['-t', '-s', '1200', '-o', path.join(out, 'svg'), ...files], { stdio: 'ignore', timeout: 120000 });
const pngs = files.map(f => f + '.png').filter(f => fs.existsSync(f));
pngs.forEach(p => execFileSync('magick', [p, '-trim', '+repage', '-resize', '560x', p]));
const per = 6, sheets = [];
for (let j = 0; j * per < pngs.length; j++) {
  const part = pngs.slice(j * per, (j + 1) * per), sh = path.join(out, `sheet-${j + 1}.png`);
  execFileSync('magick', ['montage', ...part.flatMap(p => ['-label', path.basename(p, '.svg.png'), p]), '-tile', '2x', '-geometry', '+10+10', '-font', '/System/Library/Fonts/Supplemental/Arial.ttf', '-pointsize', '18', '-background', '#e9e9e9', sh]);
  sheets.push(sh);
}
console.log(`${pngs.length}/${files.length} drawings rendered. Look at these with the Read tool:`);
sheets.forEach(s => console.log('  ' + s));
console.log('  ' + path.join(out, 'readouts.txt') + '  (sim readout chips, as text)');

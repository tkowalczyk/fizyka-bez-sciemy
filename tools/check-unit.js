#!/usr/bin/env node
/* Validates one unit file against the engine's card format.
   Usage: node tools/check-unit.js <unitId> [expectedSims] [expectedTasks]
   Exit 1 on any error; warnings don't fail. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const [id, wantSims, wantTasks] = process.argv.slice(2);
if (!id) { console.error('usage: node tools/check-unit.js <unitId> [sims] [tasks]'); process.exit(2); }
const root = path.join(__dirname, '..', 'assets');
const ctx = { console, Math, JSON, Number, String, Object, Array, Date, isFinite, parseFloat };
ctx.window = ctx; ctx.matchMedia = () => ({ matches: false });
vm.createContext(ctx);
const run = f => vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const errs = [], warns = [];
const E = (w, m) => errs.push(`${w}: ${m}`), W = (w, m) => warns.push(`${w}: ${m}`);
try { run('core.js'); run(`units/${id}.js`); } catch (e) { console.error('LOAD FAILED:', e.stack); process.exit(1); }
const U = ctx.F7.units[id];
if (!U) { console.error(`F7.unit('${id}', ...) was never called`); process.exit(1); }

const str = x => typeof x === 'string' && x.trim().length > 0;
const near = (x, v, tol) => Math.abs(x - v) <= (tol != null ? tol : Math.max(Math.abs(v) * .01, 1e-6));
const svgIds = {};
function checkSvg(where, s) {
  if (typeof s !== 'string') return E(where, `drawing returned ${typeof s}, not a string`);
  if (/NaN|undefined|Infinity|\[object /.test(s)) E(where, `drawing contains ${s.match(/NaN|undefined|Infinity|\[object /)[0]}`);
  const st = [];
  for (const m of s.matchAll(/<(\/?)([a-zA-Z][\w:-]*)([^>]*?)(\/?)>/g)) {
    const [, close, tag, , self] = m;
    if (self) continue;
    if (!close) st.push(tag);
    else if (st.pop() !== tag) { E(where, `unbalanced SVG tag </${tag}>`); return; }
  }
  if (st.length) E(where, `unclosed SVG tag <${st.pop()}>`);
  for (const m of s.matchAll(/\bid="([^"]+)"/g)) (svgIds[m[1]] = svgIds[m[1]] || new Set()).add(where.split(' ')[0]);
}
function checkText(where, s) {
  if (!str(s)) return E(where, 'missing text');
  const g = s.match(/(?<!\p{L})\p{L}+(łeś|łaś|łbyś|łabyś)(?!\p{L})/u);
  if (g) E(where, `gendered 2nd-person form "${g[0]}" (keep it neutral)`);
  const o = s.match(/Wojtu\p{L}*|Tusi\p{L}*|Tusia|Niu[ia]\p{L}*|kot(ek|ki|y)?\b|pies\b|piesek|psa\b/iu);
  if (o) E(where, `original cats/dog wording "${o[0]}"`);
  if (/\d\.\d/.test(s.replace(/<[^>]+>/g, '')) ) W(where, 'decimal point found; Polish uses a comma');
}
const call = (where, f, ...a) => { try { return f(...a); } catch (e) { E(where, `threw ${e.message}`); return ''; } };

if (!U.topics || !Object.keys(U.topics).length) E('unit', 'topics missing');
if (!U.cover || typeof U.cover.fig !== 'function') E('cover', 'cover.fig missing'); else { checkText('cover.cap', U.cover.cap); checkSvg('cover', call('cover', U.cover.fig)); }
const seen = new Set(), itemIds = new Set();
let sims = 0, num = 0, mc = 0, sw = 0, lastTopic = null;
const swTopics = new Set();
(U.cards || []).forEach((c, i) => {
  const w = `${c.id || '#' + i}`;
  if (!/^[a-z0-9-]+$/i.test(c.id || '')) E(w, 'id must be ASCII letters, digits, hyphens');
  const lc = String(c.id).toLowerCase();
  if (seen.has(lc) || ['start', 'koniec'].includes(lc) || lc.startsWith('sprawdzian-')) E(w, 'duplicate or reserved id (sprawdzian-* belongs to the Sprawdzian cards)'); seen.add(lc);
  if (!U.topics || !U.topics[c.topic]) E(w, `topic "${c.topic}" not in topics`);
  if (c.topic !== lastTopic && c.type !== 'law') W(w, 'a new topic should open with its law card');
  lastTopic = c.topic;
  if (c.type === 'law') {
    checkText(w + ' title', c.title); checkText(w + ' law', c.law); checkText(w + ' cap', c.cap);
    if (!Array.isArray(c.forms) || !c.forms.length) E(w, 'forms empty'); else if (c.forms.length > 5) W(w, 'more than 5 formulas will crowd the card');
    checkSvg(w + ' fig', call(w, c.fig));
  } else if (c.type === 'sim') {
    sims++; checkText(w + ' title', c.title); checkText(w + ' cap', c.cap);
    if (!Array.isArray(c.ctl)) return E(w, 'ctl missing');
    if (c.ctl.filter(k => k.type !== 'seg').length > 3) W(w, 'more than 3 sliders will not fit a 667px phone');
    const base = {}; c.ctl.forEach(k => { base[k.k] = k.val; });
    const variants = [base];
    c.ctl.forEach(k => {
      if (k.type === 'seg') {
        if (!Array.isArray(k.opts) || !k.opts.some(o => o[0] === k.val)) E(w, `seg ${k.k}: val not among opts`);
        (k.opts || []).forEach(o => variants.push({ ...base, [k.k]: o[0] }));
      } else {
        if (![k.min, k.max, k.step, k.val].every(Number.isFinite) || k.min > k.val || k.val > k.max || k.step <= 0) E(w, `range ${k.k}: bad min/max/step/val`);
        if (!str(k.label)) E(w, `range ${k.k}: label missing`);
        variants.push({ ...base, [k.k]: k.min }, { ...base, [k.k]: k.max });
      }
    });
    variants.forEach((v, j) => {
      const T = c.T ? call(w, c.T, v) : 0;
      if (c.T && !(Number.isFinite(T) && T >= 0)) E(w, `T(v) = ${T} for variant ${j}`);
      const ts = c.T ? [0, T / 2, T] : [0];
      ts.forEach(t => {
        const live = t > 0 && t < T, done = !!c.T && t === T;
        checkSvg(`${w} draw(v${j}, t=${+t.toFixed(2)})`, call(w, c.draw, { ...v }, t, live, done));
        if (c.read) { const r = call(w, c.read, { ...v }, t, done, live); if (typeof r !== 'string') E(w, 'read() must return a string'); else checkSvg(`${w} read`, r); }
      });
    });
  } else if (c.type === 'task') {
    checkText(w + ' title', c.title); checkText(w + ' q', c.q); checkText(w + ' hint', c.hint); checkText(w + ' sol', c.sol);
    /* nudge = 1. krok Pomocy: jedno pytanie naprowadzające, bez liczb, inne niż hint */
    if (typeof c.nudge !== 'string') E(w, 'nudge missing (step 1 of Pomoc: one guiding question)');
    else {
      checkText(w + ' nudge', c.nudge);
      if (!c.nudge.endsWith('?')) E(w, 'nudge must end with "?"');
      if (/\p{N}/u.test(c.nudge)) E(w, `nudge contains a digit "${c.nudge.match(/\p{N}/u)[0]}"`);
      if (c.nudge.length > 140) E(w, `nudge is ${c.nudge.length} chars, max 140`);
      if (c.nudge.trim() === String(c.hint).trim()) E(w, 'nudge equals hint');
      if ((c.nudge.match(/\?/g) || []).length > 1) W(w, 'nudge has more than one question');
    }
    if (typeof c.fig !== 'function') W(w, 'no figure'); else checkSvg(w + ' fig', call(w, c.fig));
    if (c.kind === 'num') {
      num++;
      if (!Number.isFinite(c.ans)) E(w, 'ans must be a number');
      if (typeof c.unit !== 'string') E(w, 'unit missing (use "" for none)');
      (c.miss || []).forEach(([x, m]) => { if (!Number.isFinite(x) || !str(m)) E(w, 'miss entries are [number, text]'); else if (near(x, c.ans, c.tol)) E(w, `miss ${x} is accepted as correct`); else checkText(w + ' miss', m); });
      if (!(c.miss || []).length) W(w, 'no targeted miss feedback');
    } else if (c.kind === 'mc') {
      mc++;
      if (!Array.isArray(c.opts) || c.opts.length < 2 || c.opts.length > 4) E(w, 'mc needs 2-4 opts');
      else {
        if (!Number.isInteger(c.ans) || c.ans < 0 || c.ans >= c.opts.length) E(w, 'mc ans index out of range');
        c.opts.forEach(o => checkText(w + ' opt', o));
        if (c.why == null) W(w, 'no per-option why feedback');
        else if (!Array.isArray(c.why) || c.why.length !== c.opts.length) E(w, 'why must have one entry per option');
        else c.why.forEach((y, j) => { if (j === c.ans ? y != null : !str(y)) E(w, `why[${j}] ${j === c.ans ? 'must be null for the right answer' : 'missing'}`); });
      }
    } else E(w, `kind must be num or mc, got ${c.kind}`);
  } else if (c.type === 'swipe') {
    swTopics.add(c.topic);
    if (!Array.isArray(c.items) || c.items.length < 3) return E(w, 'swipe needs at least 3 items');
    const tf = c.items.filter(it => it.v === true).length;
    if (tf === 0 || tf === c.items.length) W(w, 'all items have the same answer');
    c.items.forEach(it => {
      sw++;
      if (!/^[A-Za-z0-9]+$/.test(it.id || '') || itemIds.has(it.id)) E(w, `item id "${it.id}" missing, odd or duplicate`); itemIds.add(it.id);
      if (typeof it.v !== 'boolean') E(w, `item ${it.id}: v must be true/false`);
      checkText(`${w} ${it.id}.t`, it.t); checkText(`${w} ${it.id}.why`, it.why);
    });
  } else E(w, `unknown type ${c.type}`);
});
Object.keys(U.topics || {}).forEach(t => { if (!swTopics.has(t)) W('unit', `topic ${t} has no swipe round`); });

/* Sprawdzian: dokładnie jeden wariant na zadanie, ta sama fizyka, inne liczby i inne słowa niż w źródle */
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ');
const words = s => plain(s).toLowerCase().match(/\p{L}+/gu) || [];
const bigrams = s => { const w = words(s), g = new Set(); for (let i = 1; i < w.length; i++) g.add(w[i - 1] + ' ' + w[i]); return g; };
const dice = (a, b) => { const A = bigrams(a), B = bigrams(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach(x => { if (B.has(x)) n++; }); return 2 * n / (A.size + B.size); };
const runLen = (a, b) => { const A = words(a), B = words(b), row = new Array(B.length + 1).fill(0); let best = 0; for (let i = 1; i <= A.length; i++) { let dg = 0; for (let j = 1; j <= B.length; j++) { const t = row[j]; row[j] = A[i - 1] === B[j - 1] ? dg + 1 : 0; best = Math.max(best, row[j]); dg = t; } } return best; };
const nums = s => (plain(s).match(/\d+(?:[  ]\d{3})*(?:,\d+)?/g) || []).map(x => x.replace(/[  ]/g, '')).sort().join('|');
const same = (a, b) => words(a).join(' ') === words(b).join(' ');
const tasks = (U.cards || []).filter(c => c.type === 'task'), byId = new Map(tasks.map(c => [c.id, c])), nv = new Map();
const VKEYS = ['of', 'q', 'sol', 'ans', 'unit', 'tol', 'calc', 'opts'];
let vn = 0;
if (!Array.isArray(U.variants)) E('variants', 'variants list missing (one Sprawdzian variant per task)');
else U.variants.forEach((v, j) => {
  const w = `variant ${(v && v.of) || '#' + j}`;
  const c = v && byId.get(v.of);
  if (!c) return E(w, `of "${v && v.of}" is not a task id in this unit`);
  vn++; nv.set(c.id, (nv.get(c.id) || 0) + 1);
  Object.keys(v).filter(k => !VKEYS.includes(k)).forEach(k => E(w, `unknown field "${k}"`));
  checkText(w + ' q', v.q); checkText(w + ' sol', v.sol);
  if (str(v.q)) {
    if (same(v.q, c.q)) E(w, 'q is the source wording');
    const d = dice(v.q, c.q), r = runLen(v.q, c.q);
    if (d >= .4 || r >= 7) E(w, `q reuses the source wording (bigram overlap ${d.toFixed(2)}, ${r} words in a row)`);
    else if (d >= .25 || r >= 5) W(w, `q is close to the source wording (bigram overlap ${d.toFixed(2)}, ${r} words in a row)`);
    if (nums(v.q) && nums(v.q) === nums(c.q)) E(w, 'q uses the same numbers as the source');
    if (plain(v.q).length > 260) W(w, `q is ${plain(v.q).length} chars; over 260 may not fit at 375×667`);
  }
  if (str(v.sol) && plain(v.sol).length > 280) W(w, `sol is ${plain(v.sol).length} chars; over 280 may not fit at 375×667`);
  if (str(v.sol) && !/<b>[^<]+<\/b>/.test(v.sol)) W(w, 'sol has no <b>result</b>');
  if (c.kind === 'num') {
    if (v.opts != null) E(w, 'source is num: no opts');
    if (!Number.isFinite(v.ans)) E(w, 'ans must be a number');
    if (typeof v.unit !== 'string') E(w, 'unit missing (use "" for none)');
    if (v.tol != null && !(Number.isFinite(v.tol) && v.tol >= 0)) E(w, 'tol must be a number >= 0');
    if (typeof v.calc !== 'function') E(w, 'calc missing: () => arithmetic from the numbers in q');
    else { const x = call(w, v.calc); if (!Number.isFinite(x)) E(w, `calc() returned ${x}`); else if (!near(x, v.ans, Number.isFinite(v.tol) && v.tol >= 0 ? v.tol : null)) E(w, `calc() = ${+x.toPrecision(10)} but ans = ${v.ans}`); }
    if (v.ans === c.ans && v.unit === c.unit) W(w, 'same answer as the source task');
  } else {
    if (v.calc != null || v.unit != null || v.tol != null) E(w, 'source is mc: no calc/unit/tol');
    if (!Array.isArray(v.opts) || v.opts.length < 2 || v.opts.length > 4) return E(w, 'mc variant needs 2-4 opts');
    if (!Number.isInteger(v.ans) || v.ans < 0 || v.ans >= v.opts.length) E(w, 'mc ans index out of range');
    v.opts.forEach((o, k) => { checkText(`${w} opt ${k}`, o); if (str(o) && (c.opts || []).some(x => same(o, x))) E(w, `opt ${'ABCD'[k]} copies a source option`); });
    if (v.ans === c.ans) W(w, `right option is ${'ABCD'[v.ans]}, same position as in the source`);
  }
});
tasks.forEach(c => { const n = nv.get(c.id) || 0; if (n !== 1) E(c.id, `has ${n} Sprawdzian variants, needs exactly 1`); });
Object.entries(svgIds).forEach(([k, s]) => {
  if (['hhb', 'cvb'].includes(k) && id !== 'ruch') E('svg ids', `id "${k}" is taken by the home page or unit 1`);
  if (s.size > 1) W('svg ids', `id "${k}" used on several cards: ${[...s].join(', ')}`);
});
if (wantSims && sims !== +wantSims) E('unit', `expected ${wantSims} sims, found ${sims}`);
if (wantTasks && num + mc !== +wantTasks) E('unit', `expected ${wantTasks} tasks, found ${num + mc}`);

console.log(`${id}: ${(U.cards || []).length} cards, ${sims} sims, ${num + mc} tasks (${num} num, ${mc} mc), ${vn} variants, ${sw} swipe items, max ${(num + mc) * 3 + sw} pts`);
warns.forEach(m => console.log('WARN ', m));
errs.forEach(m => console.log('ERROR', m));
console.log(errs.length ? `FAIL (${errs.length} errors)` : 'OK');
process.exit(errs.length ? 1 : 0);

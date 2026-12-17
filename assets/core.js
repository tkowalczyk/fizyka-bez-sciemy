/* Umiem sam (fizyka 7 klasy): silnik feedu, stan, wspólne rysunki. Działy rejestrują się przez F7.unit(id, {...}). */
{
'use strict';
const F7 = window.F7 = { units: {} };
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = (x, d = 2) => { const p = 10 ** d; return (Math.round(x * p) / p).toLocaleString('pl-PL', { maximumFractionDigits: d }); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pick = a => a[Math.floor(Math.random() * a.length)];
/* typografia: liczba zostaje przy jednostce, jednoliterowe słowa i znak · lub × nie wiszą na końcu wiersza (tylko tekst poza tagami) */
const nb = s => String(s == null ? '' : s).split(/(<[^>]+>)/).map((p, i) => i % 2 ? p : p.replace(/([·×]) /g, '$1 ').replace(/(\d) (?=\S)/g, '$1 ').replace(/(^|[\s(„])([aiouwzAIOUWZ]) /g, '$1$2 ')).join('');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = Math.PI / 180, r1 = n => Math.round(n * 10) / 10;

F7.META = [
  { id: 'ruch', n: 1, name: 'Ruch i siły', short: 'Ruch', c: '#FFD60A' },
  { id: 'energia', n: 2, name: 'Praca, moc i energia', short: 'Energia', c: '#A794FF' },
  { id: 'cieplo', n: 3, name: 'Zjawiska cieplne', short: 'Ciepło', c: '#FF7A45' },
  { id: 'materia', n: 4, name: 'Właściwości materii', short: 'Materia', c: '#FF9FD6' },
  { id: 'cisnienie', n: 5, name: 'Ciśnienie i wypór', short: 'Ciśnienie', c: '#55B2FF' }
];
const meta = id => F7.META.find(m => m.id === id);
F7.unit = (id, def) => { F7.units[id] = def; };

/* ========== zestaw do rysowania (SVG jako tekst) ========== */
const INK = '#111', YEL = '#FFD60A', RED = '#FF3B30', BLUE = '#2F6BFF';
const MIETEK = { c: '#FFA41B', d: '#C47409' }, ZOSKA = { c: '#5EC2F2', d: '#2A88BF' };
const POSES = {
  stand: () => ({ lean: 0, ab: [10, 16], af: [-8, -2], lb: [-3, -3], lf: [4, 4] }),
  run: p => {
    const L = q => { const t = 36 * Math.sin(q); return [t, t - 30 - 20 * Math.sin(q)]; };
    const A = q => { const t = 40 * Math.sin(q); return [t, t + 75]; };
    return { lean: 14, lf: L(p), lb: L(p + Math.PI), af: A(p + Math.PI), ab: A(p) };
  },
  push: () => ({ lean: 34, ab: [80, 92], af: [74, 86], lb: [-30, -24], lf: [18, 4] }),
  pull: () => ({ lean: -24, ab: [64, 82], af: [58, 78], lb: [-4, -8], lf: [30, 14] }),
  sit: () => ({ lean: -6, ab: [30, 75], af: [20, 65], lb: [84, 8], lf: [88, 12] }),
  cheer: () => ({ lean: 0, ab: [-148, -168], af: [148, 168], lb: [-6, -4], lf: [6, 4] }),
  skate: () => ({ lean: 4, ab: [-40, -10], af: [50, 80], lb: [-14, 4], lf: [16, -4] }),
  fly: () => ({ lean: 0, ab: [-155, -170], af: [155, 170], lb: [-12, -4], lf: [12, 4] }),
  phone: () => ({ lean: 0, ab: [10, 16], af: [45, 150], lb: [-3, -3], lf: [4, 4] }),
  ride: () => ({ lean: 8, ab: [55, 75], af: [50, 70], lb: [-4, -4], lf: [6, 6] })
};
const mark = (r = 10, x = 0, y = 0, on = 1, a = YEL, b = INK) =>
  `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${on ? a : '#fff'}" stroke="${b}" stroke-width="${r1(r / 4.5)}"/>${on ? `<path d="M0 0V${-r}A${r} ${r} 0 0 1 ${r} 0ZM0 0V${r}A${r} ${r} 0 0 1 ${-r} 0Z" fill="${b}"/>` : ''}</g>`;
function dummy(o = {}) {
  const P = (POSES[o.pose] || POSES.stand)(o.ph || 0), C = o.who || MIETEK, L = 22;
  const sg = (p, a, l) => [p[0] + l * Math.sin(a * R), p[1] + l * Math.cos(a * R)];
  const reach = a => L * Math.cos(a[0] * R) + L * Math.cos(a[1] * R);
  const hip = [0, -Math.max(reach(P.lb), reach(P.lf), 10) - 3];
  const up = l => [hip[0] + l * Math.sin(P.lean * R), hip[1] - l * Math.cos(P.lean * R)];
  const sh = up(27), hd = up(45), pt = p => `${r1(p[0])} ${r1(p[1])}`;
  const limb = (p, a, l1, l2, col, foot) => {
    const k = sg(p, a[0], l1), e = sg(k, a[1], l2), d = `M${pt(p)}L${pt(k)}L${pt(e)}`;
    return `<path d="${d}" stroke="${INK}" stroke-width="12"/><path d="${d}" stroke="${col}" stroke-width="6.5"/><circle cx="${r1(k[0])}" cy="${r1(k[1])}" r="2.3" fill="${INK}"/>` +
      (foot ? `<path d="M${r1(e[0] - 1)} ${r1(e[1] + 1)}h8" stroke="${INK}" stroke-width="7"/>` : '');
  };
  const tor = `M${pt(hip)}L${pt(sh)}`, hx = r1(hd[0]), hy = r1(hd[1]);
  const fx = {
    '!': `<path d="M${hx + 19} ${hy - 30}l-2 13" stroke="${INK}" stroke-width="4.5"/><circle cx="${hx + 16}" cy="${hy - 9}" r="2.4" fill="${INK}"/>`,
    sweat: `<path d="M${hx - 17} ${hy - 16}q-6 9 0 11q6-2 0-11z" fill="#8fd3ff" stroke="${INK}" stroke-width="1.6"/>`,
    dizzy: [[-14, -22], [4, -28], [18, -18]].map(([a, b]) => `<path d="M${hx + a} ${hy + b - 5}l1.6 3.4 3.6.4-2.7 2.4.8 3.6-3.3-1.9-3.3 1.9.8-3.6-2.7-2.4 3.6-.4z" fill="${YEL}" stroke="${INK}" stroke-width="1.3"/>`).join('')
  }[o.fx] || '';
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">${limb(sh, P.ab, 17, 16, C.d)}${limb(hip, P.lb, L, L, C.d, 1)}` +
    `<path d="${tor}" stroke="${INK}" stroke-width="25"/><path d="${tor}" stroke="${C.c}" stroke-width="19"/><path d="M${pt(sh)}L${pt(hd)}" stroke="${INK}" stroke-width="7"/>` +
    `${limb(hip, P.lf, L, L, C.c, 1)}<circle cx="${hx}" cy="${hy}" r="12.5" fill="${C.c}" stroke="${INK}" stroke-width="2.6"/>${mark(5.5, r1(hx + 1), hy)}${limb(sh, P.af, 17, 16, C.c)}${fx}</g>`;
}
const put = (s, x, y, k = 1, fl = 0, rot = 0) => `<g transform="translate(${r1(x)} ${r1(y)})${rot ? ` rotate(${rot})` : ''} scale(${fl ? -k : k} ${k})">${s}</g>`;
const arrow = (x1, y1, x2, y2, col = INK, w = 4) => {
  const L = Math.hypot(x2 - x1, y2 - y1); if (L < 3) return '';
  const h = Math.min(L * .7, w * 2.2 + 7), a = Math.atan2(y2 - y1, x2 - x1), bx = x2 - h * Math.cos(a), by = y2 - h * Math.sin(a), px = -Math.sin(a) * h * .5, py = Math.cos(a) * h * .5;
  return `<line x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(bx)}" y2="${r1(by)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${r1(x2)} ${r1(y2)}L${r1(bx + px)} ${r1(by + py)}L${r1(bx - px)} ${r1(by - py)}Z" fill="${col}"/>`;
};
const tx = (x, y, s, c = '', a = 'start') => `<text x="${r1(x)}" y="${r1(y)}" class="${c}" text-anchor="${a}">${s}</text>`;
/* wymiar: strzałki zaczynają się za podpisem, żeby nie prześwitywały między słowami */
const dim = (x1, x2, y, s) => {
  const m = (x1 + x2) / 2, d = Math.sign(x2 - x1) || 1, g = Math.min(String(s).replace(/<[^>]+>/g, '').length * 4.2 + 5, Math.abs(x2 - x1) / 2 - 4);
  return arrow(m - d * g, y, x1, y, INK, 2) + arrow(m + d * g, y, x2, y, INK, 2) + tx(m, y + 5, s, 'b', 'middle');
};
const ground = (y, x1 = 0, x2 = 240) => `<path d="M${x1} ${y}H${x2}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
const wheel = (x, y, r = 7) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${INK}"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * .38)}" fill="#ddd"/>`;
const crate = (x, y, w, h, s = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${w}" height="${h}" rx="3" fill="#E3B567" stroke="${INK}" stroke-width="2.5"/><path d="M${r1(x + 5)} ${r1(y + 5)}L${r1(x + w - 5)} ${r1(y + h - 5)}M${r1(x + w - 5)} ${r1(y + 5)}L${r1(x + 5)} ${r1(y + h - 5)}" stroke="#A8732E" stroke-width="2.5"/>${s ? tx(x + w / 2, y + h / 2 + 5, s, 'b', 'middle') : ''}`;
const flag = (x, y) => `<path d="M${x} ${y}v-36" stroke="${INK}" stroke-width="2.5"/>` + [0, 1, 2, 3, 4, 5].map(i => `<rect x="${x + (i % 3) * 7}" y="${y - 36 + Math.floor(i / 3) * 7}" width="7" height="7" fill="${(i % 3 + Math.floor(i / 3)) % 2 ? '#fff' : INK}"/>`).join('') + `<rect x="${x}" y="${y - 36}" width="21" height="14" fill="none" stroke="${INK}" stroke-width="1.5"/>`;
const board = (x, y, w = 60) => `<rect x="${r1(x - w / 2)}" y="${r1(y - 7)}" width="${w}" height="6" rx="3" fill="${RED}" stroke="${INK}" stroke-width="2"/>${wheel(x - w / 2 + 10, y - 1, 4.5)}${wheel(x + w / 2 - 10, y - 1, 4.5)}`;
const car = (x, y, col = RED, k = 1, fl = 0) => put(`<path d="M-36 -8V-22Q-36 -26 -32 -26L-18 -27L-8 -40H16L28 -28L38 -26Q42 -25 42 -21V-8Z" fill="${col}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M-14 -28L-6 -37H4V-28ZM8 -28V-37H15L24 -28Z" fill="#CFEFFF" stroke="${INK}" stroke-width="2"/>${wheel(-20, -8, 8)}${wheel(24, -8, 8)}`, x, y, k, fl);
const cart = (x, y, k = 1, who) => put(`${who ? put(dummy({ pose: 'sit', who }), -4, -16, 1) : ''}<path d="M-30 -10H30L34 -30" fill="none" stroke="${INK}" stroke-width="3"/><rect x="-32" y="-22" width="56" height="14" rx="4" fill="${RED}" stroke="${INK}" stroke-width="2.5"/>${wheel(-20, -6, 7)}${wheel(16, -6, 7)}`, x, y, k);
const nice = x => { const e = 10 ** Math.floor(Math.log10(x)), m = x / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; };
function plot(o) {
  const { x, y, w, h, tm, ym } = o, X = t => x + t / tm * w, Y = v => y + h - v / ym * h, st = nice(tm / 5), sv = nice(ym / 4);
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>`;
  for (let t = st; t <= tm + 1e-9; t += st) s += `<path d="M${r1(X(t))} ${y}V${y + h}" stroke="#e3e1da"/>` + tx(X(t), y + h + 15, fmt(t, 1), 's', 'middle');
  for (let v = sv; v <= ym + 1e-9; v += sv) s += `<path d="M${x} ${r1(Y(v))}H${x + w}" stroke="#e3e1da"/>` + tx(x - 5, Y(v) + 4, fmt(v, 1), 's', 'end');
  s += `<path d="M${x} ${y - 6}V${y + h}H${x + w + 6}" fill="none" stroke="${INK}" stroke-width="2"/>` + tx(x + 5, y + 6, o.yl, 's b') + tx(x + w, y + h - 6, o.xl, 's b', 'end');
  (o.lines || []).forEach(l => { if (l.p.length > 1) s += `<polyline points="${l.p.map(([t, v]) => r1(X(t)) + ',' + r1(Y(v))).join(' ')}" fill="none" stroke="${l.c}" stroke-width="${l.w || 3.5}" stroke-linecap="round" stroke-linejoin="round"/>`; });
  return { svg: s, X, Y };
}
F7.kit = { INK, YEL, RED, BLUE, MIETEK, ZOSKA, dummy, mark, put, arrow, tx, dim, ground, wheel, crate, flag, board, car, cart, plot, nice, fmt, clamp, r1, R };

/* ========== ikony ========== */
const I = {
  bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V17h5v-1.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
  note: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h5"/>',
  share: '<path d="M4 13v6a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-6M12 3v12M7 8l5-5 5 5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M4 12.5l5 5L20 6.5"/>',
  play: '<path d="M7 4l13 8-13 8z"/>', down: '<path d="M6 9l6 6 6-6"/>', redo: '<path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v5h5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'
};
const ic = (n, c = '') => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const pipSvg = cls => `<svg class="pip ${cls}" viewBox="-12 -12 24 24" aria-hidden="true">${mark(10, 0, 0, cls === 'on')}</svg>`;

/* ========== teksty reakcji ========== */
const YAY3 = ['Za pierwszym razem. Szacun.', 'Czysto. Szef nawet nie miał się do czego przyczepić.', 'Pełne 3 punkty. Mietek bije brawo jedną ręką, druga jest w serwisie.', 'Zero pomocy, zero błędów. Tak się to robi.', 'Wjechało jak wózek w barierę. Czyli idealnie.'];
const YAY2 = ['Jest. Druga próba też się liczy.', 'Wyszło. Trochę po bandzie, ale wyszło.', 'Dowiezione. Prawie czysto.'];
const YAY1 = ['Dowiezione. Na styk, ale dowiezione.', 'Jest wynik. Mietek odetchnął, choć nie oddycha.', 'Udało się. Następne pójdzie szybciej.'];
const WRONG = ['Nie tym razem. Mietek właśnie wpadł na ścianę.', 'Coś się nie klei. Zerknij na jednostki.', 'Pudło. Mietek przyjął to na klatę. Dosłownie.', 'Nie. Ale z każdym błędem mózg robi update.'];
const SW_OK = ['Dobrze.', 'Tak jest.', 'Zgadza się.', 'Czysto.'];
const SW_BAD = ['Pudło.', 'Nabrało cię? Spoko, każdego kiedyś nabierze.', 'Nie tym razem.'];
const RANKS = [[0, 'Turysta w labie'], [10, 'Stażysta od zderzeń'], [30, 'Ogarnia wzory'], [50, 'Postrach kartkówek'], [75, 'Szef labu się boi'], [95, 'Final boss fizyki']];
const rank = p => RANKS.filter(r => p >= r[0]).pop()[1];
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
/* reakcje na wynik Sprawdzianu: komplet, ≥80%, ≥60%, coś, zero */
const XRE = [
  ['Komplet bez żadnej pomocy. Szef sprawdzał dwa razy i nic nie znalazł.', 'Wszystko dobrze, ani jednej podpowiedzi. To już siedzi w głowie.'],
  ['Jedno pudło, reszta czysto. Pudło jest na liście niżej, rzuć okiem.', 'Prawie komplet. To, co niżej na czerwono, warto zrobić jeszcze raz.'],
  ['Większość siedzi w głowie, reszta jeszcze w Pomocy. Pudła są niżej.'],
  ['Bez podpowiedzi idzie gorzej niż z nimi. Każdemu. Po to jest sprawdzian: pudła są niżej, a powtórka czeka.'],
  ['Zero. Mietek też tak zaczynał, a dziś zderza się zawodowo. Zadania z listy czekają.']
];
const plural = (n, a, b, c) => n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c;

/* ========== stan (localStorage, z try/catch) ========== */
const KEY = 'fizyka-bez-sciemy-v1';
let S = { t: {}, w: {}, x: {}, streak: 0, best: 0, last: null };
function load(d) {
  try { d = d || JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
  if (d && typeof d === 'object' && d.t) S = { t: {}, w: {}, x: {}, streak: 0, best: 0, last: null, ...d };
  if (!S.w || typeof S.w !== 'object') S.w = {};
  if (!S.x || typeof S.x !== 'object' || Array.isArray(S.x)) S.x = {};
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* bez pamięci też działa */ } };
/* sol: 1 = Ściąga, 2 = dwa pudła w zadaniu z wyborem; w obu razach 0 pkt i rozwiązanie na wierzchu.
   Pomoc ma dwa kroki: n = Naprowadzenie (gratis), h = pełna Pomoc (kosztuje punkt); stary zapis z h ma też n */
function TS(u, id) {
  const k = u + ':' + id, t = S.t[k] && typeof S.t[k] === 'object' ? S.t[k] : (S.t[k] = {});
  ['w', 'h', 'n', 's', 'done', 'sol'].forEach(f => { t[f] = +t[f] || 0; });
  if (t.h) t.n = 1;
  if (!Array.isArray(t.bad)) t.bad = [];
  if (t.last == null) t.last = '';
  return t;
}
/* Sprawdzian: S.x['ruch:A'] = pierwsze podejście, jedyne, które się liczy. sel = wylosowane zadania (ich warianty), a = odpowiedzi,
   ok = 1/0, k = pytanie na ekranie, sc = wynik, wpisany przy ostatniej odpowiedzi. Powtórki żyją tylko w pamięci (rets). */
function XS(key) {
  const x = S.x[key];
  if (!x || typeof x !== 'object' || !Array.isArray(x.sel) || !x.sel.length) { delete S.x[key]; return null; }
  if (!Array.isArray(x.a)) x.a = [];
  if (!Array.isArray(x.ok)) x.ok = [];
  x.k = clamp(+x.k || 0, 0, x.sel.length);
  if (x.sc == null && x.a.length >= x.sel.length) x.sc = x.ok.reduce((s, v) => s + (+v || 0), 0);
  return x;
}
/* samodzielnie = zaliczone bez Pomocy i bez Ściągi; tylko takie punkty (plus pierwsze podejście w rundach) liczą się do rangi */
const solo = s => !!(s && s.done && !s.sol && !s.h);
function stats(id) {
  const U = F7.units[id]; if (!U) return null;
  let pts = 0, max = 0, done = 0, n = 0, own = 0, hp = 0, xp = 0, xm = 0, xn = 0; const top = {};
  Object.keys(U.topics || {}).forEach(t => { const x = XS(id + ':' + t); if (x && x.sc != null) { xn++; xp += +x.sc || 0; xm += x.sel.length; } });
  U.cards.forEach(c => {
    const T = top[c.topic] || (top[c.topic] = { pts: 0, max: 0 });
    if (c.type === 'task') { n++; max += 3; T.max += 3; const s = S.t[id + ':' + c.id]; if (s && s.done) { const v = +s.s || 0; done++; pts += v; T.pts += v; if (solo(s)) { own++; hp += v; } } }
    if (c.type === 'swipe') c.items.forEach(it => { max++; T.max++; const v = S.w[id + ':' + it.id]; if (v != null) { pts += +v || 0; T.pts += +v || 0; hp += +v || 0; } });
  });
  return { pts, max, done, n, top, own, hp, rp: pct(hp, max), xp, xm, xn };
}
function totals() {
  let pts = 0, max = 0, own = 0, n = 0, hp = 0, xp = 0, xm = 0, xn = 0;
  F7.META.forEach(m => { const s = stats(m.id); if (s) { pts += s.pts; max += s.max; own += s.own; n += s.n; hp += s.hp; xp += s.xp; xm += s.xm; xn += s.xn; } });
  return { pts, max, own, n, p: pct(pts, max), rp: pct(hp, max), xp, xm, xn };
}
const xsTxt = s => s.xn ? `, sprawdziany ${s.xp}/${s.xm}` : '';

/* ========== drobiazgi UI ========== */
let toastT = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600); }
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* nie wszędzie */ } };
const shake = el => { if (!el || reduce) return; el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
/* GoatCounter (skrypt w fizyka/index.html): anonimowe zdarzenie, bez danych ucznia. Bez skryptu (adblock, localhost) nic się nie dzieje */
function track(path, title) { try { const g = window.goatcounter; if (g && g.count) g.count({ path, title, event: true }); } catch (e) { /* statystyki nie mogą zepsuć gry */ } }
function shareUrl(hash) { try { if (window.top === window.self && /^https?:$/.test(location.protocol)) return location.href.split('#')[0] + (hash ? '#' + hash : ''); } catch (e) { /* ramka */ } return ''; }
async function share(text, hash) {
  const url = shareUrl(hash), full = url ? text + ' ' + url : text;
  if (navigator.share && url) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(full); toast('Skopiowane. Wklej ziomkowi na priv.'); }
  catch (e) { $('#copyX').value = full; $('#copy').hidden = false; $('#copyX').select(); }
}

/* Sprawdziany: punkty z pierwszych podejść, liczone tylko w tematach, gdzie sprawdzian już był */
const soloHTML = s => `<div class="rep-s"><span>Samodzielnie: <b>${s.own}/${s.n}</b> zadań</span><span>Sprawdziany: <b>${s.xn ? `${s.xp}/${s.xm}` : '–'}</b></span></div>`;

/* ========== ekran główny ========== */
function renderHome() {
  const T = totals();
  document.documentElement.style.setProperty('--u', YEL);
  const { put: P } = F7.kit;
  $('#hHero').innerHTML =
    `<path d="M0 186H360" stroke="${INK}" stroke-width="3"/><path d="M40 182h120M60 176h90" stroke="${INK}" stroke-width="2" stroke-dasharray="10 8" opacity=".5"/>` +
    `<clipPath id="hhb"><rect width="88" height="120"/></clipPath><g transform="translate(250 66)"><rect width="88" height="120" fill="#fff"/><g clip-path="url(#hhb)">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 22 - 40} 120L${i * 22 + 6} 0h11L${i * 22 - 29} 120z" fill="${INK}"/>`).join('')}</g><rect width="88" height="120" fill="none" stroke="${INK}" stroke-width="3"/><path d="M-4 50l14 8-10 10 16 6" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></g>` +
    `<rect x="250" y="40" width="88" height="22" rx="4" fill="${INK}"/>` + tx(294, 56, 'TEST 4001', 'lab', 'middle') +
    P(dummy({ pose: 'sit', fx: 'dizzy' }), 226, 186, 1.05, 1) +
    P(dummy({ pose: 'phone', who: ZOSKA }), 92, 186, 1.05) +
    `<g transform="translate(116 96) rotate(-12)"><rect x="-9" y="-15" width="18" height="30" rx="4" fill="${INK}"/><circle cx="0" cy="-8" r="3" fill="${RED}"/></g>` +
    arrow(146, 96, 192, 128, INK, 2.5) + tx(134, 70, 'nagrywam', 's b');
  $('#hAv').innerHTML = `<svg viewBox="-30 -30 60 60">${mark(26, 0, 0, 1)}</svg>`;
  $('#hStories').innerHTML = F7.META.map(m => {
    const s = stats(m.id), p = s ? Math.round(s.pts / s.max * 100) : 0;
    return `<button type="button" class="story${s ? '' : ' soon'}" data-u="${m.id}" style="--c:${m.c};--p:${p}" ${s ? '' : 'aria-disabled="true"'}><span class="ring"><span>${m.n}</span></span><b>${m.short}</b><small>${s ? p + '%' : 'wkrótce'}</small></button>`;
  }).join('');
  const st = $('#hStories'), atEnd = () => st.toggleAttribute('data-end', st.scrollLeft + st.clientWidth >= st.scrollWidth - 4);
  st.onscroll = atEnd;
  if (!st.ro) { st.ro = new ResizeObserver(atEnd); st.ro.observe(st); addEventListener('resize', atEnd); }
  atEnd();
  const last = S.last && F7.units[S.last.u] ? S.last : null, m = meta(last ? last.u : 'ruch');
  $('#hGo').innerHTML = `${ic('play', 'fill')}<span>${last ? 'Graj dalej' : 'Zaczynamy'}<small>Dział ${m.n} · ${m.name}</small></span>`;
  $('#hGo').dataset.u = m.id;
  const bars = F7.META.map(mm => { const s = stats(mm.id); return s ? `<div class="rb-row"><span>${mm.short}</span><i style="--w:${s.pts / s.max * 100}%;--c:${mm.c}"></i><b>${s.pts}/${s.max}</b></div>` : ''; }).join('');
  $('#hRep').innerHTML = `<div class="rep-card"><div class="rep-h"><span>Raport z testu</span><span>@mietek.m7</span></div><div class="rep-r">${rank(T.rp)}</div><div class="rep-p"><b>${T.pts}</b><span>/ ${T.max} pkt</span></div>${soloHTML(T)}${bars}<div class="rep-f">Najdłuższa seria: ${S.best} · ${T.p}% zaliczone</div></div><button type="button" class="btn" id="hShare">${ic('share')}Wyzwij ziomka</button>`;
}

/* ========== feed działu ========== */
let U = null, uid = '', list = [], cur = 0, io = null, sims = {}, sh = null, armedReset = 0, V = {}, rets = {}, tpick = null;
const feed = () => $('#feed');
const cardEl = i => $(`.card[data-i="${i}"]`, feed());
const cid = c => `${uid}-${String(c.id).toLowerCase()}`;
const topicName = c => (U.topics && U.topics[c.topic]) || '';
const who = c => `<div class="who"><span class="av"><svg viewBox="-12 -12 24 24">${mark(10, 0, 0, 1)}</svg></span><b>@mietek.m7</b><span>${topicName(c)}</span></div>`;

const CARD = {
  cover(c, i) {
    const m = meta(uid), n = k => U.cards.filter(x => x.type === k).length, sw = U.cards.filter(x => x.type === 'swipe').reduce((a, x) => a + x.items.length, 0);
    return `<section class="card k-cover" id="${uid}-start" data-i="${i}"><span class="pill">Dział ${m.n} z 5</span><h1>${m.name}</h1>
      <figure class="cv-fig"><svg class="st" viewBox="${U.cover.vb || '0 0 300 190'}" preserveAspectRatio="xMidYMax meet">${U.cover.fig()}</svg></figure>
      <p class="cv-sub">${nb(U.cover.cap)}</p>
      <ul class="cv-stats"><li><b>${n('sim')}</b>eksperymentów</li><li><b>${n('task')}</b>zadań</li><li><b>${sw}</b>prawda czy ściema</li></ul>
      <button class="nudge" type="button" data-a="down">${ic('down')}Przewiń w górę</button></section>`;
  },
  law(c, i) {
    return `<section class="card k-law" id="${cid(c)}" data-i="${i}">${who(c)}<h2>${c.title}</h2>
      <ul class="forms">${c.forms.map((f, j) => `<li${j ? '' : ' class="hero-f"'}>${f}</li>`).join('')}</ul>
      <p class="lawt">${nb(c.law)}</p>
      <div class="law-b"><figure><svg class="st" viewBox="0 0 120 110" preserveAspectRatio="xMidYMax meet">${c.fig()}</svg></figure><p class="bubble">${nb(c.cap)}</p></div></section>`;
  },
  sim(c, i) {
    const rng = c.ctl.filter(k => k.type !== 'seg'), seg = c.ctl.filter(k => k.type === 'seg');
    return `<section class="card k-sim" id="${cid(c)}" data-i="${i}"><div class="cap">${who(c)}<h2>${c.title}</h2><p class="cl">${nb(c.cap)}</p></div>
      <div class="stage"><svg class="st" viewBox="${c.vb || '0 0 340 250'}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(c.title)}"></svg></div><div class="ro" aria-live="polite"></div>
      <div class="ctl">${rng.map(k => `<label class="rg"><span>${k.label}</span><input type="range" id="${cid(c)}-${k.k}" data-k="${k.k}" min="${k.min}" max="${k.max}" step="${k.step}" value="${k.val}"><output data-o="${k.k}"></output></label>`).join('')}
      ${seg.length || c.T ? `<div class="row">${seg.map(k => `<div class="seg" role="group" aria-label="${k.label}">${k.opts.map(([v, l]) => `<button type="button" data-seg="${k.k}" data-v="${v}" aria-pressed="${v === k.val}">${l}</button>`).join('')}</div>`).join('')}${c.T ? `<button type="button" class="go">${ic('play', 'fill')}${c.go || 'Start'}</button>` : ''}</div>` : ''}</div></section>`;
  },
  task(c, i) {
    const st = TS(uid, c.id);
    return `<section class="card k-task${st.done ? ' done' : ''}${st.done && busy(c.topic) ? ' tlock' : ''}" id="${cid(c)}" data-i="${i}">
      <div class="fig"><svg class="st" viewBox="0 0 240 150" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${c.fig ? c.fig() : ''}</svg>
        <div class="rail"><button type="button" class="rb" data-a="hint" aria-label="${helpLabel(c, st)}">${ic('bulb')}<b class="hb${helpTag(c, st)[1]}">${helpTag(c, st)[0]}</b><span>Pomoc</span></button><button type="button" class="rb${locked(st) ? ' lock' : ''}" data-a="sol"${locked(st) ? ' aria-disabled="true"' : ''}>${ic('note')}${ic('lock', 'lk')}<span>Ściąga</span></button><button type="button" class="rb" data-a="dare">${ic('share')}<span>Wyzwij</span></button></div>
        <div class="stampw">${st.done ? stampHTML(st, false) : ''}</div>
        <div class="cap">${who(c)}<div class="th"><h2>${c.title}</h2><span class="pips" aria-label="Punkty do zdobycia">${pips(c, st)}</span></div><p class="q">${nb(c.q)}</p></div></div>
      <div class="ans">${ansHTML(c, st)}</div><div class="fb" aria-live="polite">${fbHTML(c, st, '')}</div></section>`;
  },
  swipe(c, i) {
    return `<section class="card k-swipe" id="${cid(c)}" data-i="${i}"><div class="cap">${who(c)}<h2>${c.title || 'Prawda czy ściema?'}</h2><p class="cl">Przeciągnij kartę: prawda w prawo, ściema w lewo.</p><p class="sw-tag" hidden>${nb('Powtórka, punkty się nie zmieniają')}</p></div>
      <div class="deck">${deckHTML(c)}</div><div class="sw-res" aria-live="polite"></div>
      <div class="sw-b"><button type="button" class="sb no" data-a="no">${ic('x')}<span>Ściema</span></button><span class="sw-n"></span><button type="button" class="sb yes" data-a="yes">${ic('check')}<span>Prawda</span></button></div></section>`;
  },
  test(c, i) { const t = testView(c); return `<section class="card k-test${t.mid ? ' mid' : ''}" id="${cid(c)}" data-i="${i}">${t.html}</section>`; },
  end(c, i) { return `<section class="card k-end" id="${uid}-koniec" data-i="${i}">${endHTML()}</section>`; }
};

/* ile punktów da dobra odpowiedź teraz; wybór: 1. strzał 3 (z Pomocą 2), 2. strzał 1, po dwóch pudłach 0 */
const worth = (c, st) => c.kind === 'mc' ? (st.bad.length ? (st.bad.length > 1 ? 0 : 1) : st.h ? 2 : 3) : Math.max(1, 3 - st.w - (st.h ? 1 : 0));
/* Ściąga otwiera się dopiero po własnej próbie (błędny wynik albo pudło) i Pomocy */
const locked = st => !st.done && !(st.w > 0 && st.h);
/* drabinka Pomocy: 0 = nic, 1 = Naprowadzenie, 2 = pełna Pomoc; zadanie bez nudge zaczyna od razu od kroku 2 */
const helpStep = (c, st) => st.h ? 2 : st.n && c.nudge ? 1 : 0;
const hintPaid = (c, st) => worth(c, { ...st, h: 1 }) < worth(c, st);
/* plakietka na żarówce: „2” = dwa kroki przed tobą, „−1” = następny krok kosztuje punkt */
function helpTag(c, st) {
  if (st.done || st.h) return ['', ''];
  if (!helpStep(c, st) && c.nudge) return ['2', ''];
  return hintPaid(c, st) ? ['−1', ' paid'] : ['1', ''];
}
function helpLabel(c, st) {
  const cost = hintPaid(c, st) ? 'za 1 punkt' : 'gratis';
  if (st.done || st.h) return 'Pomoc: pokaż podpowiedzi';
  return helpStep(c, st) || !c.nudge ? `Pomoc, pełna podpowiedź ${cost}` : `Pomoc w dwóch krokach: naprowadzenie gratis, potem pełna podpowiedź ${cost}`;
}
const nudgeBox = c => c.nudge ? `<div class="hint n1"><b>Naprowadzenie.</b> ${nb(c.nudge)}</div>` : '';
const hintBox = c => `<div class="hint"><b>Pomoc.</b> ${nb(c.hint)}</div>`;
function pips(c, st) {
  const k = st.done ? st.s : worth(c, st);
  return [0, 1, 2].map(j => pipSvg(j < k ? (st.done ? 'on' : 'open') : 'lost')).join('');
}
const stampHTML = (st, anim) => `<div class="stamp${st.sol ? ' gray' : ''}${anim ? ' anim' : ''}">${st.sol === 2 ? 'Dwa pudła' : st.sol ? 'Ściąga' : 'Zaliczone'}<small>+${st.s} pkt</small></div>`;
function ansHTML(c, st) {
  if (c.kind === 'mc') return `<div class="opts">${c.opts.map((o, j) => `<button type="button" class="opt${st.bad.includes(j) ? ' bad' : ''}${st.done && j === c.ans ? ' good' : ''}" data-a="opt" data-o="${j}"${st.done || st.bad.includes(j) ? ' disabled' : ''}><i>${'ABCD'[j]}</i><span>${nb(o)}</span></button>`).join('')}</div>`;
  return st.done ? `<div class="numf ok"><b>${fmt(c.ans, 3)}</b><span>${c.unit}</span></div>`
    : `<button type="button" class="numf" data-a="num"><b class="${st.last ? 'was' : ''}">${st.last ? esc(st.last) : '?'}</b><span>${c.unit}</span><em>${st.last ? 'Popraw wynik' : 'Wpisz wynik'}</em></button>`;
}
function fbHTML(c, st, extra) {
  if (st.done && busy(c.topic)) return `${extra}<div class="sol">${nb('Odpowiedź i rozwiązanie wrócą po sprawdzianie z tego tematu. Bez podglądania.')}</div>`;
  if (st.done) return `${extra}<div class="sol"><b>Rozwiązanie.</b> ${nb(c.sol)}</div>`;
  return (helpStep(c, st) ? nudgeBox(c) : '') + (st.h ? hintBox(c) : '') + extra;
}
function refreshTask(card, c, st, extra = '') {
  card.classList.toggle('done', !!st.done);
  card.classList.toggle('tlock', !!st.done && busy(c.topic));
  $('.ans', card).innerHTML = ansHTML(c, st);
  $('.pips', card).innerHTML = pips(c, st);
  $('.fb', card).innerHTML = fbHTML(c, st, extra);
  const sb = $('.rb[data-a=sol]', card), lk = locked(st);
  sb.classList.toggle('lock', lk); if (lk) sb.setAttribute('aria-disabled', 'true'); else sb.removeAttribute('aria-disabled');
  const hb = $('.rb[data-a=hint]', card), [tag, cls] = helpTag(c, st);
  hb.setAttribute('aria-label', helpLabel(c, st)); $('.hb', hb).className = 'hb' + cls; $('.hb', hb).textContent = tag;
  fit([card]);
}
/* karta zadania nie wylewa się poza ekran: fit1 ściska tekst i szynę, fit2 stawia szynę obok pytania, a rysunek bierze resztę miejsca,
   fit3 (ostatnia deska) chowa rysunek i podpisy szyny */
const spill = el => el.scrollHeight > el.clientHeight;
function fit(cards) {
  cards.forEach(c => c.classList.remove('fit1', 'fit2', 'fit3'));
  ['fit1', 'fit2', 'fit3'].forEach((k, j) => cards.filter(c => (!j || c.classList.contains('fit' + j)) && spill(c)).forEach(c => c.classList.add(k)));
}
const fitAll = () => { if (!$('#unit').hidden) fit($$('.k-task, .k-test', feed())); };
const near = (x, v, tol) => Math.abs(x - v) <= (tol != null ? tol : Math.max(Math.abs(v) * .01, 1e-6));

/* sol: 0 = własny wynik, 1 = Ściąga, 2 = dwa pudła; extra idzie nad rozwiązanie */
function solve(c, card, sol = 0, extra = '') {
  const st = TS(uid, c.id); if (st.done) return;
  st.s = sol ? 0 : worth(c, st); st.done = 1; st.sol = sol;
  if (st.s === 3) { S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
  save(); track(`zadanie/${uid}-${c.id}/${sol === 2 ? 'dwa-pudla' : sol ? 'sciaga' : st.h ? 'z-pomoca' : 'sam'}`, c.title);
  $('.stampw', card).innerHTML = stampHTML(st, true);
  const re = sol ? extra : `<p class="re">${pick(st.s === 3 ? YAY3 : st.s === 2 ? YAY2 : YAY1)}${S.streak >= 3 ? ` <b>Seria: ${S.streak}.</b>` : ''}</p>`;
  refreshTask(card, c, st, re); bar(); buzz(st.s ? 25 : sol === 2 ? [30, 40, 30] : 0);
}
function wrong(c, card, msg) {
  const st = TS(uid, c.id); st.w++; S.streak = 0; save(); track(`zadanie/${uid}-${c.id}/pudlo`, c.title);
  refreshTask(card, c, st, `<div class="miss">${nb(msg)}</div>`); bar(); buzz([30, 40, 30]);
  shake($('.ans', card));
}
function mc(c, card, j) {
  const st = TS(uid, c.id); if (st.done || st.bad.includes(j)) return;
  if (j === c.ans) return solve(c, card, st.bad.length > 1 ? 2 : 0);
  const why = (c.why && c.why[j]) || pick(WRONG);
  st.bad.push(j);
  if (st.bad.length === 1) return wrong(c, card, `${why} <b>Ostatni strzał, za 1 pkt.</b>`);
  st.w++; solve(c, card, 2, `<div class="miss">${nb(why)}</div>`);
}
/* 1. dotknięcie: Naprowadzenie (gratis, nie psuje „samodzielnie”); 2.: pełna Pomoc jak dotąd, za 1 pkt */
function hint(c, card) {
  const st = TS(uid, c.id);
  if (st.done && busy(c.topic)) { toast('Podpowiedzi wrócą po sprawdzianie z tego tematu.'); return; }
  if (st.done) { if (!$('.fb .hint', card)) { $('.fb', card).insertAdjacentHTML('afterbegin', nudgeBox(c) + hintBox(c)); fit([card]); } return; }
  if (!helpStep(c, st) && c.nudge) {
    st.n = 1; save();
    toast(nb(hintPaid(c, st) ? 'Naprowadzenie gratis. Następny krok Pomocy kosztuje 1 punkt.' : 'Naprowadzenie gratis. Następny krok też, punkty i tak już spadły.'));
  } else if (!st.h) {
    const was = worth(c, st); st.h = 1; st.n = 1; save();
    toast(nb(worth(c, st) < was ? 'Pomoc kosztuje 1 punkt. Warto, jak coś nie idzie.' : 'Ta Pomoc jest gratis. Punkty i tak już spadły.'));
  }
  refreshTask(card, c, st);
}
function solReq(c, card, b) {
  const st = TS(uid, c.id);
  if (st.done) return;
  if (locked(st)) {
    toast(nb(st.w ? (st.n ? 'Jest próba. Teraz drugi krok Pomocy, potem Ściąga.' : 'Jest próba. Teraz oba kroki Pomocy, potem Ściąga.') : st.h ? 'Pomoc już jest. Teraz jedna próba, potem Ściąga.' : 'Ściąga na kłódkę. Najpierw jedna próba i oba kroki Pomocy.'));
    shake($('.ic', b)); buzz(15);
    return;
  }
  if (!b.classList.contains('armed')) {
    b.classList.add('armed'); $('span', b).textContent = 'Na pewno?';
    toast('Ściąga pokaże wynik, ale za to zadanie dostaniesz 0 pkt. Kliknij jeszcze raz.');
    setTimeout(() => { b.classList.remove('armed'); $('span', b).textContent = 'Ściąga'; }, 3500);
    return;
  }
  solve(c, card, 1);
}
const DARE = [t => `Zadanie „${t}” z fizyki. Mietek poległ. Ty dasz radę?`, t => `Rozwiąż „${t}” bez ściągi, to pogadamy.`, t => `3 punkty za pierwszym razem w „${t}”. Stawiam, że nie dasz rady.`];

/* ========== Sprawdzian: po rundzie swipe każdego tematu, otwiera się po wszystkich zadaniach tematu ========== */
const xkey = c => uid + ':' + c.topic;
const topicTasks = t => U.cards.filter(c => c.type === 'task' && c.topic === t);
const srcOf = id => U.cards.find(c => c.type === 'task' && c.id === id);
/* pierwsze podejście z zapisu; niedokończone, które wskazuje na nieistniejący wariant, przepada */
function firstRun(c) {
  const k = xkey(c), x = XS(k);
  if (x && x.sc == null && !x.sel.every(id => V[id])) { delete S.x[k]; save(); return null; }
  return x;
}
const runOf = c => rets[xkey(c)] || firstRun(c);
/* trwa sprawdzian z tematu: rozwiązania zadań tego tematu chowają się do końca */
const busy = t => { const k = uid + ':' + t, r = rets[k] || XS(k); return !!(r && r.sc == null); };
/* kolejność: Ściąga albo dwa pudła, potem pełna Pomoc, potem reszta; w każdej grupie losowo. Powtórka najpierw bierze zadania spoza 1. podejścia */
function pickSel(t, avoid = []) {
  const grp = c => { const s = TS(uid, c.id); return s.sol ? 0 : s.h ? 1 : 2; };
  return shuffle(topicTasks(t).filter(c => V[c.id])).sort((a, b) => (avoid.includes(a.id) - avoid.includes(b.id)) || grp(a) - grp(b)).slice(0, 5).map(c => c.id);
}
const sheetFig = lock => ground(132, 8, 232) + put(dummy({ fx: lock ? '' : 'sweat' }), 64, 132, .8) +
  `<g transform="translate(118 8) rotate(3)"><rect width="104" height="114" rx="5" fill="#fff" stroke="${INK}" stroke-width="2.5"/><rect x="1.25" y="1.25" width="101.5" height="21" rx="4" fill="${INK}"/>` + tx(52, 16.5, 'SPRAWDZIAN', 'lab', 'middle') +
  [40, 56, 72, 88, 104].map((y, j) => `<path d="M14 ${y}H${j % 2 ? 66 : 90}" stroke="#cfccc2" stroke-width="3.5" stroke-linecap="round"/>`).join('') +
  (lock ? `<g transform="translate(70 80)"><path d="M-11 -6v-9a11 11 0 0 1 22 0v9" fill="none" stroke="${INK}" stroke-width="5"/><rect x="-17" y="-8" width="34" height="27" rx="5" fill="${YEL}" stroke="${INK}" stroke-width="3"/><circle cy="4" r="3.5" fill="${INK}"/></g>` : mark(13, 78, 86)) + '</g>';
function tLock(c, left) {
  return `<div class="t-in">${who(c)}<figure class="t-fig"><svg class="st" viewBox="0 0 240 140" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${sheetFig(1)}</svg></figure>
    <h2>Sprawdzian</h2><p class="t-big">${plural(left.length, 'Zostało 1 zadanie', `Zostały ${left.length} zadania`, `Zostało ${left.length} zadań`)}</p>
    <p class="cl">${nb(`Otwiera się, gdy zrobisz wszystkie zadania z tematu „${topicName(c)}”. Obojętnie jak: samodzielnie, z Pomocą czy ze Ściągą.`)}</p>
    <button type="button" class="btn alt" data-a="tgo" data-g="${list.indexOf(left[0])}">${plural(left.length, 'Do tego zadania', 'Do pierwszego z nich', 'Do pierwszego z nich')}</button></div>`;
}
function tReady(c) {
  const n = Math.min(5, topicTasks(c.topic).filter(t => V[t.id]).length);
  return `<div class="t-in">${who(c)}<figure class="t-fig"><svg class="st" viewBox="0 0 240 140" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${sheetFig(0)}</svg></figure>
    <h2>Sprawdzian</h2><p class="t-big">${n} ${plural(n, 'pytanie', 'pytania', 'pytań')}: ta sama fizyka, nowe liczby</p>
    <ul class="t-rules"><li>Jedna próba na pytanie</li><li>Bez Pomocy i bez Ściągi</li><li>Liczy się tylko pierwsze podejście</li><li>Punkty z zadań i ranga zostają, jak są</li></ul>
    <p class="cl">${nb('Z Pomocą zadania idą łatwiej. Sprawdzian pokazuje, co zostaje w głowie bez niej.')}</p>
    <button type="button" class="btn" data-a="tstart">${ic('play', 'fill')}Zaczynam</button></div>`;
}
function tQ(c, run) {
  const v = V[run.sel[run.k]], n = run.sel.length, done = run.a.length > run.k, a = run.a[run.k], pk = tpick && tpick.k === xkey(c) + ':' + run.k ? tpick.j : null;
  const dots = run.sel.map((_, j) => `<li class="${j < run.a.length ? (run.ok[j] ? 'ok' : 'bad') : j === run.k ? 'cur' : ''}"></li>`).join('');
  let ans, fb = '', btn = '';
  if (v.opts) ans = `<div class="opts">${done ? `<button type="button" class="opt good" disabled><i>${'ABCD'[v.ans]}</i><span>${nb(v.opts[v.ans])}</span></button>`
    : v.opts.map((o, j) => `<button type="button" class="opt${pk === j ? ' pick' : ''}" data-a="topt" data-o="${j}" aria-pressed="${pk === j}"><i>${'ABCD'[j]}</i><span>${nb(o)}</span></button>`).join('')}</div>`;
  else ans = done ? `<div class="numf ok"><b>${fmt(v.ans, 3)}</b><span>${v.unit}</span></div>`
    : `<button type="button" class="numf" data-a="tnum"><b>?</b><span>${v.unit}</span><em>Wpisz wynik</em></button>`;
  if (done) {
    fb = (run.ok[run.k] ? `<p class="re"><b>${SW_OK[run.k % SW_OK.length]}</b></p>`
      : `<div class="miss">${nb(`Pudło. ${v.opts ? `Twoja odpowiedź: ${'ABCD'[a]}.` : `Twój wynik: ${esc(a)} ${v.unit}.`}`)}</div>`) + `<div class="sol"><b>Rozwiązanie.</b> ${nb(v.sol)}</div>`;
    btn = `<button type="button" class="btn" data-a="tnext">${run.k + 1 < n ? 'Dalej' : 'Wynik'}</button>`;
  } else if (v.opts) btn = `<button type="button" class="btn" data-a="tok"${pk == null ? ' disabled' : ''}>Sprawdź</button>`;
  return `<div class="tq">${who(c)}<div class="th"><h2>Sprawdzian</h2><span class="tn">${run.k + 1}/${n}</span></div><ol class="tdots" aria-label="Pytanie ${run.k + 1} z ${n}">${dots}</ol>` +
    `${run.re ? `<p class="t-tag">${nb('Powtórka, wynik się nie zmienia')}</p>` : ''}<p class="q">${nb(v.q)}</p></div>` +
    `<div class="ans">${ans}</div><div class="fb" aria-live="polite">${fb}</div><div class="t-b">${btn}</div>`;
}
function tRes(c, run, first) {
  const n = run.sel.length, sc = run.sc, r = sc / n, band = r === 1 ? 0 : r >= .8 ? 1 : r >= .6 ? 2 : r > 0 ? 3 : 4, re = XRE[band][sc % XRE[band].length];
  const rows = run.sel.map((id, j) => { const s = srcOf(id), ok = run.ok[j]; return `<li><button type="button" class="t-row${ok ? '' : ' bad'}" data-a="tgo" data-g="${list.indexOf(s)}" aria-label="${ok ? 'Dobrze' : 'Pudło'}: ${esc(s.title)}. Przejdź do zadania">${ic(ok ? 'check' : 'x')}<span>${s.title}</span></button></li>`; }).join('');
  return `<div class="t-in">${who(c)}<h2 class="t-sc">${run.re ? 'Powtórka' : 'Sprawdzian'}: ${sc}/${n}</h2><p class="re">${nb(re)}</p>` +
    `${run.re && first ? `<p class="t-note">${nb(`Do wyniku liczy się pierwsze podejście: ${first.sc}/${first.sel.length}.`)}</p>` : ''}<ol class="t-list">${rows}</ol>` +
    `<div class="end-b"><button type="button" class="btn alt" data-a="tre">${ic('redo')}${run.re ? 'Jeszcze raz, na trening' : 'Powtórka, na trening'}</button><button type="button" class="btn" data-a="tshare">${ic('share')}Wyzwij ziomka</button></div></div>`;
}
function testView(c) {
  const first = firstRun(c), run = rets[xkey(c)] || first;
  if (run && run.k < run.sel.length) return { html: tQ(c, run), mid: 0 };
  if (run) return { html: tRes(c, run, first), mid: 1 };
  const left = topicTasks(c.topic).filter(t => !TS(uid, t.id).done);
  return { html: left.length ? tLock(c, left) : tReady(c), mid: 1 };
}
function renderTest(c, card) { const t = testView(c); card.className = 'card k-test' + (t.mid ? ' mid' : ''); card.innerHTML = t.html; fit([card]); }
const relock = t => list.forEach((c, i) => { if (c.type === 'task' && c.topic === t) refreshTask(cardEl(i), c, TS(uid, c.id)); });
function tStart(c, card, re) {
  const k = xkey(c), first = firstRun(c);
  if (re ? !first || first.sc == null : first) return renderTest(c, card);
  if (!re && topicTasks(c.topic).some(t => !TS(uid, t.id).done)) return renderTest(c, card);
  const run = { sel: pickSel(c.topic, re ? first.sel : []), a: [], ok: [], k: 0, sc: null };
  if (!run.sel.length) return;
  if (re) rets[k] = { ...run, re: 1 }; else { S.x[k] = run; save(); track(`sprawdzian/${uid}-${c.topic}/start`, topicName(c)); }
  tpick = null; renderTest(c, card); relock(c.topic); card.scrollTop = 0;
}
/* jedna próba: odpowiedź zapisuje się od razu, a 1. podejście od razu trafia do localStorage */
function tAnswer(c, card, val) {
  const run = runOf(c); if (!run || run.k >= run.sel.length || run.a.length > run.k) return;
  const v = V[run.sel[run.k]], ok = v.opts ? val === v.ans : near(parseFloat(String(val).replace(',', '.')), v.ans, v.tol);
  run.a.push(val); run.ok.push(ok ? 1 : 0);
  if (run.a.length >= run.sel.length) run.sc = run.ok.reduce((s, x) => s + x, 0);
  if (!run.re) save();
  if (!run.re && run.sc != null) track(`sprawdzian/${uid}-${c.topic}/wynik-${run.sc}-z-${run.sel.length}`, topicName(c));
  tpick = null; renderTest(c, card); buzz(ok ? 25 : [30, 40, 30]);
  if (!ok) shake($('.miss', card));
  if (run.sc != null) relock(c.topic);
}
function tNext(c, card) {
  const run = runOf(c); if (!run || run.a.length <= run.k) return;
  run.k++; if (!run.re) save();
  renderTest(c, card); card.scrollTop = 0;
}
function tPick(c, card, j) {
  const run = runOf(c); if (!run || run.k >= run.sel.length || run.a.length > run.k) return;
  tpick = { k: xkey(c) + ':' + run.k, j };
  $$('.opt', card).forEach((b, q) => { b.classList.toggle('pick', q === j); b.setAttribute('aria-pressed', String(q === j)); });
  const ok = $('[data-a=tok]', card); if (ok) ok.disabled = false;
}
/* klawiatura w Sprawdzianie: cyfry otwierają wynik, A–D wybiera, Enter sprawdza albo idzie dalej */
function testKey(c, card, e) {
  const run = runOf(c);
  if (e.key === 'Escape') { location.hash = 'start'; return; }
  if (!run || run.k >= run.sel.length || (e.key === 'Enter' && e.target.closest && e.target.closest('button'))) return;
  const v = V[run.sel[run.k]], done = run.a.length > run.k;
  if (done) { if (e.key === 'Enter') { e.preventDefault(); tNext(c, card); } return; }
  if (!v.opts && /^\d$/.test(e.key)) { tNum(c, card); key(e.key); }
  else if (v.opts && /^[a-d1-4]$/i.test(e.key)) { const j = /\d/.test(e.key) ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase()); if (j < v.opts.length) tPick(c, card, j); }
  else if (v.opts && e.key === 'Enter' && tpick && tpick.k === xkey(c) + ':' + run.k) { e.preventDefault(); tAnswer(c, card, tpick.j); }
}
function tNum(c, card) {
  const run = runOf(c); if (!run || run.k >= run.sel.length || run.a.length > run.k) return;
  openSheet(c, card, { k: run.k, n: run.sel.length, unit: V[run.sel[run.k]].unit });
}

/* klawiatura numeryczna; t = pytanie ze Sprawdzianu (jedna próba, bez podpowiedzi „miss”) */
function openSheet(c, card, t) {
  if (!t && TS(uid, c.id).done) return;
  sh = { c, card, v: '', t };
  $('#shT').innerHTML = t ? `Sprawdzian, pytanie ${t.k + 1}/${t.n}` : c.title; $('#shU').innerHTML = t ? t.unit : c.unit; $('#shFb').textContent = ''; shV();
  const el = $('#sheet'); el.hidden = false; requestAnimationFrame(() => el.classList.add('on'));
}
function closeSheet() { if (!sh) return; sh = null; const el = $('#sheet'); el.classList.remove('on'); setTimeout(() => { if (!sh) el.hidden = true; }, 220); }
const shV = () => { $('#shV').textContent = sh.v === '' ? '?' : sh.v; };
function key(k) {
  if (!sh) return;
  if (k === 'x') return closeSheet();
  if (k === 'ok') return checkNum();
  if (k === 'bk') sh.v = sh.v.slice(0, -1);
  else if (k === 'c') sh.v = '';
  else if (k === 'pm') sh.v = sh.v.startsWith('-') ? sh.v.slice(1) : '-' + sh.v;
  else if (k === ',') { if (!sh.v.includes(',')) sh.v += /\d$/.test(sh.v) ? ',' : '0,'; }
  else if (/^\d$/.test(k) && sh.v.replace(/[-,]/g, '').length < 9) sh.v = (sh.v === '0' ? '' : sh.v === '-0' ? '-' : sh.v) + k;
  $('#shFb').textContent = ''; shV();
}
function checkNum() {
  const { c, card, t } = sh;
  const x = parseFloat(sh.v.replace(',', '.'));
  if (!isFinite(x)) { $('#shFb').textContent = 'Najpierw wpisz liczbę.'; shake($('.sh-disp')); return; }
  if (t) { const v = sh.v; closeSheet(); tAnswer(c, card, v); return; }
  const st = TS(uid, c.id);
  if (near(x, c.ans, c.tol)) { closeSheet(); solve(c, card); return; }
  st.last = sh.v;
  const m = (c.miss || []).find(q => near(x, q[0])), msg = m ? m[1] : pick(WRONG);
  $('#shFb').innerHTML = nb(msg); shake($('.sh-disp'));
  wrong(c, card, msg);
}

/* prawda czy ściema; „Jeszcze raz” to powtórka tylko w pamięci: S.w i seria zostają z pierwszego podejścia */
let reps = {};
const repOf = c => reps[uid + ':' + c.id];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; } return a; };
function deckHTML(c) {
  const R = repOf(c), n = c.items.length;
  const left = R ? R.order.filter(j => R.res[j] == null).map(j => [c.items[j], j]) : c.items.map((it, j) => [it, j]).filter(([it]) => S.w[uid + ':' + it.id] == null);
  if (!left.length) {
    const sc = c.items.reduce((a, it) => a + (+S.w[uid + ':' + it.id] || 0), 0), rs = R ? Object.values(R.res).reduce((a, v) => a + v, 0) : -1;
    return `<div class="sc fin"><b>${sc}/${n}</b><span>${sc === n ? 'Ani jedna ściema nie przeszła.' : sc >= n - 1 ? 'Prawie bez skazy.' : 'Ściemy cię lubią. Spróbuj jeszcze raz.'}</span>` +
      (R ? `<small class="rp">${nb(`Powtórka: ${rs}/${n}. Do wyniku liczy się pierwsze podejście.`)}</small>` : '') +
      `<button type="button" class="btn ghost" data-a="redeck">${ic('redo')}Jeszcze raz</button></div>`;
  }
  return left.reverse().map(([it, j], k) => `<div class="sc" data-j="${j}" style="--k:${left.length - 1 - k}"><p>${nb(it.t)}</p><b class="stp y">Prawda</b><b class="stp n">Ściema</b></div>`).join('');
}
function replay(c, card) {
  const o = c.items.map((_, j) => j);
  do shuffle(o); while (o.length > 1 && o.every((j, k) => j === k));
  reps[uid + ':' + c.id] = { order: o, res: {} };
  $('.deck', card).innerHTML = deckHTML(c); $('.sw-res', card).innerHTML = ''; swCount(c, card);
}
const topCard = card => { const a = $$('.deck .sc:not(.out):not(.fin)', card); return a[a.length - 1]; };
/* dopóki ktoś nie przesunął ani jednej karty, wierzchnia sama pokazuje ruch: w prawo „Prawda”, w lewo „Ściema” */
function tease(card) {
  const el = topCard(card);
  if (!el || reduce || Object.keys(S.w).length) return;
  el.classList.remove('tease'); void el.offsetWidth; el.classList.add('tease');
  el.onanimationend = e => { if (e.target === el) el.classList.remove('tease'); };
}
function swCount(c, card) {
  const R = repOf(c), n = c.items.length, done = R ? Object.keys(R.res).length : c.items.filter(it => S.w[uid + ':' + it.id] != null).length;
  $('.sw-n', card).textContent = done < n ? `${done + 1}/${n}` : `${n}/${n}`;
  $$('.sb', card).forEach(b => { b.disabled = done >= n; });
  $('.sw-tag', card).hidden = !R || done >= n;
}
function judge(c, card, yes) {
  const el = topCard(card); if (!el) return;
  el.classList.remove('tease');
  const j = +el.dataset.j, it = c.items[j], ok = it.v === yes, R = repOf(c);
  if (R) R.res[j] = ok ? 1 : 0;
  else {
    S.w[uid + ':' + it.id] = ok ? 1 : 0;
    if (ok) { S.streak++; S.best = Math.max(S.best, S.streak); } else S.streak = 0;
    save(); bar();
  }
  buzz(ok ? 20 : [30, 40, 30]);
  el.classList.add('out'); el.style.setProperty(yes ? '--sy' : '--sn', 1);
  el.style.transform = `translateX(${yes ? 130 : -130}%) rotate(${yes ? 22 : -22}deg)`;
  $('.sw-res', card).innerHTML = `<b class="${ok ? 'ok' : 'bad'}">${pick(ok ? SW_OK : SW_BAD)}</b> To ${it.v ? 'prawda' : 'ściema'}. ${nb(it.why)}`;
  setTimeout(() => { el.remove(); $$('.deck .sc:not(.fin)', card).reverse().forEach((e, k) => e.style.setProperty('--k', k)); if (!topCard(card)) $('.deck', card).innerHTML = deckHTML(c); swCount(c, card); }, reduce ? 0 : 280);
}
function mountDeck(card, c) {
  const deck = $('.deck', card); let d = null;
  const reset = el => { el.style.transform = ''; el.style.setProperty('--sy', 0); el.style.setProperty('--sn', 0); };
  deck.addEventListener('pointerdown', e => { const el = topCard(card); if (!el || e.target.closest('button')) return; el.classList.remove('tease'); d = { el, x: e.clientX, y: e.clientY, dx: 0, on: false, id: e.pointerId }; });
  deck.addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return;
    const dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy) * 1.2) { d.on = true; d.el.classList.add('drag'); try { deck.setPointerCapture(e.pointerId); } catch (_) { /* ok */ } }
      else if (Math.abs(dy) > 12) { d = null; return; } else return;
    }
    d.dx = dx; d.el.style.transform = `translateX(${dx}px) rotate(${dx / 16}deg)`;
    d.el.style.setProperty('--sy', clamp(dx / 90, 0, 1)); d.el.style.setProperty('--sn', clamp(-dx / 90, 0, 1));
  });
  const end = () => { if (!d) return; const q = d; d = null; q.el.classList.remove('drag'); if (q.on && Math.abs(q.dx) > 80) judge(c, card, q.dx > 0); else reset(q.el); };
  deck.addEventListener('pointerup', end); deck.addEventListener('pointercancel', end);
  swCount(c, card);
}

/* symulacje: draw(v, t, live, done) zwraca SVG; read(...) zwraca odczyt; T(v) to czas trwania */
function mountSim(card, c) {
  const v = {}; c.ctl.forEach(k => { v[k.k] = k.val; });
  const svg = $('.stage svg', card), ro = $('.ro', card), go = $('.go', card);
  let t = 0, T = 0, live = false, done = false, raf = 0, prev = 0;
  const paint = () => { svg.innerHTML = c.draw(v, t, live, done); ro.innerHTML = c.read ? c.read(v, t, done, live) : ''; };
  const outs = () => c.ctl.forEach(k => { const o = $(`[data-o="${k.k}"]`, card); if (o) o.textContent = k.f ? k.f(v[k.k]) : `${fmt(v[k.k], 2)} ${k.u || ''}`; });
  const stop = () => { cancelAnimationFrame(raf); live = false; if (go) go.classList.remove('on'); };
  const step = now => {
    const dt = Math.min(.05, (now - prev) / 1000); prev = now;
    t += dt * (c.speed ? c.speed(v, T) : T / 3.2);
    if (t >= T) { t = T; live = false; done = true; if (go) go.classList.remove('on'); paint(); return; }
    paint(); raf = requestAnimationFrame(step);
  };
  const play = () => {
    if (!c.T) return; stop(); T = c.T(v); t = 0; done = false;
    if (reduce || T <= 0) { t = Math.max(T, 0); done = true; paint(); return; }
    live = true; if (go) go.classList.add('on'); prev = performance.now(); raf = requestAnimationFrame(step);
  };
  card.addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; v[k] = +e.target.value; outs(); stop(); t = 0; done = false; paint(); });
  card.addEventListener('click', e => {
    const b = e.target.closest('[data-seg]');
    if (b) { const k = b.dataset.seg, spec = c.ctl.find(q => q.k === k); v[k] = b.dataset.v; $$(`[data-seg="${k}"]`, card).forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (spec.reset) { stop(); t = 0; done = false; } paint(); return; }
    if (e.target.closest('.go')) play();
  });
  outs(); paint();
  return { play, stop };
}

function endHTML() {
  const s = stats(uid), m = meta(uid);
  const nx = F7.META[m.n] || null, built = nx && F7.units[nx.id];
  const tops = Object.entries(s.top).filter(([k]) => U.topics[k]).map(([k, T]) => `<div class="rb-row"><span>${U.topics[k]}</span><i style="--w:${T.max ? T.pts / T.max * 100 : 0}%;--c:${m.c}"></i><b>${T.pts}/${T.max}</b></div>`).join('');
  return `<div class="end-in"><h2>Koniec działu.<br>Mietek przeżył.</h2>
    <div class="rep-card"><div class="rep-h"><span>Raport z testu</span><span>Dział ${m.n}</span></div><div class="rep-r">${rank(s.rp)}</div><div class="rep-p"><b>${s.pts}</b><span>/ ${s.max} pkt</span></div>${soloHTML(s)}${tops}<div class="rep-f">${s.done}/${s.n} zadań · najdłuższa seria ${S.best}</div></div>
    <div class="end-b"><button type="button" class="btn" data-a="share-unit">${ic('share')}Wyzwij ziomka</button>
    ${nx ? `<button type="button" class="btn alt" data-a="go-unit" data-u="${nx.id}"${built ? '' : ' disabled'}>Dalej: ${nx.short}${built ? '' : ' (wkrótce)'}</button>` : `<button type="button" class="btn alt" data-a="home">Wszystkie działy</button>`}
    <button type="button" class="btn ghost" data-a="reset">${ic('redo')}<span>Wyczyść wyniki działu</span></button></div></div>`;
}

function bar() {
  const s = stats(uid);
  $('#bPts b').textContent = `${s.pts}/${s.max}`;
  $('#bStreak b').textContent = S.streak;
  $('#bStreak').classList.toggle('hot', S.streak >= 3);
}
function setCur(i) {
  if (i === cur) return;
  const prevSim = sims[cur]; if (prevSim && i !== cur) prevSim.stop();
  cur = i;
  $('#bProg').style.width = `${(i + 1) / list.length * 100}%`;
  const c = list[i];
  S.last = { u: uid, i, id: c.id }; save();
  if (c.type === 'sim' && sims[i]) sims[i].play();
  if (c.type === 'swipe') tease(cardEl(i));
  if (c.type === 'test') renderTest(c, cardEl(i));
  if (c.type === 'end') cardEl(i).innerHTML = endHTML();
  if (sh && sh.card !== cardEl(i)) closeSheet();
}
const go = i => { i = clamp(i, 0, list.length - 1); const f = feed(); f.scrollTo({ top: i * f.clientHeight, behavior: reduce ? 'auto' : 'smooth' }); };

function openUnit(id, key) {
  U = F7.units[id]; uid = id; const m = meta(id);
  document.documentElement.style.setProperty('--u', m.c);
  $('#bName').textContent = m.name; $('#sName').textContent = m.name;
  V = {}; (U.variants || []).forEach(v => { V[v.of] = v; });
  /* karta Sprawdzianu zamyka każdy temat, który ma warianty zadań */
  list = [{ type: 'cover', id: 'start' }];
  U.cards.forEach((c, j) => {
    list.push(c);
    const nx = U.cards[j + 1];
    if ((!nx || nx.topic !== c.topic) && topicTasks(c.topic).some(t => V[t.id])) list.push({ type: 'test', id: 'sprawdzian-' + String(c.topic).toLowerCase(), topic: c.topic });
  });
  list.push({ type: 'end', id: 'koniec' });
  const f = feed();
  Object.values(sims).forEach(s => s && s.stop && s.stop()); sims = {}; reps = {}; rets = {}; tpick = null;
  f.innerHTML = list.map((c, i) => CARD[c.type](c, i)).join('');
  list.forEach((c, i) => {
    if (c.type === 'sim') sims[i] = mountSim(cardEl(i), c);
    if (c.type === 'swipe') mountDeck(cardEl(i), c);
  });
  if (io) io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setCur(+e.target.dataset.i); }), { root: f, threshold: .6 });
  $$('.card', f).forEach(el => io.observe(el));
  let start = 0;
  if (key) { const k = list.findIndex(c => String(c.id).toLowerCase() === key); if (k >= 0) start = k; }
  else if (S.last && S.last.u === id) {
    /* nowy zapis pamięta id karty; stary tylko indeks w feedzie bez kart Sprawdzianu */
    const old = list.filter(c => c.type !== 'test'), k = S.last.id != null ? list.findIndex(c => c.id === S.last.id) : list.indexOf(old[clamp(+S.last.i || 0, 0, old.length - 1)]);
    start = k >= 0 ? k : clamp(+S.last.i || 0, 0, list.length - 1);
  }
  $('#home').hidden = true; $('#unit').hidden = false; closeSheet(); bar(); fitAll();
  cur = -1;
  requestAnimationFrame(() => { f.scrollTop = start * f.clientHeight; setCur(start); f.focus({ preventScroll: true }); });
}

/* ========== routing i zdarzenia ========== */
function route() {
  const h = decodeURIComponent(location.hash.slice(1)).toLowerCase(), [u, ...rest] = h.split('-'), k = rest.join('-');
  if (F7.units[u]) openUnit(u, k);
  else {
    if (io) io.disconnect();
    Object.values(sims).forEach(s => s && s.stop && s.stop());
    closeSheet(); $('#unit').hidden = true; $('#home').hidden = false; renderHome();
  }
}

function bind() {
  window.addEventListener('hashchange', route);
  let fitT = 0;
  window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitAll, 150); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  $('#bBack').addEventListener('click', () => { location.hash = 'start'; });
  $('#home').addEventListener('click', e => {
    const s = e.target.closest('.story');
    if (s) { if (F7.units[s.dataset.u]) location.hash = s.dataset.u; else toast(`${meta(s.dataset.u).name}: ten dział jest jeszcze w produkcji.`); return; }
    if (e.target.closest('#hGo')) { location.hash = $('#hGo').dataset.u; return; }
    if (e.target.closest('#hShare')) { const T = totals(); share(`Fizyka? Umiem sam. ${T.pts}/${T.max} pkt, samodzielnie ${T.own}/${T.n} zadań${xsTxt(T)}, ranga „${rank(T.rp)}”. Pobijesz?`, ''); }
  });
  feed().addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const card = b.closest('.card'), i = +card.dataset.i, c = list[i];
    switch (b.dataset.a) {
      case 'opt': mc(c, card, +b.dataset.o); break;
      case 'num': openSheet(c, card); break;
      case 'hint': hint(c, card); break;
      case 'sol': solReq(c, card, b); break;
      case 'dare': share(pick(DARE)(c.title), cid(c)); break;
      case 'yes': case 'no': judge(c, card, b.dataset.a === 'yes'); break;
      case 'redeck': replay(c, card); break;
      case 'down': go(i + 1); break;
      case 'home': location.hash = 'start'; break;
      case 'go-unit': location.hash = b.dataset.u; break;
      case 'share-unit': { const s = stats(uid); share(`Fizyka? Umiem sam. ${meta(uid).name}:${s.pts}/${s.max} pkt, samodzielnie ${s.own}/${s.n} zadań${xsTxt(s)}. Ranga „${rank(s.rp)}”. Pobijesz?`, uid); break; }
      case 'tstart': tStart(c, card, false); break;
      case 'tre': tStart(c, card, true); break;
      case 'topt': tPick(c, card, +b.dataset.o); break;
      case 'tok': if (tpick) tAnswer(c, card, tpick.j); break;
      case 'tnum': tNum(c, card); break;
      case 'tnext': tNext(c, card); break;
      case 'tgo': go(+b.dataset.g); break;
      case 'tshare': { const r = firstRun(c); if (r && r.sc != null) share(`Sprawdzian z fizyki, temat „${topicName(c)}”: ${r.sc}/${r.sel.length}, bez Pomocy i bez Ściągi. Dasz radę?`, cid(c)); break; }
      case 'reset':
        if (Date.now() - armedReset > 4000) { armedReset = Date.now(); $('span', b).textContent = 'Na pewno? Kliknij jeszcze raz'; return; }
        Object.keys(S.t).concat(Object.keys(S.w), Object.keys(S.x)).forEach(k => { if (k.startsWith(uid + ':')) { delete S.t[k]; delete S.w[k]; delete S.x[k]; } });
        S.streak = 0; S.last = { u: uid, i: 0 }; save(); armedReset = 0; openUnit(uid, 'start'); toast('Wyniki działu wyczyszczone. Mietek gotowy na powtórkę.');
        break;
    }
  });
  $('#sheet').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) key(b.dataset.k); else if (e.target.id === 'sheet') closeSheet(); });
  $('#copyClose').addEventListener('click', () => { $('#copy').hidden = true; });
  document.addEventListener('keydown', e => {
    if ($('#unit').hidden || e.metaKey || e.ctrlKey || e.altKey) return;
    if (sh) {
      const map = { Backspace: 'bk', Delete: 'c', Enter: 'ok', Escape: 'x', '.': ',', ',': ',', '-': 'pm' };
      const k = /^\d$/.test(e.key) ? e.key : map[e.key];
      if (k) { e.preventDefault(); key(k); }
      return;
    }
    if (e.target.matches('input')) return;
    const c = list[cur], card = cardEl(cur);
    if (['ArrowDown', 'PageDown', 'j'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
    else if (['ArrowUp', 'PageUp', 'k'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
    else if (c && c.type === 'swipe' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); judge(c, card, e.key === 'ArrowRight'); }
    else if (c && c.type === 'test') testKey(c, card, e);
    else if (c && c.type === 'task' && c.kind === 'num' && /^\d$/.test(e.key)) { openSheet(c, card); key(e.key); }
    else if (c && c.type === 'task' && c.kind === 'mc' && /^[a-d1-4]$/i.test(e.key)) { const j = /\d/.test(e.key) ? +e.key - 1 : 'abcd'.indexOf(e.key.toLowerCase()); if (j < c.opts.length) mc(c, card, j); }
    else if (e.key === 'Escape') location.hash = 'start';
  });
}

F7.start = () => {
  const boot = d => { load(d); bind(); route(); };
  try { if (window.claude && window.claude.hot && window.claude.hot.snapshot) window.claude.hot.snapshot(() => S); } catch (e) { /* poza Claude */ }
  const hot = window.claude && window.claude.hot;
  if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
};
}

/* Dział 3: Zjawiska cieplne. Karty w kolejności feedu. */
{
'use strict';
const { INK, YEL, RED, BLUE, MIETEK, ZOSKA, dummy, put, arrow, tx, ground, fmt, clamp, r1 } = F7.kit;

/* rekwizyty tylko dla tego działu */
const WAT = '#7CC6F2', ICE = '#E2F5FF', ICED = '#86BEDD', MET = '#BCC5CE', CU = '#D0844E', OIL = '#F2C94C', SAND = '#F2D28A', WOOD = '#C98B4E', LIGHT = '#FFF4E0';
const ramp = S => t => { t = clamp(t, S[0][0], S[S.length - 1][0]); let i = 0; while (i < S.length - 2 && t > S[i + 1][0]) i++; const [a, A] = S[i], [b, B] = S[i + 1], k = (t - a) / (b - a); return `rgb(${A.map((x, j) => Math.round(x + (B[j] - x) * k)).join(',')})`; };
const tcol = ramp([[0, [70, 150, 230]], [25, [150, 205, 240]], [50, [255, 190, 110]], [80, [250, 110, 40]], [100, [214, 46, 26]]]);
const gcol = ramp([[-160, [47, 110, 216]], [-40, [120, 190, 245]], [20, [255, 214, 10]], [120, [255, 122, 30]], [260, [200, 30, 20]]]);
const fmS = (x, d = 0) => fmt(x, d).replace('-', '−');
const fmtT = x => { const s = Math.round(x); return s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`; };
const phone = (who, fx = '') => dummy({ pose: 'phone', who, fx }) + `<rect x="13" y="-92" width="13" height="21" rx="3" fill="${INK}" transform="rotate(-10 19 -81)"/>`;
const stool = (x, y, k) => `<rect x="${r1(x - 18 * k)}" y="${r1(y - 22 * k)}" width="${r1(28 * k)}" height="${r1(22 * k)}" rx="2" fill="${WOOD}" stroke="${INK}" stroke-width="2"/>`;
const kJ = q => q >= 10000 ? `${fmt(q / 1000, 1)} kJ` : `${fmt(q, 0)} J`;
const sub = (a, b, c = '') => `${a}<tspan dy="4" font-size="10">${b}</tspan><tspan dy="-4">${c}</tspan>`;
const thermo = (x, y, h, t, lo, hi) => { const ly = r1(y + h - clamp((t - lo) / (hi - lo), 0, 1) * h); return `<rect x="${x - 7}" y="${y - 6}" width="14" height="${h + 14}" rx="7" fill="#fff" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="${y + h + 12}" r="10" fill="${RED}" stroke="${INK}" stroke-width="2.5"/><rect x="${x - 3.5}" y="${ly}" width="7" height="${r1(y + h + 10 - ly)}" fill="${RED}"/>`; };
const flame = (x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0C-15 -4 -14 -24 0 -40C14 -24 15 -4 0 0Z" fill="#FF8A1F" stroke="${INK}" stroke-width="2"/><path d="M0 -3C-7 -5 -6 -14 0 -23C6 -14 7 -5 0 -3Z" fill="${YEL}"/></g>`;
const steam = (x, y, n = 3, gap = 24, op = 1) => Array.from({ length: n }, (_, i) => `<path d="M${x + i * gap} ${y}q-7 -9 0 -18t0 -18" fill="none" stroke="#98A6B0" stroke-width="3.5" stroke-linecap="round" opacity="${r1(op)}"/>`).join('');
const cube = (x, y, s = 26) => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(s)}" height="${r1(s)}" rx="${r1(s * .2)}" fill="${ICE}" stroke="${ICED}" stroke-width="2.5"/><path d="M${r1(x + s * .22)} ${r1(y + s * .34)}l${r1(s * .22)} ${r1(-s * .13)}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
const pot = (x, y, w, h) => `<path d="M${x} ${y}V${y + h}H${x + w}V${y}" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M${x - 12} ${y + 10}H${x}M${x + w} ${y + 10}h12" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
const stove = (x, y, w, on) => `<rect x="${x}" y="${y + 8}" width="${w}" height="30" rx="5" fill="#E6E6E6" stroke="${INK}" stroke-width="2.5"/><rect x="${r1(x + w * .12)}" y="${y}" width="${r1(w * .76)}" height="8" rx="3" fill="${on ? RED : '#555'}" stroke="${INK}" stroke-width="2"/><circle cx="${x + 14}" cy="${y + 23}" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${x + w - 14}" cy="${y + 23}" r="5" fill="${on ? RED : '#fff'}" stroke="${INK}" stroke-width="2"/>`;
const bucket = (x, y, w, h, lv, col) => `<path d="M${x + 4} ${r1(y + h - lv * (h - 6))}H${x + w - 4}L${x + w - 8} ${y + h}H${x + 8}Z" fill="${col}"/><path d="M${x} ${y}L${x + 8} ${y + h}H${x + w - 8}L${x + w} ${y}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M${x + 2} ${y}Q${x + w / 2} ${y - h * .55} ${x + w - 2} ${y}" fill="none" stroke="${INK}" stroke-width="2"/>`;
const sun = (x, y, r) => Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${r1(x + (r + 4) * Math.cos(a))} ${r1(y + (r + 4) * Math.sin(a))}L${r1(x + (r + 11) * Math.cos(a))} ${r1(y + (r + 11) * Math.sin(a))}" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`; }).join('') + `<circle cx="${x}" cy="${y}" r="${r}" fill="${YEL}" stroke="${INK}" stroke-width="2.5"/>`;
const frost = (x, y, s) => `<path d="M${x - s} ${y}h${2 * s}M${x} ${y - s}v${2 * s}M${r1(x - s * .7)} ${r1(y - s * .7)}l${r1(s * 1.4)} ${r1(s * 1.4)}M${r1(x + s * .7)} ${r1(y - s * .7)}l${r1(-s * 1.4)} ${r1(s * 1.4)}" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
const panel = (w = 112, h = 102) => `<rect x="4" y="4" width="${w}" height="${h}" rx="10" fill="${LIGHT}" stroke="${INK}" stroke-width="2.5"/>`;
const kettle = (x, y, k = 1) => put(`<path d="M-24 -30L-44 -58L-36 -62L-22 -46Z" fill="${MET}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M28 -44Q54 -44 46 -14" fill="none" stroke="${INK}" stroke-width="6"/><path d="M-30 0L-24 -56H24L30 0Z" fill="${MET}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><rect x="-12" y="-64" width="24" height="8" rx="3" fill="${INK}"/><rect x="-36" y="0" width="72" height="8" rx="3" fill="#555"/>`, x, y, k);
const mug = (x, y, col) => `<path d="M${x + 52} ${y + 14}q20 0 20 18t-20 18" fill="none" stroke="${INK}" stroke-width="5"/><path d="M${x} ${y}h52v58a10 10 0 0 1 -10 10h-32a10 10 0 0 1 -10 -10Z" fill="${col}" stroke="${INK}" stroke-width="2.5"/>`;
const wave = (x1, y1, x2, y2, ph, col = '#FF7A1A') => {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; let d = '';
  for (let s = 0; s <= L; s += 4) { const o = 3.5 * Math.sin(s / 5 - ph); d += `${s ? 'L' : 'M'}${r1(x1 + ux * s - uy * o)} ${r1(y1 + uy * s + ux * o)}`; }
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linecap="round"/>`;
};
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const refl = (u, L) => { const m = ((u % (2 * L)) + 2 * L) % (2 * L); return m < L ? [m, 1] : [2 * L - m, -1]; };

/* gaz */
const GP = Array.from({ length: 22 }, (_, i) => ({ x: rnd(i), y: rnd(i + 50), a: rnd(i + 100) * Math.PI * 2 }));
const vgas = K => Math.round(Math.sqrt(3 * 8.31 * K / .029) / 10) * 10;
const GAS = { q: 'Palnik dał ciepło. Cząsteczki przyspieszyły.', p: 'Mietek wykonał pracę. Gaz grzeje się jak od palnika.', c: 'Gaz oddał ciepło lodowi. Cząsteczki zwolniły.' };
/* kuchenka */
const MAT = { woda: ['Woda', 'wody', 4200, WAT, 1], olej: ['Olej', 'oleju', 2000, OIL, 1], al: ['Aluminium', 'aluminium', 900, MET, 0], cu: ['Miedź', 'miedzi', 380, CU, 0] };
/* od lodu do pary, w kJ na 1 kg: lód −20 → 0 °C, topnienie, woda 0 → 100 °C, wrzenie */
const ice = q => q < 42 ? [0, -20 + q / 2.1, 1, 0] : q < 376 ? [1, 0, 1 - (q - 42) / 334, (q - 42) / 334] : q < 796 ? [2, (q - 376) / 4.2, 0, 1] : q < 3056 ? [3, 100, 0, 1 - (q - 796) / 2260] : [4, 100, 0, 0];
const PHASE = ['Lód się ogrzewa', 'Topnienie: temperatura stoi', 'Woda się ogrzewa', 'Wrzenie: temperatura stoi', 'Cała woda wyparowała'];
/* przemiany */
const ST = { s: ['ciało stałe', 56, 200], l: ['ciecz', 284, 200], g: ['gaz', 170, 64] };
const PAT = {
  s: [[-14, -14], [0, -14], [14, -14], [-14, 0], [0, 0], [14, 0], [-14, 14], [0, 14], [14, 14]],
  l: [[-17, -8], [-3, -12], [12, -7], [24, 5], [-22, 8], [-7, 4], [8, 8], [-12, 22], [5, 23]],
  g: [[-22, -20], [10, -26], [-2, 2], [24, -4], [-26, 14], [14, 22]]
};
const MINI = { s: [[-5, -5], [5, -5], [-5, 5], [5, 5]], l: [[-8, -2], [3, -8], [-3, 8], [9, 3]], g: [[-16, -12], [14, -14], [-12, 16], [17, 11]] };
const PRZ = [['Topnienie', 's', 'l', 1, 'np. lód w napoju Szefa'], ['Krzepnięcie', 'l', 's', 0, 'np. woda w zamrażarce'], ['Parowanie', 'l', 'g', 1, 'np. schnąca kałuża'],
  ['Skraplanie', 'g', 'l', 0, 'np. zaparowane okulary'], ['Sublimacja', 's', 'g', 1, 'np. suchy lód'], ['Resublimacja', 'g', 's', 0, 'np. szron na szybie']];
const parrow = (a, b, p = 1) => {
  const A = ST[a], B = ST[b], L = Math.hypot(B[1] - A[1], B[2] - A[2]), ux = (B[1] - A[1]) / L, uy = (B[2] - A[2]) / L, nx = -uy * 8, ny = ux * 8;
  const x1 = A[1] + ux * 48 + nx, y1 = A[2] + uy * 48 + ny, x2 = B[1] - ux * 48 + nx, y2 = B[2] - uy * 48 + ny;
  return [x1, y1, x1 + (x2 - x1) * p, y1 + (y2 - y1) * p];
};
/* przewodnictwo: pręt ogrzewany z jednego końca do 150 °C, wosk mięknie w 45 °C */
const RODS = [['miedź', 1.1e-4, CU], ['aluminium', .85e-4, MET], ['żelazo', .22e-4, '#80868D'], ['szkło', 3.4e-7, '#D6F0F7']], PINS = [.06, .12, .18, .24];
const erfc = x => { const z = Math.abs(x), k = 1 / (1 + .3275911 * z), e = k * (.254829592 + k * (-.284496736 + k * (1.421413741 + k * (-1.453152027 + k * 1.061405429)))) * Math.exp(-z * z); return x >= 0 ? e : 2 - e; };
const rodT = (x, t, a) => t > 0 ? 20 + 130 * erfc(x / (2 * Math.sqrt(a * t))) : 20;
const ZW = (() => { let lo = 0, hi = 3; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (erfc(m) > 25 / 130) lo = m; else hi = m; } return lo; })();
const tFall = (x, a) => (x / (2 * ZW)) ** 2 / a;
/* konwekcja */
const TRC = Array.from({ length: 36 }, (_, i) => ({ s: i % 2 ? 1 : -1, r: .3 + .7 * rnd(i + 200), a: rnd(i + 300) * 6.283, x: rnd(i + 400), y: rnd(i + 500) }));
const conv = (b, t) => { const f = 1 - Math.exp(-t / 4); return b ? [20 + 57 * f, 20 + 60 * f, f] : [20 + 70 * f, 20 + 3 * f, f]; };
/* promieniowanie: dT/dt = A · G / d² − k · (T − 20) */
const rad = (v, t, A) => { const k = v.o === 'pow' ? .06 : .03; return 20 + A * 3155 / v.d ** 2 / k * (1 - Math.exp(-k * t)); };

F7.unit('cieplo', {
  topics: { A: 'Temperatura i ciepło', B: 'Zmiany stanu skupienia', C: 'Jak wędruje ciepło' },
  cover: {
    cap: 'Temperatura, ciepło, lód, para i trzy drogi ciepła. Mietek testuje saunę. Termometr testuje Mietka.',
    vb: '0 0 300 250',
    fig: () => ground(240, 0, 300) + `<path d="M30 0V18M118 0V18" stroke="${INK}" stroke-width="2.5"/><rect x="10" y="18" width="128" height="62" rx="8" fill="${INK}"/>` + tx(22, 40, 'TEST 003', 'lab') + tx(22, 68, '90 °C', 'labb') +
      `<rect x="150" y="70" width="142" height="170" fill="#FCE9C8" stroke="${INK}" stroke-width="3"/>` + [170, 190, 210, 230, 250, 270].map(x => `<path d="M${x} 72V238" stroke="#E5C391" stroke-width="2"/>`).join('') +
      `<rect x="154" y="166" width="134" height="11" rx="3" fill="${WOOD}" stroke="${INK}" stroke-width="2.5"/><path d="M164 177V238M278 177V238" stroke="${INK}" stroke-width="4"/>` +
      put(dummy({ pose: 'sit', fx: 'sweat' }), 200, 196, 1.08) + thermo(270, 90, 56, 90, 0, 100) + steam(176, 104, 2, 46, .8) +
      bucket(232, 210, 26, 26, .6, WAT) + put(phone(ZOSKA), 76, 240, 1.1)
  },
  cards: [
    /* ===== A: temperatura i ciepło ===== */
    { type: 'law', id: 'wzory-a', topic: 'A', title: 'Temperatura i ciepło',
      forms: ['Q = m · c · ΔT', 'T [K] = t [°C] + 273', 't = Q / P', 'c<sub>wody</sub> = 4200 J/(kg·°C)'],
      law: 'Im wyższa temperatura, tym szybciej poruszają się cząsteczki. Energię wewnętrzną ciała zwiększa praca albo dostarczone ciepło.',
      cap: 'Dzień 238 w labie. Szef zamówił saunę. Mówi, że do testów. Testuję ja.',
      fig: () => panel() + `<rect x="10" y="64" width="76" height="7" rx="3" fill="${WOOD}" stroke="${INK}" stroke-width="2"/><path d="M18 71V104M78 71V104" stroke="${INK}" stroke-width="3"/>` +
        put(dummy({ pose: 'sit', fx: 'sweat' }), 44, 86, .8) + thermo(100, 20, 50, 90, 0, 100) },

    { type: 'sim', id: 'gaz', topic: 'A', title: 'Cząsteczki i temperatura',
      cap: 'Każda kulka to cząsteczka gazu. Podgrzej go palnikiem albo dociśnij tłokiem. Mietek robi za ciężarek, sam się zgłosił.',
      ctl: [{ k: 't0', label: 'Temperatura na start', min: -100, max: 200, step: 10, val: 20, u: '°C' },
        { k: 'w', type: 'seg', label: 'Sposób', reset: true, opts: [['q', 'Palnik'], ['p', 'Tłok'], ['c', 'Lód']], val: 'q' }],
      go: 'Działaj', T: () => 3,
      draw(v, t, live, done) {
        const f = t / 3, d = v.w === 'c' ? -60 : 60, temp = v.t0 + d * f, K0 = v.t0 + 273, b = d / 3, s0 = 80;
        const dist = s0 / Math.sqrt(293) * 2 / (3 * b) * ((K0 + b * t) ** 1.5 - K0 ** 1.5);
        const top = 110 + (v.w === 'p' ? 40 * f : 0), W = 168, H = 92, h = 202 - top, sp = Math.sqrt((temp + 273) / 293), col = gcol(temp);
        let o = ground(246, 0, 340) + `<rect x="30" y="${r1(top)}" width="180" height="${r1(214 - top)}" fill="${col}" opacity=".25"/>`;
        GP.forEach(p => {
          const [px, sx] = refl(p.x * W + Math.cos(p.a) * dist, W), [py, sy] = refl(p.y * H + Math.sin(p.a) * dist, H);
          const x = 36 + px, y = top + 6 + py / H * h, L = 4 + 8 * sp;
          o += `<path d="M${r1(x)} ${r1(y)}l${r1(-sx * Math.cos(p.a) * L)} ${r1(-sy * Math.sin(p.a) * L * h / H)}" stroke="${col}" stroke-width="4" stroke-linecap="round" opacity=".55"/><circle cx="${r1(x)}" cy="${r1(y)}" r="6" fill="${col}" stroke="${INK}" stroke-width="1.5"/>`;
        });
        o += `<rect x="33" y="${r1(top - 12)}" width="174" height="12" rx="3" fill="${MET}" stroke="${INK}" stroke-width="2.5"/><rect x="115" y="${r1(top - 32)}" width="10" height="20" fill="${MET}" stroke="${INK}" stroke-width="2"/><rect x="90" y="${r1(top - 38)}" width="60" height="7" rx="3" fill="${MET}" stroke="${INK}" stroke-width="2"/>`;
        o += `<path d="M30 58V214H210V58" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
        if (v.w === 'q') o += `<rect x="70" y="216" width="100" height="8" rx="3" fill="${live ? RED : '#555'}" stroke="${INK}" stroke-width="2"/>` + (live ? flame(95, 246, .55) + flame(120, 246, .6) + flame(145, 246, .55) + tx(178, 238, 'ciepło', 's b red') : '');
        if (v.w === 'c') o += [44, 70, 96, 122, 148, 174].map(x => cube(x, 217, 22)).join('') + (live ? tx(214, 236, 'ciepło', 's b blue') : '');
        if (v.w === 'p') o += put(dummy({ fx: live ? '!' : '' }), 120, top - 38, .5) + (live ? arrow(170, top - 52, 170, top - 18, INK, 3) + tx(178, top - 30, 'praca', 's b') : '');
        else o += put(dummy({ fx: v.w === 'q' && done ? 'sweat' : '' }), 304, 246, .7);
        return o + thermo(238, 60, 140, temp, -200, 300) + tx(296, 70, `${fmS(temp)} °C`, 'big', 'middle') + tx(296, 94, `${fmt(temp + 273, 0)} K`, 'b', 'middle');
      },
      read(v, t, done) {
        const temp = v.t0 + (v.w === 'c' ? -60 : 60) * t / 3, K = temp + 273, s = `<span>${fmS(temp)} °C = ${fmt(K, 0)} K</span><span>cząsteczki ≈ ${fmt(vgas(K), 0)} m/s</span>`;
        return done ? `<span class="y">${GAS[v.w]}</span>${s}` : s;
      } },

    { type: 'task', id: 'E3', topic: 'A', kind: 'num', ans: 300, unit: 'K', title: 'Czujnik w kelwinach',
      q: 'W komorze testowej jest 27 °C. Czujnik w głowie Mietka podaje temperaturę tylko w kelwinach, bo tak go ustawił Szef. Ile pokaże?',
      nudge: 'Gdzie leży zero na skali Kelvina, a gdzie na skali Celsjusza?',
      hint: 'T [K] = t [°C] + 273.',
      sol: 'T = 27 + 273 = <b>300 K</b>. Zmiana o 1 °C to zmiana o 1 K. Skala Kelvina zaczyna się od zera bezwzględnego, czyli −273 °C. Zimniej się nie da.',
      miss: [[246, 'Do stopni Celsjusza trzeba 273 dodać, a nie odjąć.'], [-246, 'Do stopni Celsjusza trzeba 273 dodać, a nie odjąć.'], [27, 'To dalej stopnie Celsjusza. Dodaj 273.']],
      fig: () => thermo(34, 20, 92, 27, -20, 60) + tx(60, 70, '27 °C', 'huge') + tx(64, 114, '= ? K', 'big') + put(phone(), 200, 142, .72) },

    { type: 'task', id: 'E2', topic: 'A', kind: 'mc', ans: 1, title: 'Zjazd po linie',
      opts: ['Lina oddała dłoniom ciepło', 'Praca przy pokonywaniu tarcia', 'Ciepło od lamp w hali', 'Nic, temperatura nie mogła wzrosnąć'],
      why: ['Lina jest zimniejsza od dłoni. Ciepło płynie od cieplejszego do zimniejszego, nie odwrotnie.', null, 'Lampy wiszą wysoko i grzeją słabo. Dłonie nagrzały się dopiero przy zjeździe.', 'Wzrosła, i to sporo. Energię wewnętrzną zwiększa też praca.'],
      q: 'Test ewakuacji: Mietek zjeżdża po linie z trzeciego piętra. Lina jest zimna, a na dole dłonie Mietka są gorące. Nic ciepłego ich nie dotykało. Co je ogrzało?',
      nudge: 'Jak ciało może się nagrzać, chociaż nie dotyka niczego cieplejszego?',
      hint: 'Lina była zimna, więc nie mogła dać ciepła. Jest drugi sposób na zwiększenie energii wewnętrznej.',
      sol: 'Zjeżdżając, Mietek pokonuje tarcie, czyli <b>wykonuje pracę</b>. Ta praca zwiększa energię wewnętrzną dłoni, więc rośnie ich temperatura. Tak samo grzeją się dłonie pocierane o siebie zimą.',
      fig: () => `<rect x="8" y="6" width="56" height="140" fill="#EDEDED" stroke="${INK}" stroke-width="2.5"/>` + [18, 60, 102].map(y => `<rect x="20" y="${y}" width="32" height="26" rx="2" fill="#CFEFFF" stroke="${INK}" stroke-width="2"/>`).join('') +
        `<path d="M64 12H116V146" fill="none" stroke="#B5832F" stroke-width="4"/>` + put(dummy({ pose: 'fly', fx: '!' }), 116, 132, .72) +
        `<circle cx="109" cy="56" r="9" fill="#FF8A1F" opacity=".5"/><circle cx="123" cy="56" r="9" fill="#FF8A1F" opacity=".5"/>` + tx(150, 34, 'lina zimna', 's b blue') + tx(150, 62, 'dłonie gorące', 's b red') + ground(146, 64, 236) },

    { type: 'sim', id: 'grzanie', topic: 'A', title: 'Kuchenka w labie',
      cap: 'Wybierz, co grzejesz, ile tego jest i o ile stopni. Minutnik pokaże, ile to potrwa. Szef czeka na herbatę.',
      ctl: [{ k: 'm', label: 'Masa', min: .5, max: 5, step: .5, val: 1, u: 'kg' }, { k: 'dT', label: 'Ogrzej o', min: 10, max: 80, step: 10, val: 50, u: '°C' }, { k: 'P', label: 'Moc kuchenki', min: 500, max: 2500, step: 500, val: 2000, u: 'W' },
        { k: 's', type: 'seg', label: 'Co grzejemy', reset: true, opts: Object.entries(MAT).map(([k, s]) => [k, s[0]]), val: 'woda' }],
      go: 'Włącz', T: v => v.m * MAT[v.s][2] * v.dT / v.P,
      draw(v, t, live) {
        const [, gen, c, col, liq] = MAT[v.s], Q = v.m * c * v.dT, T = Q / v.P, temp = 20 + v.dT * clamp(t / T, 0, 1), hot = clamp((temp - 50) / 50, 0, 1);
        let o = tx(14, 22, `Q = ${fmt(v.m, 1)} kg · ${fmt(c, 0)} J/(kg·°C) · ${v.dT} °C`, 's b') + tx(14, 44, `Q = ${fmt(Q, 0)} J`, 'b') + stove(20, 190, 170, live);
        if (liq) {
          const lv = r1(14 + v.m * 14);
          o += `<rect x="42" y="${190 - lv}" width="126" height="${lv}" fill="${col}"/>` + pot(40, 98, 130, 92) + (v.s === 'woda' && temp > 60 ? steam(76, 184 - lv, 3, 28, (temp - 60) / 40) : '');
        } else {
          const w = r1(46 + 26 * Math.cbrt(v.m)), hh = r1(w * .62);
          o += `<rect x="${r1(105 - w / 2)}" y="${r1(190 - hh)}" width="${w}" height="${hh}" rx="4" fill="${col}" stroke="${INK}" stroke-width="2.5"/>` + (hot ? steam(82, 184 - hh, 3, 23, hot * .7) : '');
        }
        o += tx(105, 222, `${fmt(v.m, 1)} kg ${gen}`, 's b', 'middle') + thermo(228, 84, 106, temp, 0, 100) + tx(228, 232, `${fmt(temp, 0)} °C`, 'b', 'middle');
        const a = 2 * Math.PI * t / 600;
        o += `<circle cx="294" cy="70" r="30" fill="#fff" stroke="${INK}" stroke-width="4"/>` + Array.from({ length: 10 }, (_, i) => { const b = i * Math.PI / 5; return `<path d="M${r1(294 + 24 * Math.sin(b))} ${r1(70 - 24 * Math.cos(b))}L${r1(294 + 28 * Math.sin(b))} ${r1(70 - 28 * Math.cos(b))}" stroke="${INK}" stroke-width="2"/>`; }).join('') +
          `<path d="M294 70L${r1(294 + 22 * Math.sin(a))} ${r1(70 - 22 * Math.cos(a))}" stroke="${RED}" stroke-width="4" stroke-linecap="round"/><circle cx="294" cy="70" r="4" fill="${INK}"/>` + tx(294, 122, fmtT(t), 'b', 'middle') + tx(294, 142, `P = ${v.P} W`, 's', 'middle');
        return o + put(dummy({ who: ZOSKA }), 300, 238, .62);
      },
      read(v, t, done) {
        const c = MAT[v.s][2], Q = v.m * c * v.dT, T = Q / v.P;
        if (done) return `<span class="y">${v.s === 'woda' ? 'Woda ma największe c. Grzeje się najdłużej.' : `Woda grzałaby się ${fmtT(v.m * 4200 * v.dT / v.P)}.`}</span><span>Q = ${kJ(Q)}</span><span>t = Q / P = ${fmtT(T)}</span>`;
        if (t > 0) return `<span>${fmt(20 + v.dT * t / T, 0)} °C</span><span>${fmtT(t)}</span>`;
        return `<span>Q = ${kJ(Q)}</span><span>${v.P} W to ${v.P} J co sekundę</span>`;
      } },

    { type: 'task', id: 'E1', topic: 'A', kind: 'num', ans: 420, unit: 'kJ', title: 'Herbata dla Szefa',
      q: 'Szef pije herbatę tylko o temperaturze 70 °C. Zośka grzeje 2 kg wody od 20 °C do 70 °C, bo herbatę pije cały lab. Ile ciepła trzeba dostarczyć? Wynik podaj w kJ.',
      nudge: 'O ile stopni trzeba ogrzać wodę i od czego jeszcze zależy potrzebne ciepło?',
      hint: 'Najpierw ΔT = 70 °C − 20 °C. Potem Q = m · c · ΔT, a wynik w dżulach podziel przez 1000.',
      sol: 'ΔT = 50 °C. Q = 2 kg · 4200 J/(kg·°C) · 50 °C = 420 000 J = <b>420 kJ</b>. Szef dostaje herbatę. Mówi, że za słaba.',
      miss: [[420000, 'To wynik w dżulach. Zamień na kilodżule: 1 kJ = 1000 J.'], [588, 'Woda ma na starcie 20 °C, więc ΔT = 50 °C, a nie 70 °C.'], [588000, 'ΔT = 70 − 20 = 50 °C. I jeszcze zamiana na kJ.'], [210, 'Wody są 2 kg, nie 1 kg.']],
      fig: () => `<rect x="30" y="58" width="102" height="52" fill="${WAT}"/>` + pot(28, 34, 106, 76) + stove(14, 110, 134, 1) + tx(81, 92, '2 kg', 'b', 'middle') + tx(81, 24, sub('c', 'wody', ' = 4200 J/(kg·°C)'), 's', 'middle') +
        thermo(166, 34, 64, 70, 0, 100) + tx(184, 52, '20 °C', 'b') + tx(184, 74, '→ 70 °C', 'b') + tx(182, 122, 'Q = ?', 'big') },

    { type: 'task', id: 'E4', topic: 'A', kind: 'num', ans: 900, unit: 'J/(kg·°C)', title: 'Część bez metki',
      q: 'Część zamienna do Mietka przyszła z serwisu bez metki. Klocek z tego metalu ma 0,5 kg. Pobrał 9000 J ciepła i ogrzał się o 20 °C. Jakie jest ciepło właściwe tego metalu?',
      nudge: 'Czego szukasz w dobrze znanym wzorze na ciepło i jak go obrócić?',
      hint: 'Przekształć wzór: c = Q / (m · ΔT).',
      sol: 'c = Q / (m · ΔT) = 9000 J : (0,5 kg · 20 °C) = 9000 : 10 = <b>900 J/(kg·°C)</b>. To aluminium. Szef twierdził, że tytan.',
      miss: [[90000, 'Q trzeba podzielić przez iloczyn m · ΔT, a nie mnożyć.'], [225, 'Podziel Q przez iloczyn m · ΔT = 0,5 · 20 = 10.'], [18000, 'A przyrost temperatury? Podziel jeszcze przez 20 °C.'], [450, 'A masa? Podziel jeszcze przez 0,5 kg. Wyszło żelazo, a to nie żelazo.']],
      fig: () => stove(30, 112, 124, 1) + `<rect x="46" y="68" width="92" height="44" rx="4" fill="${MET}" stroke="${INK}" stroke-width="2.5"/>` + tx(92, 96, '0,5 kg', 'b', 'middle') +
        `<path d="M136 72L158 56" stroke="${INK}" stroke-width="2"/><g transform="rotate(12 170 44)"><rect x="156" y="26" width="30" height="34" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/></g>` + tx(170, 50, '?', 'b', 'middle') +
        tx(12, 24, 'Q = 9000 J', 'b') + tx(12, 48, 'ΔT = 20 °C', 'b') + tx(176, 132, 'c = ?', 'big') },

    { type: 'task', id: 'E5', topic: 'A', kind: 'num', ans: 168, unit: 's', title: 'Czajnik w labie',
      q: 'Czajnik w labie ma moc 2000 W. Zośka gotuje w nim 1 kg wody od 20 °C do 100 °C. Ile sekund to trwa, jeśli całe ciepło idzie do wody? c<sub>wody</sub> = 4200 J/(kg·°C).',
      nudge: 'Ile ciepła potrzebuje woda i co moc czajnika mówi o tempie jego dostarczania?',
      hint: 'Najpierw Q = m · c · ΔT. Moc 2000 W to 2000 J w każdej sekundzie, więc t = Q / P.',
      sol: 'Q = 1 kg · 4200 J/(kg·°C) · 80 °C = 336 000 J. t = Q / P = 336 000 J : 2000 W = <b>168 s</b>, czyli 2 min 48 s. Prawdziwy czajnik grzeje dłużej, bo część ciepła ucieka do otoczenia.',
      miss: [[336000, 'To ciepło Q w dżulach. Podziel je jeszcze przez moc.'], [210, 'Woda ma na starcie 20 °C, więc ΔT = 80 °C, a nie 100 °C.'], [2.8, 'Pytanie jest o sekundy, nie o minuty.']],
      fig: () => kettle(78, 126, 1.25) + tx(78, 104, '1 kg', 'b', 'middle') + ground(136, 10, 150) + tx(156, 34, '2000 W', 'b') + tx(156, 58, '20 → 100 °C', 's b') + tx(156, 108, 't = ?', 'big') },

    { type: 'task', id: 'E6', topic: 'A', kind: 'mc', ans: 2, title: 'Piasek i morze',
      opts: ['Piasek dostaje więcej słońca', 'Woda jest cięższa od piasku', 'Woda ma dużo większe ciepło właściwe', 'Piasek ma większą gęstość'],
      why: ['Słońce świeci na plażę i na morze tak samo. Różnica jest w substancjach.', 'Ciężar nie decyduje, jak szybko coś się grzeje. Decyduje ciepło właściwe.', null, 'Gęstość nie mówi, ile ciepła trzeba na 1 °C. To mówi ciepło właściwe.'],
      q: 'Wyjazd labu nad morze. Mietek robi za parawan. Piasek parzy w stopy, a woda w morzu jest chłodna, choć słońce grzeje je tak samo. Dlaczego?',
      nudge: 'Skoro słońce daje obu tyle samo, czym piasek i woda różnią się przy nagrzewaniu?',
      hint: 'Zobacz symulację „Kuchenka w labie”: ta sama masa, to samo ciepło, różne substancje.',
      sol: 'Woda ma bardzo duże ciepło właściwe: 4200 J/(kg·°C), piasek około 800. Żeby ogrzać ją o 1 °C, trzeba dużo więcej ciepła. Dlatego <b>woda nagrzewa się wolniej</b>, ale też wolniej stygnie. Wieczorem będzie na odwrót.',
      fig: () => `<rect x="0" y="92" width="120" height="58" fill="${SAND}"/><rect x="120" y="92" width="120" height="58" fill="${WAT}"/><path d="M134 106q8 -6 16 0t16 0M196 104q8 -6 16 0t16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` + ground(92, 0, 120) +
        sun(206, 34, 16) + put(dummy({ fx: 'sweat' }), 56, 92, .62) + tx(60, 132, '45 °C', 'big red', 'middle') + tx(180, 134, '22 °C', 'big blue', 'middle') },

    { type: 'sim', id: 'mieszanie', topic: 'A', title: 'Kąpiel dla Mietka',
      cap: 'Mietek wrócił z testu w błocie. Kran daje wodę o 10 °C, bojler gorącą. Zgadnij temperaturę, zanim Zośka wleje.',
      ctl: [{ k: 'm1', label: 'Zimna, 10 °C', min: 5, max: 40, step: 5, val: 15, u: 'kg' }, { k: 'm2', label: 'Gorąca', min: 5, max: 40, step: 5, val: 15, u: 'kg' }, { k: 't2', label: 'Temperatura gorącej', min: 40, max: 90, step: 10, val: 80, u: '°C' }],
      go: 'Wlej', T: () => 3,
      draw(v, t, live, done) {
        const tk = (v.m1 * 10 + v.m2 * v.t2) / (v.m1 + v.m2), p = clamp(t / 2, 0, 1), hw = 52 * Math.sqrt((v.m1 + v.m2) / 80) * p, yw = 238 - hw, xl = y => 96 + (y - 176) / 62 * 10;
        let o = ground(240, 0, 340) + bucket(22, 66, 62, 56, (1 - p) * (.3 + .7 * v.m1 / 40), tcol(10)) + bucket(256, 66, 62, 56, (1 - p) * (.3 + .7 * v.m2 / 40), tcol(v.t2)) +
          tx(53, 24, `${v.m1} kg · 10 °C`, 's b', 'middle') + tx(287, 24, `${v.m2} kg · ${v.t2} °C`, 's b', 'middle');
        if (live && p < 1) o += `<path d="M86 70Q124 70 140 206" fill="none" stroke="${tcol(10)}" stroke-width="7" stroke-linecap="round"/><path d="M254 70Q216 70 200 206" fill="none" stroke="${tcol(v.t2)}" stroke-width="7" stroke-linecap="round"/>`;
        o += `<path d="M96 176H244L234 238H106Z" fill="#fff"/>` + put(dummy({ pose: 'sit', fx: done && tk > 45 ? '!' : '' }), 150, 216, .62);
        if (hw > 1) o += `<path d="M${r1(xl(yw))} ${r1(yw)}H${r1(340 - xl(yw))}L234 238H106Z" fill="${tcol(tk)}" opacity=".8"/>`;
        return o + `<path d="M96 176L106 238H234L244 176" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` + thermo(220, 132, 56, p > 0 ? tk : 20, 0, 100) + tx(170, 70, done ? `${fmt(tk, 1)} °C` : '? °C', 'big', 'middle');
      },
      read(v, t, done) {
        const tk = (v.m1 * 10 + v.m2 * v.t2) / (v.m1 + v.m2), Q = fmt(v.m2 * 4.2 * (v.t2 - tk), 0);
        if (!done) return `<span>zimna ${v.m1} kg, 10 °C</span><span>gorąca ${v.m2} kg, ${v.t2} °C</span>`;
        const w = v.m1 > v.m2 ? 'Bliżej zimnej, bo jest jej więcej.' : v.m1 < v.m2 ? 'Bliżej gorącej, bo jest jej więcej.' : 'Równe masy, wynik dokładnie pośrodku.';
        return `<span class="y">${fmt(tk, 1)} °C. ${w}</span><span>gorąca oddała ${Q} kJ</span><span>zimna pobrała ${Q} kJ</span>`;
      } },

    { type: 'task', id: 'E7', topic: 'A', kind: 'num', ans: 30, unit: '°C', title: 'Kąpiel po teście',
      q: 'Mietek wraca z testu w błocie. Zośka nalewa mu kąpiel: 20 kg wody o 10 °C z kranu i 10 kg wody o 70 °C z bojlera. Jaka będzie temperatura wody po wymieszaniu? Straty ciepła pomijamy.',
      nudge: 'Co gorąca woda oddaje zimnej i kiedy ta wymiana się kończy?',
      hint: 'Ciepło oddane przez gorącą wodę = ciepło pobrane przez zimną. Dla samej wody: t = (m₁ · t₁ + m₂ · t₂) / (m₁ + m₂).',
      sol: 'Bilans cieplny: 10 · (70 − t) = 20 · (t − 10), więc 700 − 10t = 20t − 200, czyli 30t = 900 i t = <b>30 °C</b>. Wynik wypada bliżej temperatury zimnej wody, bo jest jej więcej. Mietek nie narzeka. Nie ma czym.',
      miss: [[40, 'Zwykła średnia działa tylko dla równych mas. Zimnej wody jest dwa razy więcej.'], [50, 'Masy się zamieniły: zimnej wody jest 20 kg, gorącej 10 kg.']],
      fig: () => bucket(12, 66, 48, 42, .85, tcol(10)) + bucket(180, 66, 48, 42, .55, tcol(70)) + tx(36, 18, '20 kg', 'b', 'middle') + tx(36, 36, '10 °C', 's b', 'middle') + tx(204, 18, '10 kg', 'b', 'middle') + tx(204, 36, '70 °C', 's b', 'middle') +
        arrow(64, 84, 82, 102, INK, 2.5) + arrow(176, 84, 158, 102, INK, 2.5) + `<path d="M72 104H168L160 146H80Z" fill="#fff"/>` + put(dummy({ pose: 'sit' }), 116, 134, .46) +
        `<path d="M75 120H165L160 146H80Z" fill="${tcol(30)}" opacity=".8"/><path d="M72 104L80 146H160L168 104" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + tx(120, 46, '? °C', 'big', 'middle') },

    { type: 'swipe', id: 'sw-a', topic: 'A', items: [
      { id: 'A1', t: 'Sweter sam wytwarza ciepło.', v: false, why: 'Grzeje ciało. Sweter tylko spowalnia ucieczkę ciepła na zewnątrz.' },
      { id: 'A2', t: '0 °C to 273 K.', v: true, why: 'T = t + 273. Zero kelwinów to −273 °C. Zimniej się nie da.' },
      { id: 'A3', t: 'Wiadro wody o 20 °C ma wyższą temperaturę niż szklanka wody o 20 °C.', v: false, why: 'Temperatura jest ta sama. Wiadro ma za to więcej energii wewnętrznej.' },
      { id: 'A4', t: 'Woda nagrzewa się wolniej od piasku, bo ma większe ciepło właściwe.', v: true, why: 'Na ogrzanie 1 kg o 1 °C woda potrzebuje 4200 J, piasek około 800 J.' },
      { id: 'A5', t: 'Kiedy trzymasz lód, zimno przechodzi z lodu do ręki.', v: false, why: 'Płynie ciepło, i to z ręki do lodu. Dlatego ręka stygnie.' }] },

    /* ===== B: zmiany stanu skupienia ===== */
    { type: 'law', id: 'wzory-b', topic: 'B', title: 'Zmiany stanu skupienia',
      forms: ['Q = m · c<sub>t</sub>', 'Q = m · c<sub>p</sub>', 'c<sub>t</sub> lodu = 334 000 J/kg', 'c<sub>p</sub> wody = 2 260 000 J/kg'],
      law: 'Gdy lód się topi, a woda wrze, temperatura stoi, choć ciepło ciągle płynie. Ta energia rozrywa wiązania między cząsteczkami.',
      cap: 'Grzeję lód od kwadransa. Termometr od kwadransa pokazuje 0 °C. Szef mówi, że tak ma być.',
      fig: () => panel() + ground(100, 8, 112) + `<ellipse cx="86" cy="98" rx="26" ry="5" fill="${WAT}"/>` + cube(66, 56, 40) + `<path d="M74 98q-3 5 0 7q3 -2 0 -7z" fill="${WAT}" stroke="${ICED}" stroke-width="1.5"/>` +
        tx(86, 44, '0 °C', 'b', 'middle') + stool(30, 100, .72) + put(dummy({ pose: 'sit' }), 30, 100, .72) },

    { type: 'sim', id: 'krzywa', topic: 'B', title: 'Od lodu do pary',
      cap: 'Lód z zamrażarki, −20 °C, idzie na palnik. Patrz na wykres: w dwóch miejscach temperatura staje, choć palnik grzeje.',
      ctl: [{ k: 'm', label: 'Masa lodu', min: .5, max: 2, step: .5, val: 1, u: 'kg' }, { k: 'P', label: 'Moc palnika', min: 1000, max: 3000, step: 500, val: 2000, u: 'W' }],
      go: 'Grzej', T: v => v.m * 3056000 / v.P, speed: (v, T) => T / 7,
      draw(v, t, live) {
        const T = v.m * 3056000 / v.P, q = Math.min(3056, v.P * t / 1000 / v.m), [ph, temp, fi, fw] = ice(q), Qt = v.m * 3056;
        const X = k => 150 + k / 3056 * 176, Y = c => 196 - (c + 20) / 120 * 150, KN = [0, 42, 376, 796, 3056], CT = [-20, 0, 0, 100, 100];
        let o = '';
        [-20, 0, 50, 100].forEach(c => { o += `<path d="M150 ${r1(Y(c))}H326" stroke="#e3e1da"/>` + tx(140, Y(c) + 4, fmS(c), 's', 'end'); });
        const st = [1000, 2000, 2500, 5000].find(s => Qt / s <= 4) || 2000;
        for (let k = st; k <= Qt + 1e-9; k += st) o += `<path d="M${r1(X(k / v.m))} 196v5" stroke="${INK}" stroke-width="2"/>` + tx(X(k / v.m), 214, fmt(k, 0), 's', 'middle');
        o += `<path d="M150 34V196H330" fill="none" stroke="${INK}" stroke-width="2"/>` + tx(154, 30, 't [°C]', 's b') + tx(326, 188, 'Q [kJ]', 's b', 'end') + tx(156, Y(0) + 16, 'topnienie', 's') + tx(262, Y(100) - 8, 'wrzenie', 's', 'middle');
        o += `<polyline points="${KN.map((k, i) => r1(X(k)) + ',' + r1(Y(CT[i]))).join(' ')}" fill="none" stroke="#bbb" stroke-width="2" stroke-dasharray="4 4"/>`;
        const pts = KN.filter(k => k < q).map(k => [k, ice(k)[1]]).concat([[q, temp]]);
        o += `<polyline points="${pts.map(([k, c]) => r1(X(k)) + ',' + r1(Y(c))).join(' ')}" fill="none" stroke="${RED}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${r1(X(q))}" cy="${r1(Y(temp))}" r="6" fill="${YEL}" stroke="${INK}" stroke-width="2.5"/>`;
        const lw = fw * (16 + 24 * v.m), n0 = Math.round(2 + 2 * v.m), n = Math.ceil(fi * n0 - 1e-9), sz = 24 * Math.max(.5, Math.sqrt(fi));
        o += `<rect x="22" y="${r1(198 - lw)}" width="92" height="${r1(lw)}" fill="${WAT}"/>`;
        for (let i = 0; i < n; i++) o += cube(26 + (i % 3) * 30, 198 - sz - Math.floor(i / 3) * (sz + 2) - Math.max(0, lw - sz * .8), sz);
        if (ph === 3 && lw > 8) for (let i = 0; i < 7; i++) o += `<circle cx="${30 + (i * 23) % 78}" cy="${r1(194 - ((t / T * 900 + i * 37) % Math.max(8, lw - 6)))}" r="${3 + i % 3}" fill="none" stroke="#fff" stroke-width="2"/>`;
        if (ph === 3 || (ph === 2 && temp > 70)) o += steam(42, 192 - lw, 3, 26, ph === 3 ? .9 : (temp - 70) / 40);
        o += pot(20, 110, 96, 90) + `<rect x="30" y="202" width="76" height="7" rx="3" fill="${live ? RED : '#555'}" stroke="${INK}" stroke-width="2"/>` + ground(238, 0, 130) + (live ? flame(48, 236, .5) + flame(68, 236, .55) + flame(88, 236, .5) : '');
        return o + tx(68, 22, `${fmt(v.m, 1)} kg lodu`, 'b', 'middle') + tx(68, 40, 'na start −20 °C', 's', 'middle') + tx(68, 80, `${fmS(temp)} °C`, 'big', 'middle');
      },
      read(v, t, done) {
        const q = Math.min(3056, v.P * t / 1000 / v.m), [ph, temp] = ice(q);
        if (done) return `<span class="y">Na samo wrzenie poszło 74% ciepła.</span><span>razem ${fmt(v.m * 3056, 0)} kJ</span><span>${fmtT(t)}</span>`;
        if (!t) return `<span>${fmt(v.m, 1)} kg lodu, −20 °C</span><span>palnik ${v.P} W</span>`;
        return `<span class="y">${PHASE[ph]}</span><span>${fmS(temp)} °C</span><span>${fmtT(t)}</span>`;
      } },

    { type: 'task', id: 'S1', topic: 'B', kind: 'num', ans: 668, unit: 'kJ', title: 'Lód na czujniki',
      q: 'Po teście w saunie Zośka obkłada czujniki Mietka lodem: 2 kg lodu o temperaturze 0 °C. Ile ciepła pobierze ten lód, zanim cały się stopi? Wynik podaj w kJ.',
      nudge: 'Czy ten lód musi się jeszcze ogrzać, zanim zacznie się topić?',
      hint: 'Lód ma już temperaturę topnienia, więc liczymy tylko Q = m · c<sub>t</sub>.',
      sol: 'Q = m · c<sub>t</sub> = 2 kg · 334 000 J/kg = 668 000 J = <b>668 kJ</b>. Przez całe topnienie lód ma 0 °C. Całe to ciepło zabiera czujnikom Mietka.',
      miss: [[668000, 'To wynik w dżulach. Zamień na kilodżule.'], [334, 'Tyle pobiera 1 kg lodu. Tu są 2 kg.'], [167, 'Masę trzeba pomnożyć przez c<sub>t</sub>, a nie dzielić.']],
      fig: () => ground(136, 0, 240) + [[14, 108], [44, 108], [74, 108], [104, 108], [29, 80], [59, 80], [89, 80]].map(([x, y]) => cube(x, y, 28)).join('') + stool(186, 136, .66) + put(dummy({ pose: 'sit', fx: 'sweat' }), 186, 136, .66) +
        tx(12, 24, '2 kg lodu, 0 °C', 'b') + tx(12, 46, sub('c', 't', ' = 334 000 J/kg'), 's b') + tx(150, 60, 'Q = ?', 'big') },

    { type: 'task', id: 'S2', topic: 'B', kind: 'mc', ans: 3, title: 'Awaria termometru?',
      opts: ['Termometr się zepsuł', 'Palnik na chwilę zgasł', 'Lód przestał pobierać ciepło', 'Ciepło rozrywa wiązania cząsteczek'],
      why: ['Termometr jest sprawny. Po stopieniu lodu znowu pokaże wzrost.', 'Palnik działa cały czas. Ciepło płynie, tylko temperatura stoi.', 'Pobiera, i to dużo. Tyle że to ciepło nie podnosi temperatury.', null],
      q: 'Mietek grzeje lód na palniku i co minutę zapisuje temperaturę. Przez kilka minut termometr pokazuje 0 °C, choć palnik cały czas działa. Mietek zgłasza awarię. Dlaczego temperatura nie rośnie?',
      nudge: 'Na co może iść ciepło z palnika, jeśli nie na podnoszenie temperatury?',
      hint: 'Co dzieje się z lodem w tym czasie? Zobacz symulację „Od lodu do pary”.',
      sol: 'Trwa <b>topnienie</b>. Ciepło idzie na rozrywanie wiązań w krysztale lodu, a nie na przyspieszanie cząsteczek, więc temperatura stoi. Wzrośnie dopiero, gdy cały lód się stopi. Termometr wraca z serwisu z dopiskiem „sprawny”.',
      fig: () => `<path d="M40 112L74 82H170L214 26" fill="none" stroke="${RED}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M40 82H170" stroke="#bbb" stroke-width="2" stroke-dasharray="4 4"/><path d="M40 12V126H230" fill="none" stroke="${INK}" stroke-width="2.5"/>` +
        tx(34, 87, '0', 's', 'end') + tx(46, 22, 't [°C]', 's b') + tx(228, 118, 'czas', 's b', 'end') + tx(122, 68, '?', 'big', 'middle') + tx(122, 104, 'palnik działa', 's', 'middle') },

    { type: 'task', id: 'S4', topic: 'B', kind: 'num', ans: 1130, unit: 'kJ', title: 'Garnek bez nadzoru',
      q: 'Mietek miał pilnować garnka z 0,5 kg wrzącej wody. Przewijał telefon. Ile ciepła trzeba dostarczyć, żeby cała ta woda wyparowała? Woda ma już 100 °C. Wynik podaj w kJ.',
      nudge: 'Która wielkość mówi, ile ciepła trzeba na wyparowanie każdego kilograma wody?',
      hint: 'Q = m · c<sub>p</sub>, gdzie c<sub>p</sub> = 2 260 000 J/kg.',
      sol: 'Q = 0,5 kg · 2 260 000 J/kg = 1 130 000 J = <b>1130 kJ</b>. To ponad pięć razy więcej, niż trzeba na ogrzanie tej wody od 0 °C do 100 °C. Czasu było dużo. Mietek go nie zmarnował: przewinął cały feed.',
      miss: [[1130000, 'To wynik w dżulach. Zamień na kilodżule.'], [2260, 'Tyle trzeba na 1 kg wody. Tu jest 0,5 kg.'], [4520, 'Masę trzeba pomnożyć przez c<sub>p</sub>, a nie dzielić.'], [210, 'To ciepło na ogrzanie tej wody od 0 °C do 100 °C. Tu woda już wrze i ma wyparować.']],
      fig: () => `<rect x="22" y="72" width="86" height="34" fill="${WAT}"/>` + steam(40, 64, 3, 26) + pot(20, 54, 90, 52) + stove(6, 106, 118, 1) + tx(65, 94, '0,5 kg', 'b', 'middle') +
        put(phone(), 148, 146, .66) + tx(232, 28, '100 °C', 'b', 'end') + tx(232, 50, sub('c', 'p', ' = 2 260 000 J/kg'), 's', 'end') + tx(232, 100, 'Q = ?', 'big', 'end') },

    { type: 'task', id: 'S5', topic: 'B', kind: 'num', ans: 355, unit: 'kJ', title: 'Lód z zamrażarki',
      q: 'Zośka wyjmuje z zamrażarki labu 1 kg lodu o temperaturze −10 °C. Ile ciepła trzeba, żeby zamienić go w wodę o temperaturze 0 °C? Wynik podaj w kJ.',
      nudge: 'Przez ile etapów musi przejść lód z zamrażarki, zanim stanie się wodą?',
      hint: 'Dwa etapy. 1) Ogrzanie lodu do 0 °C: Q₁ = m · c<sub>lodu</sub> · ΔT. 2) Topnienie: Q₂ = m · c<sub>t</sub>. Dodaj je.',
      sol: 'Q₁ = 1 kg · 2100 J/(kg·°C) · 10 °C = 21 000 J. Q₂ = 1 kg · 334 000 J/kg = 334 000 J. Razem Q = 355 000 J = <b>355 kJ</b>. Prawie całe ciepło idzie na samo topnienie.',
      miss: [[334, 'To tylko topnienie. Najpierw trzeba jeszcze ogrzać lód od −10 °C do 0 °C.'], [21, 'To tylko ogrzanie lodu. Dodaj ciepło topnienia.'], [355000, 'To wynik w dżulach. Zamień na kilodżule.'], [376, 'Lód ma ciepło właściwe 2100 J/(kg·°C), a nie 4200 jak woda.']],
      fig: () => cube(14, 72, 40) + arrow(62, 92, 92, 92, INK, 2.5) + tx(77, 82, '1', 'b', 'middle') + cube(98, 72, 40) + arrow(146, 92, 176, 92, INK, 2.5) + tx(161, 82, '2', 'b', 'middle') +
        `<path d="M184 112h44v-14q-22 -10 -44 0z" fill="${WAT}" stroke="${INK}" stroke-width="2"/>` + tx(34, 134, '−10 °C', 's b', 'middle') + tx(118, 134, '0 °C', 's b', 'middle') + tx(206, 134, '0 °C', 's b', 'middle') +
        tx(12, 22, sub('c', 'lodu', ' = 2100 J/(kg·°C)'), 's') + tx(12, 44, sub('c', 't', ' = 334 000 J/kg'), 's') },

    { type: 'sim', id: 'przemiany', topic: 'B', title: 'Sześć przemian',
      cap: 'Trzy stany, sześć przejść między nimi. Wybierz przemianę i sprawdź, czy ciało pobiera ciepło, czy je oddaje.',
      vb: '0 0 340 262',
      ctl: [{ k: 'n', label: 'Przemiana', min: 0, max: 5, step: 1, val: 0, f: v => PRZ[v][0] }],
      go: 'Pokaż', T: () => 2,
      draw(v, t, live, done) {
        const [name, a, b, hot] = PRZ[v.n], col = hot ? RED : BLUE, p = live ? t / 2 : 1;
        let o = '';
        PRZ.forEach(([, x, y], j) => { if (j !== +v.n) { const [x1, y1, x2, y2] = parrow(x, y); o += arrow(x1, y1, x2, y2, '#C9C9C9', 2.5); } });
        const [x1, y1, x2, y2] = parrow(a, b, p);
        o += arrow(x1, y1, x2, y2, col, 5);
        Object.entries(ST).forEach(([k, [n, x, y]]) => {
          const on = (k === a && !done) || (k === b && done);
          o += `<circle cx="${x}" cy="${y}" r="40" fill="#fff" stroke="${on ? YEL : INK}" stroke-width="${on ? 6 : 2.5}"/>` + (on ? `<circle cx="${x}" cy="${y}" r="43" fill="none" stroke="${INK}" stroke-width="1.5"/>` : '') +
            PAT[k].map(([dx, dy]) => `<circle cx="${x + dx}" cy="${y + dy}" r="6.5" fill="${WAT}" stroke="${INK}" stroke-width="1.3"/>`).join('') + tx(x, k === 'g' ? 16 : 258, n, 's b', 'middle');
        });
        if (live) o += MINI[a].map(([dx, dy], i) => { const [ex, ey] = MINI[b][i]; return `<circle cx="${r1(x2 + dx + (ex - dx) * p)}" cy="${r1(y2 + dy + (ey - dy) * p)}" r="4.5" fill="${col}" stroke="${INK}" stroke-width="1.3"/>`; }).join('');
        return o + tx(170, 164, name, 'big', 'middle') + tx(170, 182, hot ? 'pobiera ciepło' : 'oddaje ciepło', `s b ${hot ? 'red' : 'blue'}`, 'middle');
      },
      read(v) {
        const [name, a, b, hot, ex] = PRZ[v.n];
        return `<span class="y">${name}: ${ST[a][0]} → ${ST[b][0]}</span><span${hot ? ' class="r"' : ''}>${hot ? 'pobiera ciepło' : 'oddaje ciepło'}</span><span>${ex}</span>`;
      } },

    { type: 'task', id: 'S3', topic: 'B', kind: 'mc', ans: 2, title: 'Szron na szybie',
      opts: ['Krzepnięcie', 'Skraplanie', 'Resublimacja', 'Sublimacja'],
      why: ['Krzepnięcie to ciecz → ciało stałe. Tu nie było etapu wody.', 'Skraplanie to gaz → ciecz. Tu od razu powstał lód.', null, 'Sublimacja idzie w drugą stronę: ciało stałe → gaz.'],
      q: 'Mroźny poranek, −10 °C. Szyba auta Szefa jest pokryta szronem, a Mietek już skrobie. Para wodna z powietrza zamieniła się od razu w lód, bez etapu wody. Jak nazywa się ta przemiana?',
      nudge: 'Jaki stan skupienia był na początku, jaki na końcu i jak nazywa się taki przeskok?',
      hint: 'Gaz przechodzi od razu w ciało stałe. Zobacz symulację „Sześć przemian”.',
      sol: 'Przejście gazu bezpośrednio w ciało stałe to <b>resublimacja</b>. Odwrotna przemiana, z ciała stałego w gaz, to sublimacja. Szef mówi, że szron to wina Mietka.',
      fig: () => `<path d="M20 128L50 28H160L188 128Z" fill="#BFE4F7" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + [[64, 50, 9], [110, 44, 7], [140, 64, 10], [84, 84, 8], [52, 108, 9], [124, 104, 11], [166, 112, 7]].map(([x, y, s]) => frost(x, y, s)).join('') +
        `<path d="M196 82L176 92" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>` + put(dummy({ pose: 'push' }), 220, 146, .55, 1) + tx(232, 24, '−10 °C', 'b blue', 'end') },

    { type: 'task', id: 'S6', topic: 'B', kind: 'mc', ans: 0, title: 'Mokry Mietek',
      opts: ['Woda paruje i zabiera ciepło', 'Woda skrapla się na Mietku', 'Woda oddaje Mietkowi ciepło', 'Czujnik zamókł i się zepsuł'],
      why: [null, 'Skraplanie zachodzi, gdy para trafia na coś zimnego. Tu woda z Mietka znika.', 'Gdyby oddawała ciepło, Mietek by się grzał. A on stygnie.', 'Czujnik jest wodoodporny. Mietek też, z grubsza.'],
      q: 'Po teście w basenie Mietek wychodzi z wody. Czujnik na jego plecach pokazuje, że Mietek stygnie, choć w hali jest 25 °C. Dlaczego mokry Mietek się wychładza?',
      nudge: 'Co z czasem dzieje się z wodą na plecach Mietka i czego ta zmiana potrzebuje?',
      hint: 'Która przemiana zachodzi z wodą na mokrej powierzchni? Pobiera ciepło czy je oddaje?',
      sol: 'Woda na Mietku <b>paruje</b>. Parowanie wymaga ciepła, a pobiera je od najbliższego ciała, czyli od Mietka. Dlatego po basenie warto się szybko wytrzeć. Ręcznik Mietka jest w serwisie.',
      fig: () => `<rect x="130" y="118" width="110" height="32" fill="${WAT}"/><path d="M144 92V136M160 92V136M144 102h16M144 114h16" fill="none" stroke="#8A949E" stroke-width="3.5" stroke-linecap="round"/>` + ground(118, 0, 130) +
        put(dummy(), 78, 118, .78) + steam(54, 36, 3, 24, .8) +
        [[48, 74], [108, 64], [54, 104], [104, 98]].map(([x, y]) => `<path d="M${x} ${y}q-4 7 0 9q4 -2 0 -9z" fill="${WAT}" stroke="${INK}" stroke-width="1.5"/>`).join('') +
        `<rect x="142" y="18" width="90" height="28" rx="6" fill="${INK}"/>` + tx(152, 37, 'czujnik: ↓', 'lab') + tx(232, 72, 'hala 25 °C', 's b', 'end') },

    { type: 'swipe', id: 'sw-b', topic: 'B', items: [
      { id: 'B1', t: 'Lód w 0 °C może pobierać ciepło i się nie ogrzewać.', v: true, why: 'Całe ciepło idzie na topnienie. Temperatura stoi, aż lód zniknie.' },
      { id: 'B2', t: 'Parowanie zachodzi tylko w temperaturze wrzenia.', v: false, why: 'Kałuża paruje i w 15 °C. Wrzenie to parowanie w całej objętości cieczy.' },
      { id: 'B3', t: 'Krzepnąca woda oddaje ciepło otoczeniu.', v: true, why: 'Oddaje dokładnie tyle, ile lód pobrał przy topnieniu.' },
      { id: 'B4', t: 'Suchy lód topi się w kałużę.', v: false, why: 'Suchy lód to zamrożony dwutlenek węgla. Sublimuje: od razu zmienia się w gaz.' },
      { id: 'B5', t: 'Odparowanie wody wymaga więcej ciepła niż stopienie tej samej masy lodu.', v: true, why: '2 260 000 J/kg kontra 334 000 J/kg. Prawie siedem razy więcej.' }] },

    /* ===== C: jak wędruje ciepło ===== */
    { type: 'law', id: 'wzory-c', topic: 'C', title: 'Jak wędruje ciepło',
      forms: ['ciepłe → zimne', 'przewodnictwo', 'konwekcja', 'promieniowanie'],
      law: 'Ciepło płynie od cieplejszego do zimniejszego: w ciałach stałych przez przewodnictwo, w cieczach i gazach przez konwekcję, w próżni przez promieniowanie.',
      cap: 'Ciepło idzie od cieplejszego do zimniejszego. Sprawdziłem łyżeczką w herbacie Szefa. Raz wystarczy.',
      fig: () => panel() + ground(100, 8, 112) + `<path d="M86 72L100 34" stroke="#8A949E" stroke-width="5" stroke-linecap="round"/>` + put(mug(0, 0, RED), 68, 56, .6) + steam(78, 48, 2, 12, .8) +
        put(dummy({ fx: '!' }), 36, 100, .7) },

    { type: 'sim', id: 'pinezki', topic: 'C', title: 'Pinezki na wosku',
      cap: 'Pinezki trzymają się prętów na wosku, który mięknie w 45 °C. Gdy dojdzie do nich ciepło z palnika, spadają.',
      ctl: [{ k: 'tm', label: 'Czas grzania', min: 60, max: 600, step: 60, val: 240, u: 's' }],
      go: 'Zapal palnik', T: v => v.tm,
      draw(v, t, live, done) {
        const on = t > 0;
        let o = ground(246, 0, 340) + `<rect x="30" y="40" width="26" height="184" rx="4" fill="${on ? RED : MET}" stroke="${INK}" stroke-width="2.5"/><rect x="22" y="224" width="42" height="8" rx="2" fill="#555"/>` + (on ? flame(36, 246, .4) + flame(50, 246, .4) : '');
        RODS.forEach(([n, a, c], j) => {
          const y = 66 + j * 46;
          o += `<rect x="56" y="${y - 6}" width="252" height="12" rx="3" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
          for (let i = 0; i < 28; i++) { const op = clamp((rodT((i + .5) / 100, t, a) - 22) / 100, 0, 1) * .85; if (op > .02) o += `<rect x="${57 + i * 9}" y="${y - 5}" width="9" height="10" fill="${RED}" opacity="${r1(op)}"/>`; }
          o += tx(64, y - 12, n, 's b');
          PINS.forEach(x => {
            const tf = tFall(x, a), f = t >= tf ? (done ? 1 : clamp((t - tf) / (.06 * v.tm), 0, 1)) : 0, px = 56 + x * 900, py = y + 7 + f * (232 - y);
            o += (f < 1 ? `<ellipse cx="${px}" cy="${y + 7}" rx="5" ry="3.5" fill="${YEL}" stroke="${INK}" stroke-width="1.2"/>` : '') +
              `<g transform="translate(${r1(px)} ${r1(py)}) rotate(${r1(f * 90)})"><path d="M0 0V14" stroke="${INK}" stroke-width="2.5"/><circle cx="0" cy="2" r="3.5" fill="#ddd" stroke="${INK}" stroke-width="1.5"/></g>`;
          });
        });
        return o;
      },
      read(v, t, done) {
        const n = RODS.map(([, a]) => PINS.filter(x => tFall(x, a) <= t).length);
        if (!done) return `<span>${fmtT(t)}</span><span>spadło ${n.reduce((s, x) => s + x, 0)} z 16 pinezek</span>`;
        return `<span class="y">Szkło: zero pinezek. To izolator.</span><span>miedź ${n[0]}, aluminium ${n[1]}</span><span>żelazo ${n[2]}, szkło ${n[3]}</span>`;
      } },

    { type: 'task', id: 'H1', topic: 'C', kind: 'mc', ans: 2, title: 'Łyżeczki Szefa',
      opts: ['Metalowa, bo jest cięższa', 'Drewniana, bo jest grubsza', 'Metalowa, bo metal dobrze przewodzi', 'Obie tak samo'],
      why: ['Ciężar nie ma tu znaczenia. Liczy się materiał.', 'Grubość nie pomoże. Drewno to izolator, ciepło idzie przez nie bardzo wolno.', null, 'Metal i drewno przewodzą ciepło zupełnie inaczej. Zobacz pinezki w symulacji.'],
      q: 'W kubku Szefa z gorącą herbatą stoją dwie łyżeczki: metalowa i drewniana. Która szybciej zrobi się gorąca przy uchwycie?',
      nudge: 'Od czego zależy, jak szybko ciepło wędruje wzdłuż łyżeczki?',
      hint: 'Zobacz symulację z pinezkami. Z których prętów pinezki spadały najszybciej?',
      sol: '<b>Metalowa</b>. Metale dobrze przewodzą ciepło, a drewno jest izolatorem. Dlatego garnki mają drewniane albo plastikowe uchwyty.',
      fig: () => `<path d="M108 74L84 14" stroke="#8A949E" stroke-width="6" stroke-linecap="round"/><path d="M132 74L152 10" stroke="${WOOD}" stroke-width="9" stroke-linecap="round"/>` + mug(92, 62, RED) + steam(106, 54, 2, 24, .8) +
        tx(74, 30, 'metal', 's b', 'end') + tx(162, 30, 'drewno', 's b') + ground(132, 40, 200) },

    { type: 'task', id: 'H4', topic: 'C', kind: 'mc', ans: 1, title: 'Kurtka w chłodni',
      opts: ['Puch sam wytwarza ciepło', 'Więzi powietrze, a ono słabo przewodzi', 'Nie wpuszcza zimna do środka', 'Puch szybko przewodzi ciepło'],
      why: ['Puch nie ma w sobie źródła ciepła. Grzeje Zośka, puch tylko trzyma to ciepło.', null, 'Zimno nigdzie nie płynie. Płynie ciepło, z Zośki na zewnątrz, a puch ten wypływ spowalnia.', 'Odwrotnie. Gdyby przewodził dobrze, ciepło uciekałoby z Zośki błyskawicznie.'],
      q: 'Test w chłodni: −20 °C. Zośka wkłada kurtkę puchową. Mietek nie, bo nie ma rozmiaru. Dlaczego puch tak dobrze chroni przed zimnem?',
      nudge: 'Co dobra kurtka robi z ciepłem, które już jest w ciele Zośki?',
      hint: 'Między włóknami puchu jest mnóstwo małych przestrzeni. Co w nich siedzi?',
      sol: 'Między włóknami puchu jest uwięzione <b>powietrze</b>, a ono bardzo słabo przewodzi ciepło. Kurtka jest więc <b>izolatorem</b>: ciepło z ciała Zośki ucieka bardzo powoli. Mietek stygnie w samej koszulce. Szef obiecał kurtkę w przyszłym kwartale.',
      fig: () => ground(140, 0, 240) + `<rect x="150" y="10" width="84" height="40" rx="6" fill="${INK}"/>` + tx(160, 27, 'CHŁODNIA', 'lab') + tx(160, 44, '−20 °C', 'lab') +
        put(dummy({ who: ZOSKA }) + `<rect x="-19" y="-82" width="38" height="44" rx="12" fill="${RED}" stroke="${INK}" stroke-width="2.5"/><path d="M-19 -68h38M-19 -54h38M0 -82v44" stroke="${INK}" stroke-width="1.8"/>`, 62, 140, .72) +
        put(dummy({ fx: '!' }), 136, 140, .72) + [[24, 26], [100, 24], [196, 78], [214, 116], [176, 104]].map(([x, y]) => frost(x, y, 6).replace(/#fff/g, ICED)).join('') },

    { type: 'sim', id: 'konwekcja', topic: 'C', title: 'Grzałka: dół czy góra?',
      cap: 'Kropki płyną razem z wodą. Szef twierdzi, że miejsce grzałki nie ma znaczenia. Sprawdź oba warianty.',
      ctl: [{ k: 'g', type: 'seg', label: 'Grzałka', reset: true, opts: [['dol', 'Grzałka na dole'], ['gora', 'Grzałka na górze']], val: 'dol' }],
      go: 'Włącz', T: () => 10, speed: (v, T) => T / 5,
      draw(v, t, live, done) {
        const b = v.g === 'dol', [top, bot, f] = conv(b, t), on = t > 0;
        const tz = y => b ? bot + (top - bot) * (200 - y) / 140 : bot + (top - bot) * Math.exp(-(y - 60) / 28);
        let o = ground(238, 0, 340) + `<defs><linearGradient id="ci-cvg" x1="0" y1="0" x2="0" y2="1">${[0, .15, .35, 1].map(s => `<stop offset="${s}" stop-color="${tcol(tz(60 + s * 140))}"/>`).join('')}</linearGradient></defs><rect x="62" y="60" width="216" height="140" fill="url(#ci-cvg)" opacity=".6"/>`;
        const ph = 2 * Math.PI / 2.5 * (t - 2 * (1 - Math.exp(-t / 2))), Tm = (top + bot) / 2;
        TRC.forEach((p, i) => {
          let x, y, c;
          if (b) { const cx = p.s < 0 ? 115 : 225, th = p.a + p.s * ph, cs = Math.cos(th); x = cx + 46 * p.r * cs; y = 130 + 56 * p.r * Math.sin(th); c = Tm - p.s * 7 * f * cs * p.r; }
          else { x = 72 + p.x * 196 + 3 * Math.sin(t * 2 + i); y = 68 + p.y * 124 + 3 * Math.cos(t * 1.7 + i * 1.3); c = tz(y); }
          o += `<circle cx="${r1(x)}" cy="${r1(y)}" r="5" fill="${tcol(c)}" stroke="${INK}" stroke-width="1.2"/>`;
        });
        if (b && on) o += `<g opacity=".7">${arrow(170, 182, 170, 86, '#FF7A1A', 4)}${arrow(78, 86, 78, 182, BLUE, 4)}${arrow(262, 86, 262, 182, BLUE, 4)}</g>`;
        o += b ? `<rect x="120" y="202" width="100" height="8" rx="3" fill="${on ? RED : '#555'}" stroke="${INK}" stroke-width="2"/>` + (on ? flame(145, 236, .5) + flame(170, 236, .55) + flame(195, 236, .5) : '')
          : `<path d="M100 24V78H240V24" fill="none" stroke="${on ? RED : '#777'}" stroke-width="7" stroke-linejoin="round"/>` + tx(250, 30, 'grzałka', 's b');
        o += `<path d="M60 40V200H280V40" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>` + tx(54, 76, `${fmt(top, 0)} °C`, 's b', 'end') + tx(54, 92, 'góra', 's', 'end') + tx(54, 180, 'dół', 's', 'end') + tx(54, 196, `${fmt(bot, 0)} °C`, 's b', 'end');
        return o + put(dummy({ fx: done && !b ? '!' : '' }), 312, 238, .68);
      },
      read(v, t, done) {
        const b = v.g === 'dol', [top, bot] = conv(b, t), s = `<span>góra ${fmt(top, 0)} °C</span><span>dół ${fmt(bot, 0)} °C</span>`;
        if (done) return `<span class="y">${b ? 'Ciepła woda w górę, zimna w dół. Grzeje się całość.' : 'Ciepła zostaje na górze. Na dnie dalej zimno.'}</span>${s}`;
        return s + `<span>${fmt(t, 1)} min</span>`;
      } },

    { type: 'task', id: 'H2', topic: 'C', kind: 'mc', ans: 0, title: 'Grzejnik w hali',
      opts: ['Nisko, przy podłodze', 'Pod sufitem', 'Na środku ściany', 'Wszędzie zagrzeje tak samo'],
      why: [null, 'Ciepłe powietrze zostałoby pod sufitem. Na dole byłoby zimno.', 'Lepiej niż pod sufitem, ale chłodne powietrze przy podłodze zostanie zimne.', 'Nie tak samo. Ciepłe powietrze idzie w górę, więc grzejnik na górze grzeje głównie sufit.'],
      q: 'Szef kazał ogrzać halę testową i dał Mietkowi jeden grzejnik. Gdzie Mietek powinien go zamontować, żeby ogrzał całe pomieszczenie?',
      nudge: 'Jak ciepło od jednego grzejnika dociera do najdalszych kątów hali?',
      hint: 'Ciepłe powietrze jest rzadsze od zimnego. W którą stronę się porusza?',
      sol: '<b>Nisko, przy podłodze</b>. Ciepłe powietrze unosi się do góry, a chłodne opada i wraca do grzejnika. Powstaje krążenie powietrza, czyli <b>konwekcja</b>, które ogrzewa całą halę. Mietek chciał pod sufit, bo miał już drabinę.',
      fig: () => `<rect x="10" y="8" width="220" height="132" fill="none" stroke="${INK}" stroke-width="3"/>` + [[150, 16], [150, 62], [150, 108]].map(([x, y]) => `<rect x="${x}" y="${y}" width="56" height="24" rx="3" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="5 4"/>` + tx(x + 28, y + 19, '?', 'b', 'middle')).join('') +
        `<path d="M40 140V30M66 140V30M40 50h26M40 76h26M40 102h26M40 128h26" stroke="#8A949E" stroke-width="3"/>` + put(dummy({ pose: 'push' }), 92, 140, .62) +
        `<rect x="108" y="78" width="34" height="24" rx="3" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M116 78v24M125 78v24M134 78v24" stroke="${INK}" stroke-width="1.5"/>` },

    { type: 'task', id: 'H6', topic: 'C', kind: 'mc', ans: 0, title: 'Bryza nad morzem',
      opts: ['Od morza w stronę lądu', 'Od lądu w stronę morza', 'Pionowo w dół', 'W dzień nie ma wiatru'],
      why: [null, 'Tak wieje w nocy, kiedy to ląd jest chłodniejszy od morza.', 'Nad morzem powietrze opada, ale przy ziemi płynie w bok.', 'Jest, i to prawie codziennie. Ma nawet nazwę: bryza.'],
      q: 'Ten sam wyjazd nad morze. Słoneczny dzień, ląd nagrzewa się szybciej niż woda. Nad plażą ciepłe powietrze się unosi. Skąd przy ziemi wieje wtedy wiatr?',
      nudge: 'Jak wyglądałoby krążenie powietrza przy grzejniku, gdyby grzejnikiem była plaża?',
      hint: 'Na miejsce unoszącego się ciepłego powietrza musi napłynąć inne. Skąd przyjdzie chłodne?',
      sol: 'Ciepłe powietrze nad lądem unosi się, a na jego miejsce napływa chłodniejsze <b>znad morza</b>. To bryza morska, czyli konwekcja w skali plaży. W nocy kierunek się odwraca. Parawan Mietka pracuje w obie strony.',
      fig: () => `<rect x="0" y="100" width="120" height="50" fill="${SAND}"/><rect x="120" y="100" width="120" height="50" fill="${WAT}"/><path d="M134 114q8 -6 16 0t16 0M196 112q8 -6 16 0t16 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` + ground(100, 0, 120) +
        sun(120, 26, 14) + arrow(70, 90, 70, 46, '#FF7A1A', 4) + tx(78, 66, 'ciepłe', 's b') + put(dummy(), 28, 100, .6) + tx(180, 76, '?', 'big', 'middle') + tx(60, 134, 'ląd', 'b', 'middle') + tx(180, 138, 'morze', 'b', 'middle') },

    { type: 'sim', id: 'lampa', topic: 'C', title: 'Czarna czy błyszcząca',
      cap: 'Dwie puszki z wodą, jedna lampa. Zmień odległość albo wypompuj powietrze. Termometry powiedzą resztę.',
      ctl: [{ k: 'd', label: 'Odległość od lampy', min: 20, max: 60, step: 10, val: 30, u: 'cm' }, { k: 'o', type: 'seg', label: 'Wokół puszek', reset: true, opts: [['pow', 'Powietrze'], ['proz', 'Próżnia']], val: 'pow' }],
      go: 'Włącz lampę', T: () => 10,
      draw(v, t) {
        const tb = rad(v, t, .95), ts = rad(v, t, .15), dx = 36 + (v.d - 20) * 2.1, xb = 170 - dx, xs = 170 + dx, on = t > 0;
        let o = '';
        if (v.o === 'proz') o += `<path d="M20 224V60Q20 20 60 20H280Q320 20 320 60V224" fill="#EAF6FF" stroke="#7FB6D6" stroke-width="3"/>` + tx(30, 212, 'próżnia', 's b blue') + `<rect x="12" y="224" width="316" height="8" rx="2" fill="#777"/>`;
        o += `<path d="M170 0V16" stroke="${INK}" stroke-width="2.5"/>` + (on ? `<circle cx="170" cy="44" r="26" fill="${YEL}" opacity=".35"/>` : '') + `<ellipse cx="170" cy="42" rx="13" ry="9" fill="${on ? YEL : '#ddd'}" stroke="${INK}" stroke-width="2"/><path d="M142 40Q170 4 198 40Z" fill="${MET}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
        if (on) [-1, 1].forEach(s => { const x = s < 0 ? xb + 25 : xs - 25; [0, 1, 2].forEach(j => { o += wave(170 + s * (6 + 6 * j), 50, x, 162 + j * 16, t * 6 + j); }); });
        if (on) [0, 1].forEach(j => { o += wave(xs - 27, 168 + j * 18, xs - 44, 182 + j * 18, t * 6 + j, '#FFB27A'); });
        o += `<defs><linearGradient id="ci-shn" x1="0" x2="1"><stop offset="0" stop-color="#8D9AA6"/><stop offset=".35" stop-color="#F4F7FA"/><stop offset=".6" stop-color="#B9C3CC"/><stop offset="1" stop-color="#E9EEF2"/></linearGradient></defs>`;
        [[xb, '#222', tb, 'czarna'], [xs, 'url(#ci-shn)', ts, 'błyszcząca']].forEach(([x, f, c, n]) => {
          o += `<rect x="${r1(x - 24)}" y="150" width="48" height="72" rx="6" fill="${f}" stroke="${INK}" stroke-width="2.5"/>` + thermo(x, 100, 40, c, 20, 80) + tx(x, 84, `${fmt(c, 0)} °C`, 's b', 'middle') + tx(x, 246, n, 's', 'middle');
        });
        return o + (v.o === 'pow' ? ground(224, 0, 340) : '');
      },
      read(v, t, done) {
        const s = `<span>czarna ${fmt(rad(v, t, .95), 1)} °C</span><span>błyszcząca ${fmt(rad(v, t, .15), 1)} °C</span>`;
        if (done) return `<span class="y">${v.o === 'pow' ? 'Czarna pochłania, błyszcząca odbija.' : 'Próżnia nie przeszkadza. Promieniowanie leci bez powietrza.'}</span>${s}`;
        return s + `<span>${fmt(t, 1)} min</span>`;
      } },

    { type: 'task', id: 'H3', topic: 'C', kind: 'mc', ans: 2, title: 'Ciepło ze Słońca',
      opts: ['Przez przewodnictwo', 'Przez konwekcję', 'Przez promieniowanie', 'Nie dociera, Słońce tylko świeci'],
      why: ['Przewodnictwo potrzebuje stykających się cząsteczek. W próżni ich nie ma.', 'Konwekcja to ruch cieczy albo gazu. W próżni nie ma czego poruszać.', null, 'Dociera, i to sporo. Mietek na dachu nagrzewa się po kilku minutach.'],
      q: 'Mietek leży na dachu labu, bo Szef sprawdza, czy jego farba blaknie na słońcu. Między Słońcem a Ziemią jest prawie pusta przestrzeń. Jak ciepło ze Słońca dociera do Mietka?',
      nudge: 'Co jest między Słońcem a Ziemią, a raczej czego tam brakuje?',
      hint: 'Przewodnictwo i konwekcja potrzebują cząsteczek. Który sposób ich nie potrzebuje?',
      sol: 'Przez <b>promieniowanie</b>. Tylko ono nie potrzebuje żadnej substancji i przenosi energię nawet przez próżnię. Farba Mietka blaknie. Szef zamówił drugą warstwę.',
      fig: () => `<rect x="0" y="0" width="240" height="150" fill="#1E2A44"/>` + [[80, 20], [130, 34], [104, 120], [160, 130], [152, 54], [92, 104], [226, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#fff"/>`).join('') +
        sun(46, 74, 26) + `<circle cx="204" cy="86" r="24" fill="${WAT}" stroke="${INK}" stroke-width="2.5"/><path d="M188 78q8 -8 16 0t12 6M192 98q6 -4 12 0" fill="none" stroke="#3AA45A" stroke-width="4" stroke-linecap="round"/>` +
        put(dummy(), 204, 64, .22) + `<text x="124" y="80" class="s b" text-anchor="middle" style="fill:#fff;stroke:none">próżnia</text>` },

    { type: 'task', id: 'H5', topic: 'C', kind: 'mc', ans: 3, title: 'Termos Szefa',
      opts: ['Tylko promieniowanie', 'Tylko konwekcję', 'Promieniowanie i konwekcję', 'Przewodnictwo i konwekcję'],
      why: ['Odwrotnie: promieniowanie jako jedyne przechodzi przez próżnię.', 'Konwekcję tak, ale przewodnictwo też potrzebuje cząsteczek.', 'Promieniowanie przechodzi przez próżnię. Dlatego ścianki są jeszcze posrebrzane.', null],
      q: 'Szef bierze herbatę w termosie na test w terenie. Termos ma podwójne ścianki, a między nimi jest próżnia. Które sposoby przekazywania ciepła ta próżnia blokuje?',
      nudge: 'Co właściwie znajduje się w próżni między ściankami termosu?',
      hint: 'Które dwa sposoby potrzebują cząsteczek, żeby działać?',
      sol: 'W próżni nie ma cząsteczek, więc nie ma <b>przewodnictwa</b> ani <b>konwekcji</b>. Promieniowanie przez próżnię przechodzi, dlatego ścianki termosu są posrebrzane: lustro odbija je z powrotem do środka. Herbata Szefa trzyma 70 °C do wieczora.',
      fig: () => `<rect x="80" y="22" width="76" height="120" rx="14" fill="${MET}" stroke="${INK}" stroke-width="2.5"/><rect x="90" y="36" width="56" height="98" rx="9" fill="#fff" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"/><rect x="98" y="44" width="40" height="82" rx="6" fill="#C96A3A" stroke="${INK}" stroke-width="2"/><rect x="92" y="10" width="52" height="16" rx="4" fill="#555" stroke="${INK}" stroke-width="2"/>` +
        arrow(190, 62, 150, 76, INK, 2.5) + tx(234, 52, 'próżnia', 's b', 'end') + tx(70, 90, 'herbata', 's b', 'end') + tx(70, 108, 'Szefa', 's b', 'end') + arrow(72, 98, 96, 98, INK, 2) },

    { type: 'swipe', id: 'sw-c', topic: 'C', items: [
      { id: 'C1', t: 'Ciepło może dotrzeć przez próżnię.', v: true, why: 'Promieniowaniem. Tak dociera do nas ciepło ze Słońca.' },
      { id: 'C2', t: 'Metalowa poręcz zimą jest zimniejsza od drewnianej ławki obok.', v: false, why: 'Mają tę samą temperaturę. Metal szybciej zabiera ciepło z dłoni, więc wydaje się zimniejszy.' },
      { id: 'C3', t: 'Ciepłe powietrze unosi się do góry.', v: true, why: 'Jest rzadsze od zimnego. Dlatego pod sufitem jest cieplej.' },
      { id: 'C4', t: 'Czarna koszulka w słońcu nagrzewa się tak samo jak biała.', v: false, why: 'Ciemna pochłania więcej promieniowania, jasna więcej odbija.' },
      { id: 'C5', t: 'Styropian dobrze izoluje, bo jest w nim dużo powietrza.', v: true, why: 'Powietrze zamknięte w małych komórkach bardzo słabo przewodzi ciepło.' }] }
  ],
  /* Sprawdzian: jeden wariant na zadanie (of = id zadania), ta sama fizyka, inne liczby, inne słowa */
  variants: [
    { of: 'E3', ans: 363, unit: 'K', calc: () => 90 + 273,
      q: 'Mietek testuje saunę w labie. Termometr na ścianie pokazuje 90 °C. Szef chce mieć w raporcie temperaturę w kelwinach. Jaką liczbę wpisze Zośka?',
      sol: 'T = 90 + 273 = <b>363 K</b>. Zmiana o 1 °C to zmiana o 1 K, skale różnią się tylko położeniem zera. Raport gotowy. Mietek dalej siedzi w saunie.' },
    { of: 'E2', ans: 3, opts: ['Ciepło przeszło z dłoni Mietka', 'Ciepło przyszło z powietrza w hali', 'Zimno uciekło z drutu przez zgięcie', 'Praca wykonana przy zginaniu'],
      q: 'Mietek ma złamać drut bez narzędzi. Zgina go szybko tam i z powrotem. Po minucie zgięcie jest cieplejsze niż jego dłonie i powietrze w hali. Skąd drut wziął tę energię?',
      sol: 'Zginając drut, Mietek <b>wykonuje pracę</b>, a praca zwiększa energię wewnętrzną drutu. Dłonie i powietrze są chłodniejsze, więc ciepła dać mu nie mogły. Drut w końcu pęka. Szef każe zgiąć następny.' },
    { of: 'E1', ans: 1134, unit: 'kJ', calc: () => (3 * 4200 * (100 - 10)) / 1000,
      q: 'Zośka gotuje makaron dla całego labu. Do garnka wlewa 3 kg wody z kranu o temperaturze 10 °C i grzeje ją do 100 °C. Ile ciepła pobierze woda? c<sub>wody</sub> = 4200 J/(kg·°C). Podaj w kJ.',
      sol: 'ΔT = 90 °C. Q = 3 kg · 4200 J/(kg·°C) · 90 °C = 1 134 000 J = <b>1134 kJ</b>. Makaron gotowy. Szef mówi, że rozgotowany.' },
    { of: 'E4', ans: 380, unit: 'J/(kg·°C)', calc: () => 3800 / (0.2 * 50),
      q: 'Zośka znalazła w szufladzie labu metalowy ciężarek bez opisu. Ma masę 0,2 kg. Wrzucony do gorącej wody przyjął 3800 J, a jego temperatura wzrosła o 50 °C. Ile wynosi ciepło właściwe metalu, z którego go zrobiono?',
      sol: 'c = Q / (m · ΔT) = 3800 J : (0,2 kg · 50 °C) = 3800 : 10 = <b>380 J/(kg·°C)</b>. To miedź. Szef był pewien, że złoto, i już szukał kupca.' },
    { of: 'E5', ans: 84, unit: 's', calc: () => (0.5 * 4200 * (70 - 10)) / 1500,
      q: 'Szef pije herbatę o 70 °C, więc Zośka nie czeka na wrzenie. Do czajnika o mocy 1500 W wlewa 0,5 kg zimnej wody, która ma 10 °C, i grzeje ją do 70 °C. Po ilu sekundach skończy, jeśli nic nie ucieka? Ciepło właściwe wody to 4200 J/(kg·°C).',
      sol: 'Q = 0,5 kg · 4200 J/(kg·°C) · 60 °C = 126 000 J. t = Q / P = 126 000 J : 1500 W = <b>84 s</b>. Niecałe półtorej minuty. Szef i tak pyta, czemu tak długo.' },
    { of: 'E6', ans: 1, opts: ['Olej ma mniejszą gęstość niż woda', 'Olej ma mniejsze ciepło właściwe', 'Olej lepiej przewodzi ciepło', 'Pod olejem palnik daje więcej ciepła'],
      q: 'Zośka stawia na dwóch jednakowych palnikach dwa takie same garnki. W jednym jest 1 kg wody, w drugim 1 kg oleju, obie ciecze mają 20 °C. Olej dochodzi do 60 °C ponad dwa razy szybciej. Dlaczego?',
      sol: 'Olej ma <b>mniejsze ciepło właściwe</b>: około 2000 J/(kg·°C), a woda 4200. Na każdy stopień potrzebuje więc mniej niż połowy tego ciepła co woda. Gęstość nic tu nie zmienia, liczy się masa, a ta jest równa.' },
    { of: 'E7', ans: 70, unit: '°C', calc: () => (0.3 * 90 + 0.1 * 10) / (0.3 + 0.1),
      q: 'Zośka zaparzyła Szefowi 0,3 kg herbaty o temperaturze 90 °C. Za gorąca. Dolewa więc 0,1 kg wody z kranu o 10 °C. Jaka temperatura ustali się w kubku? Herbatę traktujemy jak wodę, straty pomijamy.',
      sol: 'Bilans: 0,3 · (90 − t) = 0,1 · (t − 10). Razy 10: 270 − 3t = t − 10, więc 4t = 280 i t = <b>70 °C</b>. Dokładnie tyle, ile lubi Szef. Zośka mówi, że to wyczucie.' },
    { of: 'S1', ans: 501, unit: 'kJ', calc: () => (1.5 * 334000) / 1000,
      q: 'Przed wyjazdem labu Zośka wsypuje do lodówki turystycznej 1,5 kg lodu, który ma dokładnie 0 °C. Ile ciepła zabierze napojom, zanim zamieni się w samą wodę? c<sub>t</sub> = 334 000 J/kg. Podaj w kJ.',
      sol: 'Q = m · c<sub>t</sub> = 1,5 kg · 334 000 J/kg = 501 000 J = <b>501 kJ</b>. Przez całe topnienie lód ma 0 °C. Mietek siedział na lodówce zamiast pokrywy. Napoje zimne, Mietek też.' },
    { of: 'S2', ans: 0, opts: ['Ciepło idzie na zamianę wody w parę', 'Termometr nie pokaże więcej niż 100 °C', 'Woda przestała brać ciepło z palnika', 'Palnik słabnie, gdy woda zaczyna wrzeć'],
      q: 'Zośka gotuje zupę dla labu. Palnik grzeje bez przerwy, woda bulgocze, a termometr ze skalą do 150 °C od kilku minut pokazuje 100 °C. Mietek pisze reklamację na palnik. Dlaczego temperatura stoi?',
      sol: 'Woda <b>wrze</b>. Ciepło z palnika rozrywa wiązania między cząsteczkami i zamienia wodę w parę, zamiast podnosić temperaturę. Termometr i palnik są sprawne. Reklamacja odrzucona.' },
    { of: 'S4', ans: 452, unit: 'kJ', calc: () => (0.2 * 2260000) / 1000,
      q: 'Stary czajnik elektryczny Szefa nie ma wyłącznika. Zostało w nim 0,2 kg wody, która już wrze w 100 °C. Ile ciepła musi jeszcze dać grzałka, żeby wygotować wodę do sucha? c<sub>p</sub> = 2 260 000 J/kg. Podaj w kJ.',
      sol: 'Q = m · c<sub>p</sub> = 0,2 kg · 2 260 000 J/kg = 452 000 J = <b>452 kJ</b>. Przez cały ten czas woda ma 100 °C. Potem czajnik jedzie do serwisu. Mietek robi mu miejsce.' },
    { of: 'S5', ans: 752, unit: 'kJ', calc: () => (2 * 2100 * 20 + 2 * 334000) / 1000,
      q: 'Na festyn labu przywieziono z chłodni 2 kg kostek lodu. Kostki mają −20 °C. Jaką energię muszą pobrać, żeby zmienić się w wodę o 0 °C? c<sub>lodu</sub> = 2100 J/(kg·°C), c<sub>t</sub> = 334 000 J/kg. Podaj w kJ.',
      sol: 'Q₁ = 2 kg · 2100 J/(kg·°C) · 20 °C = 84 000 J. Q₂ = 2 kg · 334 000 J/kg = 668 000 J. Razem Q = 752 000 J = <b>752 kJ</b>. Ogrzanie lodu to drobiazg. Topnienie to prawie cała robota.' },
    { of: 'S3', ans: 3, opts: ['Sublimacja, bo jod był podgrzewany', 'Skraplanie i zaraz potem krzepnięcie', 'Krzepnięcie, bo szybka jest zimna', 'Resublimacja: gaz od razu w ciało stałe'],
      q: 'Pokaz w labie: Szef lekko grzeje w zlewce kryształki jodu i nad nimi unosi się fioletowa para. Na zimnej szybce, która przykrywa zlewkę, para od razu osiada jako kryształki, bez kropel. Którą przemianę widać na szybce?',
      sol: 'Na szybce gaz zmienia się prosto w ciało stałe, więc to <b>resublimacja</b>. Sublimacja zachodzi na dnie zlewki, a pytanie było o szybkę. Kropel nie było, więc skraplanie odpada. Mietek pyta, czy to jadalne. Nie.' },
    { of: 'S6', ans: 2, opts: ['Płyn przekazuje dłoniom zimno', 'Para z płynu skrapla się na skórze', 'Płyn paruje i zabiera dłoniom ciepło', 'Płyn jest zimniejszy od powietrza'],
      q: 'Zośka psika na dłonie płyn do dezynfekcji. Butelka stała w pokoju, więc płyn ma 20 °C, tyle co powietrze. Mimo to skóra od razu czuje chłód, który mija, gdy płyn zniknie. Skąd ten chłód?',
      sol: 'Płyn <b>paruje</b>, a parowanie wymaga ciepła. Bierze je od najbliższego ciała, czyli od dłoni, więc skóra stygnie. Zimno nigdzie nie płynie, płynie ciepło. Mietek też spróbował. Czujnik w dłoni zanotował spadek.' },
    { of: 'H1', ans: 1, opts: ['Stalowym, bo błyszczący metal odbija ciepło', 'Drewnianym, bo drewno słabo przewodzi ciepło', 'Stalowym, bo metal szybko oddaje ciepło', 'Obydwoma tak samo, bo mają tę samą długość'],
      q: 'Ognisko po teście w terenie. Zośka piecze kiełbaskę i może ją nadziać na stalowy szpikulec albo na drewniany patyk tej samej długości. Którym dłużej utrzyma kiełbaskę nad ogniem bez parzenia dłoni?',
      sol: '<b>Drewnianym</b>. Drewno to izolator, ciepło z ogniska idzie przez nie bardzo wolno. Stal dobrze przewodzi ciepło, więc szpikulec szybko zrobi się gorący aż do dłoni. Mietek wybrał stal. Kiełbaska przeżyła.' },
    { of: 'H4', ans: 3, opts: ['Pióra same wytwarzają ciepło', 'Pióra trzymają zimno na zewnątrz', 'Nastroszone pióra lepiej przewodzą ciepło', 'W piórach jest więcej powietrza, a to izolator'],
      q: 'Zimowy test na dworze, −15 °C. Mietek stoi w samej koszulce. Na gałęzi obok siedzi wróbel, nastroszony jak puchata kulka. Dlaczego nastroszony ptak traci mniej ciepła?',
      sol: 'Nastroszone pióra więżą więcej <b>powietrza</b>, a ono bardzo słabo przewodzi ciepło. Ta warstwa to <b>izolator</b>: ciepło z ciała wróbla ucieka wolniej. Pióra same nie grzeją. Mietek też próbował się nastroszyć.' },
    { of: 'H2', ans: 1, opts: ['Przy samej podłodze', 'Wysoko, tuż pod sufitem', 'W połowie wysokości ściany', 'Bez znaczenia, chłód sam się rozejdzie'],
      q: 'Lato, w hali testowej jest 32 °C. Szef kupił jeden klimatyzator, który wydmuchuje chłodne powietrze. Gdzie Mietek ma go zawiesić, żeby schłodził całą halę, a nie tylko jeden kąt?',
      sol: '<b>Wysoko, pod sufitem</b>. Chłodne powietrze jest gęstsze, więc opada, a ciepłe unosi się do klimatyzatora. Powstaje krążenie, czyli <b>konwekcja</b>. Przy podłodze chłód zostałby na dole. Mietek znowu bierze drabinę.' },
    { of: 'H6', ans: 1, opts: ['Znad wody na plażę', 'Z plaży nad wodę', 'Z góry prosto w piasek', 'W nocy wiatr nad morzem zamiera'],
      q: 'Noc na wyjeździe labu nad morzem. Plaża stygnie szybciej niż woda, więc teraz cieplejsze powietrze jest nad morzem i to ono się unosi. W którą stronę wieje wiatr tuż nad piaskiem?',
      sol: 'Ciepłe powietrze unosi się nad morzem, a na jego miejsce napływa chłodniejsze <b>z plaży nad wodę</b>. To bryza lądowa: konwekcja w drugą stronę niż w dzień. Mietek, który robi za parawan, musi się przestawić.' },
    { of: 'H3', ans: 3, opts: ['Konwekcją: ciepłe powietrze płynie do puszki', 'Przewodnictwem przez powietrze', 'Nie mogło dotrzeć, próżnia wszystko blokuje', 'Promieniowaniem, które nie potrzebuje powietrza'],
      q: 'Pod szklanym kloszem stoją lampa i puszka z wodą, 30 cm od siebie. Zośka wypompowuje spod klosza całe powietrze i włącza lampę. Po kilku minutach woda w puszce jest cieplejsza. Jak dotarło do niej ciepło?',
      sol: 'Przez <b>promieniowanie</b>. Pod kloszem jest próżnia: brak cząsteczek do przewodnictwa i powietrza do konwekcji. Promieniowanie ich nie potrzebuje. Tak samo grzeje nas Słońce. Mietek pod klosz się nie zmieścił.' },
    { of: 'H5', ans: 1, opts: ['Jedynie promieniowanie', 'Przewodzenie ciepła i konwekcję', 'Wszystkie trzy naraz', 'Wyłącznie konwekcję'],
      q: 'Ciekły azot w labie ma −196 °C. Stoi w naczyniu z dwiema ściankami, a pomiędzy nimi jest próżnia. Jakie drogi przepływu ciepła z hali do azotu zamyka ta próżnia?',
      sol: 'Próżnia to brak cząsteczek. Bez nich nie działa <b>przewodnictwo</b> ani <b>konwekcja</b>. Promieniowanie przez próżnię przechodzi, dlatego ścianki naczynia są lustrzane. Mietek chciał tam schłodzić czujnik. Czujnik jest w serwisie.' }
  ]
});
}

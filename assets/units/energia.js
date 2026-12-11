/* Dział 2: Praca, moc i energia. Karty w kolejności feedu. */
{
'use strict';
const { INK, YEL, RED, BLUE, MIETEK, ZOSKA, dummy, mark, put, arrow, tx, dim, ground, crate, board, cart, fmt } = F7.kit;

/* rekwizyty tylko dla tego działu */
const E_ = (i, r = '', fs = 10, d = 4) => `E<tspan dy="${d}" font-size="${fs}">${i}</tspan><tspan dy="-${d}">${r}</tspan>`;
const vdim = (x, y1, y2, s, a = 'start') => arrow(x, (y1 + y2) / 2, x, y1, INK, 2) + arrow(x, (y1 + y2) / 2, x, y2, INK, 2) + tx(a === 'end' ? x - 6 : x + 6, (y1 + y2) / 2 + 5, s, 'b', a);
const sled = (x, y) => `<rect x="${x - 32}" y="${y - 20}" width="62" height="8" rx="3" fill="${RED}" stroke="${INK}" stroke-width="2"/><path d="M${x - 36} ${y - 3}H${x + 26}Q${x + 36} ${y - 3} ${x + 34} ${y - 14}M${x - 24} ${y - 12}v9M${x + 18} ${y - 12}v9" fill="none" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>`;
const tower = (x1, x2, top, gy, dl = 0, dr = 0) => {
  const n = Math.max(1, Math.round((gy - top) / 32)), d = (gy - top) / n;
  let s = `<path d="M${x1} ${gy}V${top}M${x2} ${gy}V${top}" stroke="${INK}" stroke-width="3.5"/>`;
  for (let i = 0; i < n; i++) s += `<path d="M${x1} ${top + i * d}L${x2} ${top + (i + 1) * d}M${x2} ${top + i * d}L${x1} ${top + (i + 1) * d}" stroke="${INK}" stroke-width="1.5"/>`;
  return s + `<rect x="${x1 - 6 - dl}" y="${top - 6}" width="${x2 - x1 + 12 + dl + dr}" height="7" rx="2" fill="${RED}" stroke="${INK}" stroke-width="2"/>`;
};
const mat = (x, y, w, h = 12) => `<rect x="${x}" y="${y - h}" width="${w}" height="${h}" rx="5" fill="${BLUE}" stroke="${INK}" stroke-width="2.5"/><path d="M${x + w / 3} ${y - h}v${h}M${x + 2 * w / 3} ${y - h}v${h}" stroke="${INK}" stroke-width="1.5"/>`;
const head = (x, y, k = 1, ghost) => ghost ? `<circle cx="${x}" cy="${y}" r="${12.5 * k}" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="4 3"/>`
  : `<circle cx="${x}" cy="${y}" r="${12.5 * k}" fill="${MIETEK.c}" stroke="${INK}" stroke-width="${2.6 * k}"/>` + mark(5.5 * k, x + k, y);
const ball = (x, y, r = 9) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#F08A24" stroke="${INK}" stroke-width="2"/><path d="M${-r} 0H${r}M0 ${-r}V${r}M${-r * .7} ${-r * .7}Q0 0 ${-r * .7} ${r * .7}M${r * .7} ${-r * .7}Q0 0 ${r * .7} ${r * .7}" fill="none" stroke="${INK}" stroke-width="1.5"/></g>`;
const helmet = (x, y) => `<path d="M${x - 15} ${y}A15 15 0 0 1 ${x + 15} ${y}Z" fill="${RED}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x - 2} ${y - 8}H${x + 15}" stroke="${INK}" stroke-width="3"/>`;
const wall = (id, x, y, w, h) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/><g clip-path="url(#${id})">${Array.from({ length: Math.ceil((w + h) / 20) + 1 }, (_, i) => `<path d="M${x + i * 20 - h} ${y + h}L${x + i * 20} ${y}h10L${x + i * 20 - h + 10} ${y + h}z" fill="${INK}"/>`).join('')}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
const barbell = `<path d="M-44 -104H44" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><rect x="-50" y="-119" width="11" height="30" rx="2" fill="${INK}"/><rect x="39" y="-119" width="11" height="30" rx="2" fill="${INK}"/>`;
const DROP = { m: [75, 'Mietek'], s: [20, 'Skrzynia'], k: [1, 'Kask'] };

/* rampa: y = x² / 6 [m], całkowanie raz na ustawienie, potem odczyt po czasie */
const RAMP = {};
function rampRun(h, fr) {
  const key = h + '|' + fr; if (RAMP[key]) return RAMP[key];
  const mu = fr === '1' ? .12 : 0, dt = .001, out = [], E0 = 10 * h;
  let x = -Math.sqrt(6 * h), u = 0, L = 0, t = 0, turns = 0, T = 0;
  for (let n = 0; n < 40000; n++) {
    if (n % 20 === 0) out.push([x, u, L]);
    const yp = x / 3, c = 1 / Math.sqrt(1 + yp * yp), s = yp * c;
    if (!u && mu && Math.abs(s) <= mu * c) { T = t; break; }
    const dir = u ? Math.sign(u) : -Math.sign(s), u1 = u + (-10 * s - mu * 10 * c * dir) * dt;
    t += dt;
    if (u && Math.sign(u1) !== Math.sign(u)) { u = 0; if (!mu && ++turns === 4) { T = t; break; } continue; }
    u = u1; const ds = u * dt; x += ds * c; L += mu * 10 * c * Math.abs(ds);
    const ek = E0 - L - 10 * x * x / 6;
    if (ek > 0 && Math.abs(u) > .3) u = Math.sign(u) * Math.sqrt(2 * ek);
  }
  out.push([x, 0, L]);
  return (RAMP[key] = { s: out, T: T || t });
}
const rampAt = (h, fr, t) => { const R = rampRun(h, fr); return R.s[t >= R.T ? R.s.length - 1 : Math.min(R.s.length - 1, Math.max(0, Math.round(t / .02)))]; };
const rampE = (v, t) => {
  const [x, u, L] = rampAt(v.h, v.f, t), y = x * x / 6, E0 = 800 * v.h, Ep = Math.min(E0, 800 * y), Ew = 80 * L;
  return { x, u, y, E0, Ep, Ew, Ek: Math.max(0, E0 - Ep - Ew) };
};

F7.unit('energia', {
  topics: { A: 'Praca i moc', B: 'Energia mechaniczna' },
  cover: {
    cap: 'Praca, moc i energia mechaniczna. Mietek wchodzi na wieżę testową. Na dół wróci szybciej.',
    vb: '0 0 300 250',
    fig: () => ground(240, 0, 300) + tower(206, 262, 112, 240, 44) + mat(146, 240, 66) +
      `<path d="M30 0V18M118 0V18" stroke="${INK}" stroke-width="2.5"/><rect x="10" y="18" width="128" height="62" rx="8" fill="${INK}"/>` + tx(22, 40, 'TEST 002', 'lab') + tx(22, 68, 'h = 10 m', 'labb') +
      arrow(130, 172, 130, 110, INK, 2.5) + arrow(130, 172, 130, 236, INK, 2.5) + tx(124, 178, 'h', 'b', 'end') +
      `<path d="M158 116Q148 170 176 224" fill="none" stroke="${INK}" stroke-width="2.5" stroke-dasharray="6 6"/>` + put(dummy({ fx: '!' }), 178, 106, .85) +
      put(dummy({ pose: 'phone', who: ZOSKA }), 50, 240, .8) + `<rect x="62" y="166" width="9" height="15" rx="2" fill="${INK}"/><circle cx="66.5" cy="170" r="2" fill="${RED}"/>`
  },
  cards: [
    /* ===== A: praca i moc ===== */
    { type: 'law', id: 'wzory-a', topic: 'A', title: 'Praca i moc',
      forms: ['W = F · s', 'P = W / t', '1 J = 1 N · 1 m', '1 kW = 1000 W'],
      law: 'Praca jest wykonywana, gdy siła przesuwa ciało w kierunku swojego działania. Moc mówi, jak szybko ta praca jest wykonywana.',
      cap: 'Dzień 231 w labie. Szef mówi, że dziś tylko lekka praca. Nie mówi, czyja.',
      fig: () => ground(106, 0, 120) + `<path d="M50 57H78" stroke="#B5832F" stroke-width="4" stroke-linecap="round"/>` + crate(77, 50, 40, 56) + put(dummy({ pose: 'pull', fx: 'sweat' }), 34, 106, .8) },

    { type: 'sim', id: 'sanki', topic: 'A', title: 'Praca: sanki',
      cap: 'Zośka siedzi na sankach i liczy. Mietek ciągnie. Przełącz na „Przymarzły” i sprawdź, ile pracy daje sam wysiłek.',
      ctl: [{ k: 'F', label: 'Siła Mietka', min: 20, max: 200, step: 10, val: 60, u: 'N' }, { k: 's', label: 'Droga', min: 5, max: 50, step: 5, val: 20, u: 'm' },
        { k: 'p', type: 'seg', label: 'Sanki', reset: true, opts: [['ok', 'Sanki jadą'], ['lod', 'Przymarzły']], val: 'ok' }],
      go: 'Ciągnij!', T: () => 3,
      draw(v, t, live) {
        const ice = v.p === 'lod', p = ice ? 0 : Math.min(1, t / 3), X0 = 62, L = 170, xs = X0 + L * p, gy = 166, xm = xs + 84 + (ice && live ? Math.sin(t * 40) * 2 : 0);
        let o = `<rect x="0" y="${gy}" width="340" height="${250 - gy}" fill="#EAF6FF"/>` + ground(gy, 0, 340);
        if (ice) o += `<ellipse cx="${X0}" cy="${gy + 4}" rx="50" ry="8" fill="#BFE6FB" stroke="${INK}" stroke-width="2"/>`;
        o += `<path d="M${X0} 198H${X0 + L}" stroke="#ccc" stroke-width="7" stroke-linecap="round"/>` + (p ? `<path d="M${X0} 198H${xs}" stroke="${YEL}" stroke-width="7" stroke-linecap="round"/>` : '');
        for (let i = 0; i <= 4; i++) o += `<path d="M${X0 + L * i / 4} 190v16" stroke="${INK}" stroke-width="2"/>` + tx(X0 + L * i / 4, 224, fmt(v.s * i / 4, 1), 's', 'middle');
        o += tx(X0 + L + 14, 224, 'm', 's b');
        o += sled(xs, gy) + put(dummy({ pose: 'sit', who: ZOSKA }), xs - 8, gy - 7, .5);
        o += `<path d="M${xs + 34} ${gy - 14}L${xm - 13} ${gy - 41}" stroke="#B5832F" stroke-width="3"/>` + put(dummy({ pose: 'pull', fx: ice && t > 0 ? 'sweat' : '' }), xm, gy, .66, 1);
        const ax = Math.min(xs + 34, 334 - v.F * .45);
        o += arrow(ax, 72, ax + v.F * .45, 72, INK, 4) + tx(ax, 60, `F = ${v.F} N`, 's b');
        return o + tx(14, 34, `W = ${fmt(v.F * v.s * p, 0)} J`, 'big');
      },
      read(v, t, done) {
        if (v.p === 'lod') return `<span>F = ${v.F} N</span><span>s = 0 m</span><span class="y">W = F · 0 = 0 J. Wysiłek jest, pracy nie ma.</span>`;
        const s = v.s * Math.min(1, t / 3);
        if (!done) return `<span>F = ${v.F} N</span><span>s = ${fmt(s, 1)} m</span><span>W = ${fmt(v.F * s, 0)} J</span>`;
        return `<span>F = ${v.F} N</span><span>s = ${v.s} m</span><span class="y">W = F · s = ${fmt(v.F * v.s, 0)} J</span>`;
      } },

    { type: 'task', id: 'W1', topic: 'A', kind: 'num', ans: 1000, unit: 'J', title: 'Skrzynia na linie',
      q: 'Mietek ciągnie skrzynię z czujnikami przez cały korytarz labu. Lina jest pozioma, siła wynosi 50 N, a skrzynia przesuwa się o 20 m. Jaką pracę wykonuje Mietek?',
      nudge: 'Które dwie wielkości z zadania decydują o tym, ile pracy wykonuje Mietek?',
      hint: 'Praca to siła razy droga przebyta w kierunku działania siły: W = F · s.',
      sol: 'W = F · s = 50 N · 20 m = <b>1000 J</b>, czyli 1 kJ. Skrzynia dojechała. Podziękowań nie było.',
      miss: [[2.5, 'Siłę trzeba pomnożyć przez drogę, a nie dzielić.'], [70, 'Siłę i drogę się mnoży, nie dodaje.'], [.4, 'Tu wyszło dzielenie drogi przez siłę. Praca to W = F · s.'], [1, 'Tyle jest w kilodżulach. Pole czeka na dżule.']],
      fig: () => ground(118, 10, 230) + crate(22, 64, 52, 54) + `<path d="M74 80H158" stroke="#B5832F" stroke-width="3"/>` + put(dummy({ pose: 'pull' }), 170, 118, .62, 1) +
        arrow(92, 40, 150, 40, INK, 3.5) + tx(92, 30, 'F = 50 N', 'b') + tx(232, 36, 'W = ?', 'big', 'end') + dim(22, 218, 138, 's = 20 m') },

    { type: 'task', id: 'W2', topic: 'A', kind: 'mc', ans: 1, title: 'Czy to praca?',
      opts: ['Zośka pcha skrzynię po podłodze', 'Mietek trzyma sztangę nad głową i stoi', 'Mietek wnosi plecak po schodach', 'Zośka podnosi kask z podłogi na półkę'],
      why: ['Skrzynia przesuwa się w kierunku siły. To jest praca.', null, 'Plecak jedzie w górę, siła Mietka też działa w górę. Praca jest.', 'Kask przesuwa się w górę, w kierunku siły. Praca jest.'],
      q: 'W której sytuacji praca w sensie fizycznym NIE jest wykonywana?',
      nudge: 'Czego potrzeba poza samą siłą, żeby fizyk uznał wysiłek za pracę?',
      hint: 'Praca jest wykonywana tylko wtedy, gdy ciało przesuwa się w kierunku działania siły.',
      sol: 'Mietek działa na sztangę siłą, ale sztanga stoi w miejscu. s = 0, więc <b>W = F · 0 = 0</b>. Mięśnie się męczą, a pracy w sensie fizycznym nie ma. Mietek nie ma mięśni, a i tak się zmęczył.',
      fig: () => ground(128, 0, 240) + put(dummy({ pose: 'cheer', fx: 'sweat' }) + barbell, 60, 128, .6) +
        crate(176, 84, 42, 44) + put(dummy({ pose: 'push', who: ZOSKA }), 147, 128, .6) + arrow(180, 70, 226, 70, INK, 3) + tx(124, 34, 'W = ?', 'big', 'middle') },

    { type: 'task', id: 'W3', topic: 'A', kind: 'num', ans: 80, unit: 'J', title: 'Głowa na półkę',
      q: 'Zapasowa głowa Mietka waży 4 kg. Zośka podnosi ją z podłogi na półkę 2 m wyżej. Jaką pracę wykonuje przeciw sile ciężkości?',
      nudge: 'Z jaką siłą trzeba podnosić głowę, skoro znasz tylko jej masę?',
      hint: 'Najpierw ciężar: F = m · g, a g = 10 N/kg. Potem praca: W = F · h.',
      sol: 'F = 4 kg · 10 N/kg = 40 N. W = F · h = 40 N · 2 m = <b>80 J</b>. O tyle samo rośnie energia potencjalna głowy. Mietek woli nie patrzeć.',
      miss: [[8, 'Masę trzeba zamienić na ciężar: pomnóż przez g = 10 N/kg.'], [40, 'To ciężar głowy w niutonach. Pomnóż go jeszcze przez wysokość.'], [20, 'Ciężar razy wysokość, a nie przez wysokość.']],
      fig: () => ground(132, 10, 230) + `<path d="M124 52H206" stroke="#8a6234" stroke-width="6" stroke-linecap="round"/><path d="M136 55v12l12-12M194 55v12l-12-12" fill="none" stroke="#8a6234" stroke-width="3"/>` +
        head(165, 40, .9) + head(165, 120, .9, 1) + arrow(165, 104, 165, 64, INK, 2.5) + put(dummy({ who: ZOSKA }), 86, 132, .62) + vdim(224, 52, 132, '2 m', 'end') +
        tx(12, 30, 'm = 4 kg', 'b') + tx(12, 60, 'W = ?', 'big') },

    { type: 'sim', id: 'schody', topic: 'A', title: 'Moc: wyścig po schodach',
      cap: 'Mietek ma 75 kg, Zośka 50 kg. Oboje wbiegają na tę samą wysokość. Kto ma większą moc: ten, kto pierwszy, czy ten, kto cięższy?',
      ctl: [{ k: 'h', label: 'Wysokość', min: 2, max: 10, step: 1, val: 6, u: 'm' }, { k: 'tm', label: 'Czas Mietka', min: 3, max: 20, step: .5, val: 7.5, u: 's' }, { k: 'tz', label: 'Czas Zośki', min: 3, max: 20, step: .5, val: 6, u: 's' }],
      go: 'Start!', T: v => Math.max(v.tm, v.tz),
      draw(v, t, live, done) {
        const gy = 200, H = v.h * 14, n = 6, w = 132, sw = w / n, sh = H / n;
        let o = ground(gy, 0, 340);
        [[24, v.tm, MIETEK, 'Mietek, 75 kg', 750], [204, v.tz, ZOSKA, 'Zośka, 50 kg', 500]].forEach(([x0, tt, who, name, mg]) => {
          const p = Math.min(1, t / tt), q = p * n, k = Math.floor(q + 1e-9), f = q - k;
          let d = `M${x0} ${gy}`;
          for (let i = 0; i < n; i++) d += `V${gy - (i + 1) * sh}H${x0 + (i + 1) * sw}`;
          o += `<path d="${d}V${gy}Z" fill="#E3E3E3" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
          const cx = x0 - sw / 2 + q * sw, cy = gy - sh * Math.min(n, k + Math.min(1, f * 2.5));
          o += put(dummy({ pose: p >= 1 ? 'cheer' : t > 0 ? 'run' : 'stand', ph: q * 3, who }), cx, cy, .46);
          o += tx(x0 + w / 2, gy + 20, name, 's b', 'middle') + tx(x0 + w / 2, gy + 38, `t = ${fmt(Math.min(t, tt), 1)} s`, 's', 'middle');
          if (done) o += tx(x0 + w / 2 - 10, Math.max(18, gy - H - 52), `P = ${fmt(mg * v.h / tt, 0)} W`, 'b', 'middle');
        });
        return o + arrow(170, gy - H / 2, 170, gy - H, INK, 2) + arrow(170, gy - H / 2, 170, gy, INK, 2) + tx(170, gy - H / 2 + 5, `${v.h} m`, 's b', 'middle');
      },
      read(v, t, done) {
        const PM = 750 * v.h / v.tm, PZ = 500 * v.h / v.tz;
        if (!done) return `<span>Praca Mietka ${fmt(750 * v.h, 0)} J</span><span>Praca Zośki ${fmt(500 * v.h, 0)} J</span>`;
        const w = Math.abs(PM - PZ) < .5 ? `Remis mocy: po ${fmt(PM, 0)} W.` : PZ > PM ? 'Większa moc u Zośki. Bez niespodzianek.'
          : v.tm > v.tz ? 'Zośka pierwsza, ale moc większa u Mietka.' : v.tm < v.tz ? 'Mietek pierwszy i z większą mocą. Zapisać datę.' : 'Remis na mecie, ale Mietek wniósł więcej kilogramów.';
        return `<span>Mietek ${fmt(PM, 0)} W</span><span>Zośka ${fmt(PZ, 0)} W</span><span class="y">${w}</span>`;
      } },

    { type: 'task', id: 'W4', topic: 'A', kind: 'num', ans: 600, unit: 'W', title: 'Wyciągarka',
      q: 'Wyciągarka wciąga Mietka na wieżę zrzutową. Jej silnik wykonuje przy tym pracę 36 000 J w ciągu 1 minuty. Jaka jest średnia moc silnika?',
      nudge: 'Co moc mówi o pracy i czasie i w jakiej jednostce czasu ją liczymy?',
      hint: 'P = W / t. Czas podaj w sekundach: 1 min = 60 s.',
      sol: 'P = W / t = 36 000 J : 60 s = <b>600 W</b>. Mietek jest już na górze. Co będzie dalej, pokaże temat o energii.',
      miss: [[36000, 'Czas trzeba podać w sekundach: 1 min = 60 s.'], [2160000, 'Moc to praca podzielona przez czas, a nie pomnożona.'], [.6, 'Tyle jest w kilowatach. Pole czeka na waty.']],
      fig: () => ground(138, 0, 240) + `<path d="M232 138V8H196V12" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="196" cy="20" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/>` +
        `<path d="M150 112L188 20M204 20V50" stroke="#B5832F" stroke-width="2.5"/><rect x="122" y="112" width="48" height="26" rx="4" fill="#9A9A9A" stroke="${INK}" stroke-width="2.5"/><circle cx="150" cy="125" r="7" fill="#fff" stroke="${INK}" stroke-width="2"/>` +
        put(dummy({ pose: 'fly', fx: '!' }), 204, 108, .55) + tx(12, 34, 'W = 36 000 J', 'b') + tx(12, 58, 't = 1 min', 'b') + tx(12, 98, 'P = ?', 'big') },

    { type: 'task', id: 'W5', topic: 'A', kind: 'mc', ans: 1, title: 'Kto ma największą moc?',
      opts: ['Mietek: 100 J w 2 s', 'Zośka: 1500 J w 10 s', 'Wózek testowy: 60 J w 0,5 s', 'Szef: 3000 J w 30 s'],
      why: ['100 J : 2 s = 50 W. Najmniej z całej czwórki.', null, '60 J : 0,5 s = 120 W. Blisko, ale nie.', '3000 J : 30 s = 100 W. Najwięcej pracy, ale rozłożonej na długo.'],
      q: 'Dzień pomiarów w labie. Każdy coś dźwiga, a stoper liczy. Kto ma największą moc?',
      nudge: 'Jak uczciwie porównać kogoś, kto pracował krótko, z kimś, kto pracował długo?',
      hint: 'Dla każdego policz P = W / t i porównaj wyniki.',
      sol: 'Mietek 50 W, <b>Zośka 150 W</b>, wózek 120 W, Szef 100 W. Szef wykonał najwięcej pracy, ale moc mówi, <b>jak szybko</b> praca jest wykonywana. Szef i tak uważa, że wygrał.',
      fig: () => ground(126, 0, 240) + put(dummy({ pose: 'cheer', who: ZOSKA }) + crate(-24, -138, 48, 34), 50, 126, .6) +
        put(dummy({ pose: 'phone' }), 122, 126, .6) + `<circle cx="135" cy="76" r="7" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M135 76l3 -4" stroke="${RED}" stroke-width="2"/>` +
        cart(194, 126, .7) + tx(232, 34, 'P = W / t', 'big', 'end') + tx(236, 145, 'Szef poza kadrem', 's', 'end') },

    { type: 'task', id: 'W6', topic: 'A', kind: 'num', ans: 60, unit: 's', title: 'Pompa w hali',
      q: 'Po teście z hydrantem w hali stoi woda. Pompa o mocy 0,5 kW musi wykonać pracę 30 kJ, żeby ją wypompować. Ile sekund będzie pracować?',
      nudge: 'Jak z pracy i mocy dostać czas i czy przedrostek kilo coś tu zmienia?',
      hint: 'Przekształć wzór: t = W / P. Najpierw jednostki: 0,5 kW = 500 W, 30 kJ = 30 000 J.',
      sol: 't = W / P = 30 000 J : 500 W = <b>60 s</b>, czyli minutę. Przez tę minutę Mietek stoi w wodzie po kostki. Jest wodoodporny. Podobno.',
      miss: [[15, 'Pracę trzeba podzielić przez moc, nie pomnożyć.'], [.0167, 'Odwrotnie: t = W / P, praca przez moc.'], [15000000, 'Czas to praca przez moc, a nie razy moc.'], [.06, '30 kJ to 30 000 J. Zamień jednostki przed dzieleniem.'], [60000, '0,5 kW to 500 W. Zamień kilowaty na waty.']],
      fig: () => ground(132, 0, 240) + `<path d="M164 84V40Q164 30 174 30H240" fill="none" stroke="${INK}" stroke-width="6"/><rect x="136" y="84" width="56" height="40" rx="6" fill="#9A9A9A" stroke="${INK}" stroke-width="2.5"/>` + tx(164, 108, '0,5 kW', 's b', 'middle') +
        put(dummy(), 84, 130, .62) + `<path d="M0 114q15 -5 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0V132H0Z" fill="#9FD3FF" opacity=".85"/>` +
        tx(12, 30, 'W = 30 kJ', 'b') + tx(12, 60, 't = ?', 'big') },

    { type: 'swipe', id: 'sw-a', topic: 'A', items: [
      { id: 'A1', t: 'Mietek trzyma ciężką skrzynię w miejscu. Wykonuje pracę.', v: false, why: 'Skrzynia się nie przesuwa, więc s = 0 i W = 0. Wysiłek jest, pracy w sensie fizycznym nie ma.' },
      { id: 'A2', t: '1 J to praca siły 1 N na drodze 1 m.', v: true, why: 'Z W = F · s: 1 N · 1 m = 1 J.' },
      { id: 'A3', t: 'Kto wykonał więcej pracy, ten ma większą moc.', v: false, why: 'Moc to praca przez czas. Dużo pracy rozłożone na długo daje małą moc.' },
      { id: 'A4', t: 'Biegiem po schodach wykonujesz większą pracę niż spacerem.', v: false, why: 'Praca jest ta sama: m · g · h. Biegiem rośnie tylko moc, bo czas jest krótszy.' },
      { id: 'A5', t: 'Siła prostopadła do kierunku ruchu nie wykonuje pracy.', v: true, why: 'Praca jest tylko wtedy, gdy ciało przesuwa się w kierunku siły. Ciężar torby niesionej poziomo pracy nie wykonuje.' }] },

    /* ===== B: energia mechaniczna ===== */
    { type: 'law', id: 'wzory-b', topic: 'B', title: 'Energia mechaniczna',
      forms: ['E<sub>p</sub> = m · g · h', 'E<sub>k</sub> = m · v² / 2', 'E<sub>p</sub> + E<sub>k</sub> = const', 'ΔE = W'],
      law: 'Energia to zdolność do wykonania pracy. Bez tarcia i oporu powietrza suma energii potencjalnej i kinetycznej się nie zmienia.',
      cap: 'Energia nie znika. Zamienia się w ciepło, hałas i wgniecenia na mnie.',
      fig: () => `<path d="M4 30Q60 150 116 30V110H4Z" fill="#E3E3E3"/><path d="M4 30Q60 150 116 30" fill="none" stroke="${INK}" stroke-width="3.5"/><path d="M2 30H118" stroke="${BLUE}" stroke-width="2" stroke-dasharray="5 4"/>` +
        board(60, 87, 40) + put(dummy({ pose: 'skate' }), 60, 80, .5) + `<path d="M28 60h14M33 72h12" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` },

    { type: 'sim', id: 'zrzut', topic: 'B', title: 'Test zrzutu',
      cap: 'Mietek spada z wieży na materac. Energia potencjalna zamienia się w kinetyczną, a ich suma stoi w miejscu. Zmień, co spada.',
      ctl: [{ k: 'h', label: 'Wysokość wieży', min: 1, max: 10, step: .5, val: 5, u: 'm' },
        { k: 'o', type: 'seg', label: 'Co spada', reset: true, opts: Object.entries(DROP).map(([k, d]) => [k, d[1]]), val: 'm' }],
      go: 'Zrzut!', T: v => Math.sqrt(v.h / 5),
      draw(v, t, live, done) {
        const m = DROP[v.o][0], gy = 226, g0 = gy - 12, k = 16, y = Math.max(0, v.h - 5 * t * t), E = m * 10 * v.h, Ep = m * 10 * y, Ek = E - Ep, vel = Math.sqrt(20 * (v.h - y));
        const top = g0 - v.h * k, x = 100 + 36 * Math.min(1, (v.h - y) / .5), oy = g0 - y * k, landed = done && y === 0;
        let o = ground(gy, 0, 340);
        for (let i = 0; i <= 10; i += 2) o += `<path d="M22 ${g0 - i * k}h8" stroke="${INK}" stroke-width="2"/>` + tx(18, g0 - i * k + 5, i, 's', 'end');
        o += tx(4, g0 - 10 * k - 16, 'h [m]', 's b') + tx(276, 58, 'energia [J]', 's b', 'middle') + tower(40, 80, top, gy, 0, 34) + mat(108, gy, 60);
        o += v.o === 'm' ? put(dummy({ pose: landed ? 'sit' : t > 0 ? 'fly' : 'stand', fx: landed ? 'dizzy' : t > 0 ? '!' : '' }), x, oy, .4)
          : v.o === 's' ? crate(x - 15, oy - 30, 30, 30) : helmet(x, oy);
        if (t > 0 && !landed && vel > .5) o += arrow(x + 22, oy - 26, x + 22, oy - 22 + Math.min(56, 8 + vel * 4), RED, 3.5) + tx(x + 30, oy - 10, `${fmt(vel, 1)} m/s`, 's b');
        if (landed) o += tx(x, g0 - 60, `${fmt(vel, 1)} m/s`, 'b', 'middle');
        const s = 140 / E, bar = (bx, h1, h0, c) => `<rect x="${bx}" y="${gy - h1}" width="28" height="${h1 - h0}" fill="${c}" stroke="${INK}" stroke-width="2"/>`;
        o += bar(222, Ep * s, 0, BLUE) + bar(262, Ek * s, 0, RED) + bar(302, Ek * s, 0, RED) + bar(302, E * s, Ek * s, BLUE);
        o += tx(236, gy - Ep * s - 6, fmt(Ep, 0), 's b', 'middle') + tx(276, gy - Ek * s - 6, fmt(Ek, 0), 's b', 'middle') + tx(316, gy - 146, fmt(E, 0), 's b', 'middle');
        return o + tx(236, gy + 18, E_('p'), 's b', 'middle') + tx(276, gy + 18, E_('k'), 's b', 'middle') + tx(316, gy + 18, 'razem', 's b', 'middle');
      },
      read(v, t, done) {
        const m = DROP[v.o][0], y = Math.max(0, v.h - 5 * t * t), vel = Math.sqrt(20 * (v.h - y)), E = m * 10 * v.h;
        if (!done) return `<span>h = ${fmt(y, 1)} m</span><span>v = ${fmt(vel, 1)} m/s</span><span>E<sub>p</sub> + E<sub>k</sub> = ${fmt(E, 0)} J</span>`;
        return `<span>E<sub>k</sub> = ${fmt(E, 0)} J</span><span class="y">v = ${fmt(vel, 1)} m/s. ${v.o === 'k' ? 'Mietek spadłby tak samo szybko.' : 'Kask spadłby tak samo szybko.'}</span>`;
      } },

    { type: 'task', id: 'E1', topic: 'B', kind: 'num', ans: 100, unit: 'J', title: 'Kamera nad torem',
      q: 'Kamera do nagrywania testów ma masę 2 kg i wisi 5 m nad torem. Jaką ma energię potencjalną ciężkości względem toru?',
      nudge: 'Od czego zależy energia czegoś, co wisi wysoko nad ziemią?',
      hint: 'E<sub>p</sub> = m · g · h, a g = 10 N/kg.',
      sol: 'E<sub>p</sub> = m · g · h = 2 kg · 10 N/kg · 5 m = <b>100 J</b>. Gdyby kamera spadła, ta energia zamieniłaby się w kinetyczną. Mietek stoi dokładnie pod nią. Przypadek.',
      miss: [[10, 'Brakuje g = 10 N/kg.'], [20, 'To ciężar kamery w niutonach. Pomnóż go jeszcze przez wysokość.'], [50, 'Dzielenie przez 2 jest we wzorze na energię kinetyczną. Tu go nie ma.']],
      fig: () => `<rect x="0" y="0" width="240" height="8" fill="${INK}"/><path d="M92 8V20" stroke="${INK}" stroke-width="3"/><rect x="74" y="20" width="36" height="22" rx="4" fill="${INK}"/><rect x="110" y="25" width="10" height="12" rx="2" fill="#666" stroke="${INK}" stroke-width="2"/><circle cx="82" cy="27" r="3" fill="${RED}"/>` +
        ground(134, 0, 240) + put(dummy(), 92, 134, .6) + vdim(40, 42, 134, '5 m') + tx(150, 40, 'm = 2 kg', 'b') + tx(150, 88, E_('p', ' = ?', 15, 6), 'big') },

    { type: 'task', id: 'E2', topic: 'B', kind: 'num', ans: 400, unit: 'J', title: 'Pościg za wózkiem',
      q: 'Wózek testowy odjechał sam, bez Mietka. Zośka biegnie za nim z prędkością 4 m/s. Ma masę 50 kg. Jaką ma energię kinetyczną?',
      nudge: 'Które wielkości z zadania mówią, ile energii ma biegnąca Zośka?',
      hint: 'E<sub>k</sub> = m · v² / 2. Prędkość najpierw podnieś do kwadratu.',
      sol: 'E<sub>k</sub> = m · v² / 2 = 50 kg · (4 m/s)² / 2 = 50 · 16 / 2 = <b>400 J</b>. Wózek i tak ma przewagę. Mietek kibicuje wózkowi.',
      miss: [[800, 'Zabrakło dzielenia przez 2.'], [100, 'Prędkość trzeba podnieść do kwadratu: 4² = 16.'], [200, 'm · v to jeszcze nie energia. Potrzebne v² i dzielenie przez 2.']],
      fig: () => ground(128, 0, 240) + put(dummy({ pose: 'run', ph: 1.1, who: ZOSKA }), 60, 128, .62) + cart(194, 128, .72) + `<path d="M140 92h18M134 104h16" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
        arrow(36, 44, 96, 44, INK, 3) + tx(36, 32, 'v = 4 m/s', 's b') + tx(140, 30, 'm = 50 kg', 'b') + tx(140, 68, E_('k', ' = ?', 15, 6), 'big') },

    { type: 'task', id: 'E3', topic: 'B', kind: 'mc', ans: 2, title: 'Dwa razy szybciej',
      opts: ['Tyle samo', '2 razy większą', '4 razy większą', '8 razy większą'],
      why: ['Prędkość się zmieniła, więc energia kinetyczna też.', 'Kusi, ale w E<sub>k</sub> prędkość jest do kwadratu.', null, '8 razy byłoby przy sześcianie. We wzorze jest kwadrat.'],
      q: 'TEST 031: wózek z Mietkiem uderza w ścianę przy 20 km/h. TEST 032: ten sam wózek, ten sam Mietek, 40 km/h. Ile razy większą energię kinetyczną ma wózek w teście 032?',
      nudge: 'Jak prędkość wchodzi do wzoru na energię kinetyczną?',
      hint: 'We wzorze E<sub>k</sub> = m · v² / 2 prędkość jest do kwadratu.',
      sol: 'Prędkość rośnie 2 razy, więc v² rośnie 2² = <b>4 razy</b>. Energia kinetyczna rośnie tak samo. Dlatego zderzenie przy 40 km/h jest dużo groźniejsze niż przy 20 km/h. Mietek potwierdza. Zdjęcia w raporcie.',
      fig: () => [[62, '031', '20 km/h', 30], [136, '032', '40 km/h', 58]].map(([y, n, s, l]) =>
        ground(y, 0, 212) + tx(10, y - 22, `TEST ${n}`, 's b') + `<path d="M82 ${y - 28}h14M78 ${y - 18}h16" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>` + cart(124, y, .55, MIETEK) + arrow(146, y - 30, 146 + l, y - 30, RED, 3) + tx(146, y - 40, s, 's b')).join('') +
        wall('en-e3', 212, 2, 26, 134) },

    { type: 'sim', id: 'rampa', topic: 'B', title: 'Rampa z tarciem i bez',
      cap: 'Mietek z deską waży 80 kg. Bez tarcia zawsze wraca na krawędź rampy. Włącz tarcie i patrz na żółty słupek.',
      ctl: [{ k: 'h', label: 'Wysokość rampy', min: .5, max: 3.5, step: .5, val: 3, u: 'm' },
        { k: 'f', type: 'seg', label: 'Tarcie', reset: true, opts: [['0', 'Bez tarcia'], ['1', 'Z tarciem']], val: '0' }],
      go: 'Jazda!', T: v => rampRun(v.h, v.f).T, speed: (v, T) => T / 5,
      draw(v, t) {
        const K = 29, RX = 174, RB = 226, e = rampE(v, t), hs = RB - v.h * K, xs = Math.sqrt(6 * v.h), T = rampRun(v.h, v.f).T;
        let pts = '';
        for (let i = 0; i <= 60; i++) { const x = xs * (i / 30 - 1); pts += `${(RX + x * K).toFixed(1)},${(RB - x * x / 6 * K).toFixed(1)} `; }
        const line = `0,${hs} ${pts}340,${hs}`;
        let o = `<polygon points="${line} 340,252 0,252" fill="#E3E3E3"/><polyline points="${line}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
        o += `<path d="M${RX - xs * K} ${hs}H${RX + xs * K}" stroke="${BLUE}" stroke-width="2" stroke-dasharray="6 5"/>` + arrow(330, (hs + RB) / 2, 330, hs, INK, 2) + arrow(330, (hs + RB) / 2, 330, RB, INK, 2) + tx(324, (hs + RB) / 2 + 5, `${fmt(v.h, 1)} m`, 's b', 'end');
        /* zjazd z krawędzi i (bez tarcia) powrót na nią: płynne przejście z pionu na nachylenie rampy */
        const w = Math.max(0, Math.min(1, t / .3, v.f === '0' ? (T - t) / .3 : 1)), lx = RX - xs * K - 14;
        const X = lx + (RX + e.x * K - lx) * w, Y = hs + (RB - e.y * K - hs) * w, a = -Math.atan(e.x / 3) * 180 / Math.PI * w, mv = Math.abs(e.u) > .3;
        o += `<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${a.toFixed(1)})">${board(0, -3, 44)}${put(dummy({ pose: mv ? 'skate' : 'stand' }), 0, -10, .42, e.u < 0)}</g>`;
        [['p', e.Ep, BLUE], ['k', e.Ek, RED], ['w', e.Ew, YEL]].forEach(([i, val, c], j) => {
          const y = 8 + j * 19, wd = 220 * val / e.E0;
          o += tx(8, y + 11, E_(i), 's b') + `<rect x="34" y="${y}" width="220" height="13" rx="3" fill="#f1f1f1" stroke="${INK}" stroke-width="1.5"/>` +
            (wd > 1 ? `<rect x="34" y="${y}" width="${wd.toFixed(1)}" height="13" rx="3" fill="${c}" stroke="${INK}" stroke-width="1.5"/>` : '') + tx(262, y + 11, `${fmt(val, 0)} J`, 's b');
        });
        return o;
      },
      read(v, t, done) {
        const e = rampE(v, t);
        let s = `<span>h = ${fmt(e.y, 2)} m</span><span>v = ${fmt(Math.abs(e.u), 1)} m/s</span>`;
        if (done) s += v.f === '1' ? `<span class="y">Stanął. ${fmt(e.Ew, 0)} J z ${fmt(e.E0, 0)} J to teraz energia wewnętrzna.</span>` : `<span class="y">Wrócił na krawędź. Suma energii cały czas: ${fmt(e.E0, 0)} J.</span>`;
        return s;
      } },

    { type: 'task', id: 'E4', topic: 'B', kind: 'num', ans: 4, unit: 'm/s', title: 'Telefon z biurka',
      q: 'Telefon Zośki zsuwa się z biurka wysokiego na 0,8 m. Z jaką prędkością uderzy w podłogę? Pomiń opór powietrza.',
      nudge: 'W jaką energię zamienia się energia telefonu leżącego na biurku, kiedy spada?',
      hint: 'E<sub>p</sub> zamienia się w E<sub>k</sub>: m · g · h = m · v² / 2. Masa się skraca, więc v² = 2 · g · h.',
      sol: 'v² = 2 · g · h = 2 · 10 N/kg · 0,8 m = 16 m²/s², więc v = √16 = <b>4 m/s</b>. Masa telefonu nie ma tu znaczenia. Etui ma.',
      miss: [[16, 'To v². Wyciągnij jeszcze pierwiastek.'], [8, 'To g · h. Brakuje dwójki i pierwiastka: v² = 2 · g · h.'], [2.83, 'To pierwiastek z 8. A v² = 2 · g · h = 16.']],
      fig: () => ground(134, 0, 240) + `<rect x="66" y="62" width="110" height="8" rx="2" fill="#B98450" stroke="${INK}" stroke-width="2"/><path d="M78 70V134M164 70V134" stroke="#B98450" stroke-width="6"/>` +
        `<path d="M176 60Q186 66 188 132" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"/><g transform="translate(186 92) rotate(24)"><rect x="-6" y="-11" width="12" height="22" rx="2" fill="${INK}"/></g>` +
        put(dummy({ fx: '!' }), 216, 134, .55) + vdim(30, 62, 134, '0,8 m') + tx(14, 36, 'v = ?', 'big') },

    { type: 'task', id: 'E5', topic: 'B', kind: 'mc', ans: 1, title: 'Huśtawka',
      opts: ['W punkcie A albo C', 'W punkcie B, na samym dole', 'W połowie wysokości', 'Wszędzie taka sama'],
      why: ['W A i C Mietek na moment staje. Tam E<sub>k</sub> = 0.', null, 'Tam część energii jest jeszcze potencjalna. Niżej więcej jej zamieni się w kinetyczną.', 'Suma E<sub>p</sub> + E<sub>k</sub> jest stała, ale każda z nich osobno się zmienia.'],
      q: 'Mietek huśta się między punktami A i C. Test, ale akurat przyjemny. Opory ruchu pomijamy. Gdzie jego energia kinetyczna jest największa?',
      nudge: 'Na jakie dwie energie dzieli się energia Mietka na huśtawce?',
      hint: 'Energia mechaniczna się nie zmienia. Gdzie energia potencjalna jest najmniejsza?',
      sol: 'W najniższym punkcie B energia potencjalna jest najmniejsza, więc <b>kinetyczna jest największa</b> i Mietek pędzi najszybciej. W A i C na moment staje: tam E<sub>k</sub> = 0.',
      fig: () => `<path d="M24 10L8 146M216 10L232 146" stroke="${INK}" stroke-width="3"/><path d="M18 10H222" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>` + ground(146, 0, 240) +
        `<path d="M43.4 76.3A100 100 0 0 0 196.6 76.3" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="5 5"/>` +
        [[43.4, 76.3], [120, 112], [196.6, 76.3]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.5" fill="${YEL}" stroke="${INK}" stroke-width="2"/>`).join('') +
        `<g transform="translate(120 12) rotate(25)"><path d="M0 0L-12 98M0 0L12 98" stroke="${INK}" stroke-width="2"/><rect x="-17" y="96" width="34" height="6" rx="2" fill="#B5832F" stroke="${INK}" stroke-width="1.5"/>${put(dummy({ pose: 'sit' }), -6, 114, .6)}</g>` +
        tx(38, 74, 'A', 'big', 'end') + tx(120, 138, 'B', 'big', 'middle') + tx(202, 74, 'C', 'big') },

    { type: 'task', id: 'E6', topic: 'B', kind: 'num', ans: 2.5, unit: 'J', title: 'Piłka do kosza',
      q: 'Zośka upuszcza z wysokości 2 m piłkę do kosza o masie 0,5 kg. Piłka odbija się tylko na 1,5 m. Ile energii mechanicznej zamieniło się w energię wewnętrzną piłki i podłogi?',
      nudge: 'Po co w zadaniu wysokość odbicia i co mówi o energii piłki?',
      hint: 'Porównaj E<sub>p</sub> piłki na starcie i w najwyższym punkcie po odbiciu.',
      sol: 'Na starcie E<sub>p</sub> = 0,5 kg · 10 N/kg · 2 m = 10 J. Po odbiciu E<sub>p</sub> = 0,5 · 10 · 1,5 = 7,5 J. Różnica, <b>2,5 J</b>, zamieniła się w energię wewnętrzną piłki i podłogi oraz w dźwięk. Energia nie znika. Przestaje się tylko przydawać.',
      miss: [[10, 'To energia na starcie. Odejmij tę po odbiciu.'], [7.5, 'To energia po odbiciu. Szukamy różnicy.'], [.25, 'Brakuje g = 10 N/kg.']],
      fig: () => ground(134, 0, 240) + `<path d="M58 44Q64 128 100 125Q140 122 150 66" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"/>` +
        ball(56, 34) + ball(150, 59) + vdim(24, 34, 134, '2 m') + vdim(212, 59, 134, '1,5 m', 'end') + tx(120, 30, 'm = 0,5 kg', 'b', 'middle') },

    { type: 'swipe', id: 'sw-b', topic: 'B', items: [
      { id: 'B1', t: 'Dwa razy większa prędkość to dwa razy większa energia kinetyczna.', v: false, why: 'Cztery razy większa, bo we wzorze jest v². Mietek sprawdzał na sobie.' },
      { id: 'B2', t: 'Bez oporu powietrza cięższe ciało spada szybciej.', v: false, why: 'v² = 2 · g · h, masa się skraca. Kask i Mietek z tej samej wysokości uderzają z tą samą prędkością.' },
      { id: 'B3', t: 'Energia potencjalna zależy od tego, skąd mierzymy wysokość.', v: true, why: 'Kubek na stole ma inną E<sub>p</sub> względem blatu, a inną względem podłogi.' },
      { id: 'B4', t: 'Piłka odbija się coraz niżej, bo jej energia znika.', v: false, why: 'Nie znika, tylko zamienia się w energię wewnętrzną i dźwięk. Piłka i podłoga minimalnie się nagrzewają.' },
      { id: 'B5', t: 'Na huśtawce w najwyższym punkcie prędkość na chwilę spada do zera.', v: true, why: 'Tam cała energia jest potencjalna. Zaraz znów zamieni się w kinetyczną.' }] }
  ],
  /* Sprawdzian: jeden wariant na zadanie (of = id zadania), ta sama fizyka, inne liczby, inne słowa */
  variants: [
    { of: 'W1', ans: 3600, unit: 'J', calc: () => 300 * 12,
      q: 'Samochód Szefa znowu nie odpala. Mietek pcha go po parkingu poziomą siłą 300 N na odcinku 12 m. Ile pracy wykonuje Mietek?',
      sol: 'W = F · s = 300 N · 12 m = <b>3600 J</b>, czyli 3,6 kJ. Silnik dalej milczy. Szef mówi, że Mietek pchał bez przekonania.' },
    { of: 'W2', ans: 3, opts: ['Mietek wciąga wiadro na linie w górę', 'Kierowca pcha zepsute auto na pobocze', 'Szef przesuwa kubek herbaty po biurku', 'Zośka stoi w miejscu z ciężkim plecakiem'],
      q: 'Wszyscy się wysilają, a ktoś z klasy notuje. Przy której czynności fizyk uzna, że wykonana praca wynosi zero?',
      sol: 'Plecak Zośki się nie przesuwa, więc s = 0 i <b>W = F · 0 = 0</b>. Zmęczenie jest, pracy nie ma. Kubek Szefa jechał po biurku w kierunku siły, więc tam praca była. Mała, ale była.' },
    { of: 'W3', ans: 90, unit: 'J', calc: () => 6 * 10 * 1.5,
      q: 'Zgrzewka wody ma masę 6 kg. Szef chce ją mieć na szafie, 1,5 m nad podłogą. Mietek ją podnosi, powoli i bez entuzjazmu. Jaką pracę wykonuje przy tym przeciw ciężarowi zgrzewki?',
      sol: 'F = 6 kg · 10 N/kg = 60 N. W = F · h = 60 N · 1,5 m = <b>90 J</b>. Szef i tak pije tylko herbatę.' },
    { of: 'W4', ans: 750, unit: 'W', calc: () => 90000 / (2 * 60),
      q: 'Dźwig na budowie obok labu podnosi paletę cegieł. Przez 2 minuty jego silnik wykonuje pracę 90 000 J. Oblicz średnią moc silnika.',
      sol: 'Czas w sekundach: 2 min = 120 s. P = W / t = 90 000 J : 120 s = <b>750 W</b>. Mietek stoi pod paletą. Ktoś go zaraz przestawi.' },
    { of: 'W5', ans: 2, opts: ['Rowerzystka: 4000 J w 40 s', 'Siatkarka: 40 J w 0,5 s', 'Trener: 900 J w 5 s', 'Sąsiad: 2400 J w 20 s'],
      q: 'Ktoś z klasy spisał, ile pracy kto wykonał i w jakim czasie. U kogo moc była największa?',
      sol: 'Rowerzystka 100 W, siatkarka 80 W, <b>trener 180 W</b>, sąsiad 120 W. Rowerzystka wykonała najwięcej pracy, a siatkarka uwinęła się najszybciej. Liczy się jednak praca podzielona przez czas.' },
    { of: 'W6', ans: 25, unit: 's', calc: () => (50 * 1000) / (2 * 1000),
      q: 'Silnik windy ma moc 2 kW. Wwiezienie Mietka i Zośki na najwyższe piętro labu wymaga pracy 50 kJ. Ile sekund trwa jazda?',
      sol: 'Najpierw jednostki: 50 kJ = 50 000 J, 2 kW = 2000 W. t = W / P = 50 000 J : 2000 W = <b>25 s</b>. Zośka nagrywa całą jazdę. Mietek udaje, że nie boi się wysokości.' },
    { of: 'E1', ans: 120, unit: 'J', calc: () => 3 * 10 * 4,
      q: 'Na balkonie sąsiada, 4 m nad chodnikiem, stoi doniczka o masie 3 kg. Ile wynosi jej energia potencjalna ciężkości względem chodnika?',
      sol: 'E<sub>p</sub> = m · g · h = 3 kg · 10 N/kg · 4 m = <b>120 J</b>. Mietek akurat idzie tym chodnikiem. Doniczka na razie stoi.' },
    { of: 'E2', ans: 750, unit: 'J', calc: () => 60 * 5 * 5 / 2,
      q: 'Rowerzystka jedzie ścieżką nad rzeką ze stałą prędkością 5 m/s. Ona i rower mają razem masę 60 kg. Oblicz energię kinetyczną rowerzystki z rowerem.',
      sol: 'E<sub>k</sub> = m · v² / 2 = 60 kg · (5 m/s)² / 2 = 60 · 25 / 2 = <b>750 J</b>. Mietek woli rower stacjonarny. Ten nie jedzie w ścianę.' },
    { of: 'E3', ans: 3, opts: ['Wcale się nie zmienia', 'Rośnie 3 razy', 'Rośnie 6 razy', 'Rośnie 9 razy'],
      q: 'Samochód Szefa wreszcie odpalił. Na osiedlu jedzie 30 km/h, a na trasie przyspiesza do 90 km/h. Jak zmienia się wtedy jego energia kinetyczna?',
      sol: 'Prędkość rośnie 3 razy, więc v² rośnie 3² = 9 razy. Energia kinetyczna <b>rośnie 9 razy</b>. Dlatego droga hamowania przy 90 km/h jest tak długa. Szef twierdzi, że to wina hamulców.' },
    { of: 'E4', ans: 6, unit: 'm/s', calc: () => Math.sqrt(2 * 10 * 1.8),
      q: 'Jabłko odrywa się od gałęzi wiszącej 1,8 m nad trawnikiem. Jaką prędkość ma tuż przed zetknięciem z trawą? Opór powietrza pomijamy.',
      sol: 'v² = 2 · g · h = 2 · 10 N/kg · 1,8 m = 36 m²/s², więc v = √36 = <b>6 m/s</b>. Masa jabłka nie gra roli. Mietek sprawdził to głową.' },
    { of: 'E5', ans: 2, opts: ['Na krawędziach K i L', 'W połowie wysokości ścianki', 'Na samym dnie, w punkcie D', 'Na całej rampie jednakowa'],
      q: 'Rolkarka jeździ tam i z powrotem w rampie w kształcie litery U i wcale się nie odpycha. Zawraca na krawędziach K i L, a D to dno rampy. Tarcie pomijamy. Gdzie ma największą energię kinetyczną?',
      sol: 'Na dnie D energia potencjalna jest najmniejsza, więc <b>kinetyczna jest największa</b>. Na krawędziach K i L rolkarka na moment staje: E<sub>k</sub> = 0. Stała jest tylko suma E<sub>p</sub> + E<sub>k</sub>.' },
    { of: 'E6', ans: 4, unit: 'J', calc: () => 0.4 * 10 * 2.5 - 0.4 * 10 * 1.5,
      q: 'Trener puszcza piłkę nożną o masie 0,4 kg z 2,5 m nad podłogą sali. Po odbiciu wznosi się już tylko na 1,5 m. O ile dżuli zmalała jej energia mechaniczna?',
      sol: 'Na starcie E<sub>p</sub> = 0,4 kg · 10 N/kg · 2,5 m = 10 J. Po odbiciu E<sub>p</sub> = 0,4 · 10 · 1,5 = 6 J. Różnica, <b>4 J</b>, przeszła w energię wewnętrzną piłki i podłogi oraz w dźwięk.' }
  ]
});
}

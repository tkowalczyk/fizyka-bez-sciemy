/* Dział 5: Ciśnienie i wypór. Karty w kolejności feedu. */
{
'use strict';
const { INK, YEL, RED, BLUE, MIETEK, ZOSKA, dummy, mark, put, arrow, tx, ground, wheel, crate, car, fmt, clamp, r1 } = F7.kit;

/* rekwizyty tylko dla tego działu */
const WAT = '#A9DDF7', WAV = '#2A88BF', OIL = '#F4C45C', STEEL = '#8C96A0', GLASS = '#EAF6FF', NAFTA = '#F3E2A0';
const KID = { c: YEL, d: '#B89500' };
const ease = x => (1 - Math.cos(Math.PI * clamp(x, 0, 1))) / 2;
const sub = (a, b, r = '') => `${a}<tspan dy="4" font-size="10">${b}</tspan><tspan dy="-4">${r}</tspan>`;
const waves = (x1, x2, y, c = WAV) => { let d = `M${x1} ${y}`; for (let x = x1; x + 12 <= x2 + .5; x += 12) d += 'q3 -3 6 0t6 0'; return `<path d="${d}" fill="none" stroke="${c}" stroke-width="2"/>`; };
const pool = (x, y, w, h, c = WAT, op = 1) => `<rect x="${x}" y="${r1(y)}" width="${w}" height="${r1(h)}" fill="${c}"${op < 1 ? ` opacity="${op}"` : ''}/>` + waves(x, x + w, r1(y));
const tank = (x, y, w, h, wy, c = WAT) => pool(x, wy, w, y + h - wy, c) + `<path d="M${x} ${y}V${y + h}H${x + w}V${y}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
/* prasa: mały cylinder (x1, w1, ściany od ya, olej od y1), duży (x2, w2, ściany od yb, olej od y2, tłok grubości th), kanał od yc */
const pressU = (x1, w1, ya, y1, x2, w2, yb, y2, yc, th = 8) => {
  const a = r1(x1 - w1 / 2), b = r1(x1 + w1 / 2), c = r1(x2 - w2 / 2), d = r1(x2 + w2 / 2);
  return `<path d="M${a} ${r1(y1)}H${b}V${yc}H${c}V${r1(y2)}H${d}V${yc + 16}H${a}Z" fill="${OIL}"/>` +
    `<path d="M${a} ${ya}V${yc + 16}H${d}V${yb}M${b} ${ya}V${yc}H${c}V${yb}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` +
    `<rect x="${a + 2}" y="${r1(y1 - 8)}" width="${r1(w1 - 4)}" height="8" rx="2" fill="${STEEL}" stroke="${INK}" stroke-width="2"/><rect x="${c + 2}" y="${r1(y2 - th)}" width="${r1(w2 - 4)}" height="${th}" rx="2" fill="${STEEL}" stroke="${INK}" stroke-width="2"/>`;
};
/* koło ratunkowe: half 'b' to tylna połowa, 'f' przednia */
const ring = (x, y, rx, ry, half) => {
  const d = half === 'b' ? `M${x - rx} ${y}A${rx} ${ry} 0 0 1 ${x + rx} ${y}` : `M${x - rx} ${y}A${rx} ${ry} 0 0 0 ${x + rx} ${y}`, w = r1(ry * .95);
  return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 4}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="${w}"/><path d="${d}" fill="none" stroke="${RED}" stroke-width="${w}" pathLength="6" stroke-dasharray="1 1" stroke-dashoffset=".5"/>`;
};
/* siłomierz: korpus od y do y+40, wskazówka k od 0 do 1 */
const dyn = (x, y, L, s, k = .5) => `<path d="M${x} ${y - 6}V${y}M${x} ${y + 40}V${y + L}" stroke="${INK}" stroke-width="2"/><rect x="${x - 8}" y="${y}" width="16" height="40" rx="4" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` +
  [8, 16, 24, 32].map(d => `<path d="M${x - 4} ${y + d}h8" stroke="${INK}" stroke-width="1.5"/>`).join('') + `<path d="M${x - 8} ${r1(y + 6 + 28 * k)}h16" stroke="${RED}" stroke-width="3"/>` + (s ? tx(x + 13, y + 26, s, 's b') : '');
const rock = (x, y, c = '#B3B3B3') => `<path d="M${x - 14} ${y + 4}L${x - 10} ${y - 10}L${x} ${y - 14}L${x + 14} ${y - 6}L${x + 12} ${y + 10}L${x - 4} ${y + 13}Z" fill="${c}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
const elephant = (x, y, k = 1) => put(`<path d="M-28 -30V-2M-14 -30V-2M12 -30V-2M26 -30V-2" stroke="${INK}" stroke-width="13"/><path d="M-28 -30V-3M-14 -30V-3M12 -30V-3M26 -30V-3" stroke="#A7A9AC" stroke-width="8.5"/>` +
  `<path d="M-38 -52q-9 6 -7 16" fill="none" stroke="${INK}" stroke-width="2.5"/><ellipse cy="-46" rx="40" ry="24" fill="#A7A9AC" stroke="${INK}" stroke-width="2.5"/><path d="M52 -50Q66 -30 58 -8" fill="none" stroke="${INK}" stroke-width="11" stroke-linecap="round"/><path d="M52 -50Q66 -30 58 -8" fill="none" stroke="#A7A9AC" stroke-width="6.5" stroke-linecap="round"/>` +
  `<circle cx="42" cy="-58" r="17" fill="#A7A9AC" stroke="${INK}" stroke-width="2.5"/><ellipse cx="32" cy="-55" rx="10" ry="14" fill="#94979B" stroke="${INK}" stroke-width="2"/><circle cx="49" cy="-62" r="2.2" fill="${INK}"/>`, x, y, k);
const heel = (x, y) => `<path d="M${x + 2} ${y}V${y - 12}" stroke="${INK}" stroke-width="3"/><path d="M${x} ${y - 14}Q${x + 14} ${y - 14} ${x + 20} ${y - 4}L${x + 32} ${y - 2}V${y + 1}H${x + 18}Q${x + 12} ${y - 9} ${x} ${y - 9}Z" fill="${RED}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
const bathy = (x, y) => `<path d="M${x - 26} ${y - 22}V${y - 42}H${x + 8}V${y - 22}Z" fill="${YEL}" stroke="${INK}" stroke-width="2.5"/><path d="M${x - 88} ${y - 14}L${x - 72} ${y}L${x - 88} ${y + 14}Z" fill="${STEEL}" stroke="${INK}" stroke-width="2"/>` +
  `<ellipse cx="${x}" cy="${y}" rx="72" ry="28" fill="${YEL}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x + 34}" cy="${y}" r="14" fill="${GLASS}" stroke="${INK}" stroke-width="3.5"/><circle cx="${x + 34}" cy="${y + 2}" r="8" fill="${MIETEK.c}" stroke="${INK}" stroke-width="2"/>${mark(3.5, x + 35, y + 2)}`;
/* ciecze i klocki do symulacji */
const LQ = { n: ['nafta', 800, NAFTA], w: ['woda', 1000, '#8FD0F5'], m: ['woda morska', 1030, '#5DB7C7'], g: ['gliceryna', 1260, '#D7CFF0'], r: ['rtęć', 13600, '#B8BEC6'] };
const MAT = [['korek', 240, '#C99A62'], ['drewno', 500, '#E0AE66'], ['lód', 920, '#E4F5FF'], ['cegła', 1800, '#C8553D'], ['stal', 7800, STEEL]];
function archSt(v, t, live, done) {
  const M = MAT[v.m], L = LQ[v.c], V = v.V / 1000, s = r1(26 * Math.cbrt(v.V)), Q = M[1] * V * 10, ff = M[1] / L[1], sy = 146, b0 = sy - 16, hang = v.tr === 'hang';
  const end = ff < 1 ? sy + ff * s : hang ? sy + 14 + s : 234, bt = b0 + (end - b0) * (live || done ? ease(t / 3) : 0);
  const Fw = L[1] * 10 * V * clamp((bt - sy) / s, 0, 1);
  return { M, L, s, Q, ff, sy, bt, Fw, Fs: hang ? Math.max(0, Q - Fw) : 0, hang };
}

F7.unit('cisnienie', {
  topics: { A: 'Prawo Pascala', B: 'Prawo Archimedesa', C: 'Zadania z planem' },
  cover: {
    cap: 'Ciśnienie, prasa hydrauliczna i wypór. Mietek spędza ten dział w zbiorniku z wodą. Ty masz sucho.',
    vb: '0 0 300 250',
    fig: () => ground(240, 0, 300) +
      `<path d="M30 0V18M154 0V18" stroke="${INK}" stroke-width="2.5"/><rect x="10" y="18" width="168" height="62" rx="8" fill="${INK}"/>` + tx(22, 40, 'TEST 005', 'lab') + tx(22, 68, '1000 kg/m³', 'labb') +
      `<rect x="20" y="110" width="92" height="130" fill="#fff" stroke="${INK}" stroke-width="3"/>` + put(dummy({ pose: 'phone', who: ZOSKA }), 64, 240, .95) +
      `<rect x="150" y="96" width="142" height="144" fill="${GLASS}"/>` + ring(222, 146, 34, 9, 'b') + put(dummy({ pose: 'cheer', fx: '!' }), 222, 195, 1.05) +
      pool(150, 142, 142, 98, WAT, .82) + ring(222, 146, 34, 9, 'f') +
      [[168, 214, 4], [176, 194, 3], [272, 222, 5], [264, 200, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`).join('') +
      `<path d="M150 96V240H292V96" fill="none" stroke="${INK}" stroke-width="3"/>`
  },
  cards: [
    /* ===== A: prawo Pascala ===== */
    { type: 'law', id: 'wzory-a', topic: 'A', title: 'Ciśnienie i prawo Pascala',
      forms: ['p = F / S', 'F₂ / F₁ = S₂ / S₁', 'p = ρ · g · h', '1 Pa = 1 N/m²'],
      law: 'Nacisk z zewnątrz na ciecz w zamkniętym naczyniu rozchodzi się jednakowo we wszystkich kierunkach. W głębi cieczy ciśnienie rośnie z głębokością.',
      cap: 'Dzień 256 w labie. Zośka naciska tłok, a woda tryska na wszystkie strony. Jedna z tych stron to ja.',
      fig: () => `<path d="M2 104H118" stroke="${INK}" stroke-width="2.5"/><rect x="40" y="74" width="6" height="30" fill="${STEEL}" stroke="${INK}" stroke-width="1.5"/>` +
        [-120, -70, -25, 20, 60, 120].map(a => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return `<path d="M${r1(43 + 22 * c)} ${r1(56 + 22 * s)}L${r1(43 + 35 * c)} ${r1(56 + 35 * s)}" stroke="${WAV}" stroke-width="3" stroke-linecap="round"/><circle cx="${r1(43 + 40 * c)}" cy="${r1(56 + 40 * s)}" r="2" fill="${WAV}"/>`; }).join('') +
        `<rect x="6" y="50" width="18" height="12" fill="${GLASS}" stroke="${INK}" stroke-width="2"/><rect x="11" y="52" width="13" height="8" fill="${WAT}"/><path d="M3 56H11M3 47V65" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
        `<circle cx="43" cy="56" r="20" fill="${WAT}" stroke="${INK}" stroke-width="2.5"/>` + put(dummy({ fx: 'sweat' }), 100, 104, .6) },

    { type: 'sim', id: 'prasa', topic: 'A', title: 'Prasa hydrauliczna',
      cap: 'Na dużym tłoku stoi auto Szefa: 1200 kg. Mietek ma odważniki i plan. Dobierz tłoki tak, żeby auto poszło w górę.',
      ctl: [{ k: 'F1', label: 'Odważniki F₁', min: 10, max: 300, step: 10, val: 200, u: 'N' }, { k: 'S1', label: 'Mały tłok S₁', min: 2, max: 20, step: 1, val: 5, u: 'cm²' }, { k: 'S2', label: 'Duży tłok S₂', min: 50, max: 500, step: 10, val: 400, u: 'cm²' }],
      go: 'Do góry!', T: () => 2,
      draw(v, t, live, done) {
        const F2 = v.F1 * v.S2 / v.S1, up = F2 > 12000 + 1e-6, d1 = up ? 44 * ease(t / 2) : 0;
        const w1 = r1(10 + Math.sqrt(v.S1) * 6), w2 = r1(30 + Math.sqrt(v.S2) * 5), x1 = 70, x2 = 220, y1 = 128 + d1, y2 = 150 - d1 * v.S1 / v.S2, n = clamp(Math.round(v.F1 / 50), 1, 6), top = y1 - 8 - n * 7;
        let o = ground(236, 0, 340) + pressU(x1, w1, 96, y1, x2, w2, 136, y2, 216, 24);
        for (let j = 0; j < n; j++) o += `<rect x="${r1(x1 - w1 / 2 + 5)}" y="${r1(y1 - 15 - j * 7)}" width="${r1(w1 - 10)}" height="7" rx="2" fill="#555" stroke="${INK}" stroke-width="1.5"/>`;
        o += arrow(x1, top - 36, x1, top - 4, RED, 4) + tx(x1 + 9, top - 16, `F₁ = ${v.F1} N`, 's b red');
        o += `<rect x="${x2 - 46}" y="${r1(y2 - 30)}" width="92" height="6" rx="2" fill="${STEEL}" stroke="${INK}" stroke-width="2"/>` + car(x2, y2 - 30, '#9A9A9A', 1) + tx(x2, r1(y2 - 80), 'auto Szefa, 1200 kg', 's b', 'middle');
        o += arrow(x2, 212, x2, y2 + 6, RED, clamp(2 + Math.log10(F2 / 100) * 1.6, 3, 8)) + tx(x2 + 10, 196, 'F₂', 'b red');
        o += tx(x1, 229, `${v.S1} cm²`, 's', 'middle') + tx(x2, 229, `${v.S2} cm²`, 's', 'middle');
        if (done && up) o += tx(x2 + 48, r1(y2 - 40), `↑ ${fmt(10 * v.S1 / v.S2, 2)} cm`, 's b');
        return o + put(dummy({ pose: done && up ? 'cheer' : 'stand', fx: done && !up ? 'sweat' : '' }), 28, 236, .58);
      },
      read(v, t, done) {
        const F2 = v.F1 * v.S2 / v.S1, s = `<span>p = ${fmt(v.F1 / v.S1 * 10, 0)} kPa</span><span>F₂ = ${fmt(F2, 0)} N</span>`;
        if (!done) return s + '<span>auto: 12 000 N</span>';
        if (Math.abs(F2 - 12000) < 1e-6) return s + '<span class="y">Równowaga. Auto wisi i czeka.</span>';
        return s + (F2 > 12000 ? `<span class="y">Auto w górze. Tłok zjechał 10 cm, auto wjechało ${fmt(10 * v.S1 / v.S2, 2)} cm.</span>` : `<span class="r">Brakuje ${fmt(12000 - F2, 0)} N. Auto ani drgnie.</span>`);
      } },

    { type: 'task', id: 'P1', topic: 'A', kind: 'num', ans: 10000, unit: 'N', title: 'Kask w prasie',
      q: 'Lab testuje kask Mietka w prasie hydraulicznej. Zośka naciska mały tłok (5 cm²) siłą 100 N. Kask leży między dużym tłokiem (500 cm²) a sztywną płytą. Z jaką siłą duży tłok ściska kask?',
      nudge: 'Co jest takie samo pod małym i pod dużym tłokiem prasy?',
      hint: 'Ciśnienie pod oboma tłokami jest takie samo. Ile razy większe pole ma duży tłok? Tyle razy większa jest siła.',
      sol: 'S₂ / S₁ = 500 cm² : 5 cm² = 100, więc F₂ = 100 · 100 N = <b>10 000 N</b>. Tyle, ile waży tona. Kask nie wytrzymał. Mietek chodzi teraz w zapasowym.',
      miss: [[100, 'Tyle razy rośnie siła. Pomnóż to jeszcze przez F₁ = 100 N.'], [1, 'Odwrotnie: większy tłok daje większą siłę, nie mniejszą.'], [20, 'To ciśnienie w N/cm²: 100 N : 5 cm². Pomnóż je przez pole dużego tłoka.'], [50000, 'Pomnożone przez 500 cm², ale trzeba jeszcze podzielić przez 5 cm².']],
      fig: () => pressU(34, 16, 70, 86, 132, 80, 70, 86, 120) + arrow(34, 34, 34, 74, RED, 4) + tx(8, 24, 'F₁ = 100 N', 'b') +
        `<path d="M88 32H176" stroke="${INK}" stroke-width="10"/><path d="M90 22l8 8M104 22l8 8M118 22l8 8M132 22l8 8M146 22l8 8M160 22l8 8" stroke="${INK}" stroke-width="2"/>` +
        `<path d="M104 78A28 41 0 0 1 160 78Z" fill="${MIETEK.c}" stroke="${INK}" stroke-width="2.5"/>${mark(7, 132, 62)}` + arrow(132, 122, 132, 96, RED, 4) + tx(236, 112, sub('F', '2', ' = ?'), 'big', 'end') +
        tx(34, 133, '5 cm²', 's', 'middle') + tx(132, 133, '500 cm²', 's', 'middle') },

    { type: 'task', id: 'P2', topic: 'A', kind: 'mc', ans: 2, title: 'Kula z dziurkami',
      opts: ['Z dziurki naprzeciw tłoka', 'Z dziurek na dole kuli', 'Ze wszystkich jednakowo', 'Z dziurek najbliżej tłoka'],
      why: ['Tłok pcha na wprost, ale woda przenosi nacisk w każdą stronę, nie tylko do przodu.', 'Ciężar wody pomijamy, a nacisk tłoka rozchodzi się po równo.', null, 'Odległość od tłoka nie ma znaczenia. Ciśnienie jest wszędzie takie samo.'],
      q: 'Zośka napełnia wodą szklaną kulę z dziurkami i wciska tłok strzykawki. Mietek stoi obok, żeby było na kogo pryskać. Z których dziurek woda tryska najmocniej? Ciężar samej wody pomijamy.',
      nudge: 'Co ciecz w zamkniętej kuli robi z naciskiem, który dostaje od tłoka?',
      hint: 'W jakich kierunkach ciecz w zamkniętym naczyniu przenosi nacisk z zewnątrz?',
      sol: 'Prawo Pascala: nacisk z zewnątrz rozchodzi się w cieczy <b>jednakowo we wszystkich kierunkach</b>, więc woda tryska tak samo z każdej dziurki. Mietek jest mokry równomiernie. Sprawdź w następnej symulacji.',
      fig: () => `<rect x="44" y="64" width="62" height="24" fill="${WAT}"/><path d="M40 60V92M40 62H106M40 90H106" stroke="${INK}" stroke-width="3"/><rect x="48" y="65" width="7" height="22" fill="${STEEL}" stroke="${INK}" stroke-width="2"/><rect x="14" y="73" width="34" height="6" fill="${STEEL}" stroke="${INK}" stroke-width="1.5"/><rect x="8" y="62" width="7" height="28" rx="2" fill="${STEEL}" stroke="${INK}" stroke-width="2"/>` +
        arrow(6, 44, 46, 44, RED, 4) + tx(6, 32, 'F', 'b') + `<circle cx="140" cy="76" r="36" fill="${WAT}" stroke="${INK}" stroke-width="3"/><rect x="100" y="65" width="9" height="22" fill="${WAT}"/>` +
        [-135, -90, -45, 0, 45, 90, 135].map(a => `<circle cx="${r1(140 + 36 * Math.cos(a * Math.PI / 180))}" cy="${r1(76 + 36 * Math.sin(a * Math.PI / 180))}" r="4" fill="#fff" stroke="${INK}" stroke-width="2"/>`).join('') +
        tx(140, 88, '?', 'big', 'middle') + ground(140, 176, 240) + put(dummy({ fx: '!' }), 210, 140, .6) },

    { type: 'sim', id: 'kula', topic: 'A', title: 'Kula Pascala',
      cap: 'Zośka wciska tłok strzykawki. Mietek stoi za blisko. Jak zawsze.',
      ctl: [{ k: 'F', label: 'Nacisk na tłok', min: 0, max: 100, step: 5, val: 50, u: 'N' }],
      draw(v) {
        const F = v.F, cx = 236, cy = 112, r = 46, L = F * .44;
        let o = ground(236, 0, 340) + crate(2, 168, 44, 68) + `<rect x="104" y="${cy - 15}" width="92" height="30" fill="${WAT}"/><circle cx="${cx}" cy="${cy}" r="${r}" fill="${WAT}" stroke="${INK}" stroke-width="3"/><rect x="186" y="${cy - 15}" width="14" height="30" fill="${WAT}"/>`;
        o += `<path d="M104 ${cy - 24}V${cy + 24}M104 ${cy - 17}H194M104 ${cy + 17}H194" stroke="${INK}" stroke-width="3"/><rect x="112" y="${cy - 15}" width="9" height="30" fill="${STEEL}" stroke="${INK}" stroke-width="2"/><rect x="60" y="${cy - 3}" width="52" height="6" fill="${STEEL}" stroke="${INK}" stroke-width="1.5"/><rect x="54" y="${cy - 18}" width="8" height="36" rx="2" fill="${STEEL}" stroke="${INK}" stroke-width="2"/>`;
        o += put(dummy({ pose: 'push', who: ZOSKA }), 17, 168, .85);
        if (F) o += arrow(28, 64, 42 + F * .5, 64, INK, 3.5) + tx(28, 54, `F = ${F} N`, 'b');
        for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, c = Math.cos(a), s = Math.sin(a); o += arrow(cx + c * 12, cy + s * 12, cx + c * (14 + F * .26), cy + s * (14 + F * .26), RED, 2.5); }
        [-135, -90, -45, 0, 45, 90, 135].forEach(d => {
          const a = d * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), hx = cx + r * c, hy = cy + r * s, sx = hx + 4 * c, sy = hy + 4 * s;
          if (L > 2) {
            const ex = sx + c * L, ey = sy + s * L + L * .35;
            o += `<path d="M${r1(sx)} ${r1(sy)}Q${r1(sx + c * L / 2)} ${r1(sy + s * L / 2)} ${r1(ex)} ${r1(ey)}" fill="none" stroke="${WAV}" stroke-width="4.5" stroke-linecap="round"/><circle cx="${r1(ex + c * 6)}" cy="${r1(ey + 7)}" r="2.5" fill="${WAV}"/>`;
          }
          o += `<circle cx="${r1(hx)}" cy="${r1(hy)}" r="3.5" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
        });
        return o + put(dummy({ fx: F >= 30 ? 'sweat' : '' }), 300, 236, .62);
      },
      read: v => `<span>tłok: 5 cm²</span><span>Δp = F / S = ${fmt(v.F * 2, 0)} kPa</span>` + (v.F ? '<span class="y">Wszystkie strumienie jednakowe. Mietek mokry równomiernie.</span>' : '<span class="y">Bez nacisku nic nie tryska. Mietek suchy.</span>') },

    { type: 'task', id: 'P5', topic: 'A', kind: 'num', ans: 600, unit: 'N', title: 'Hamulec wózka',
      q: 'Wózek testowy ma hamulce hydrauliczne. Mietek wciska pedał i tłoczek pompy (4 cm²) naciska płyn siłą 200 N. Tłoczek przy kole ma 12 cm². Z jaką siłą płyn pcha tłoczek przy kole? Pierwszy raz hamuje Mietek, a nie ściana.',
      nudge: 'Które prawo sprawia, że płyn w przewodach przenosi nacisk z pedału aż do koła?',
      hint: 'Płyn hamulcowy przenosi ciśnienie bez zmian. Ile razy większe pole ma tłoczek przy kole?',
      sol: 'S₂ / S₁ = 12 cm² : 4 cm² = 3, więc F₂ = 3 · 200 N = <b>600 N</b>. Ciśnienie w przewodach: 200 N : 0,0004 m² = 500 000 Pa, czyli 500 kPa. Wózek stanął przed ścianą. W raporcie: „sukces”.',
      miss: [[66.67, 'Odwrotnie: większy tłoczek daje większą siłę.'], [50, 'To ciśnienie w N/cm²: 200 N : 4 cm². Pomnóż je przez 12 cm².'], [2400, 'Pomnożone przez 12 cm², ale trzeba jeszcze podzielić przez 4 cm².']],
      fig: () => `<path d="M46 136L38 69" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><rect x="28" y="60" width="20" height="9" rx="3" fill="${INK}"/><circle cx="46" cy="136" r="4" fill="${INK}"/><path d="M41 96L68 63" stroke="${INK}" stroke-width="3"/>` +
        `<path d="M100 63H122V93" fill="none" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><path d="M100 63H122V93" fill="none" stroke="${OIL}" stroke-width="7" stroke-linejoin="round"/>` +
        `<rect x="64" y="55" width="40" height="16" fill="${OIL}"/><path d="M62 53H104M62 73H104" stroke="${INK}" stroke-width="3"/><rect x="67" y="56" width="6" height="14" fill="${STEEL}" stroke="${INK}" stroke-width="1.5"/>` +
        `<rect x="118" y="90" width="44" height="34" fill="${OIL}"/><path d="M118 88V126H164M118 88H164" fill="none" stroke="${INK}" stroke-width="3"/><rect x="158" y="91" width="8" height="32" fill="${STEEL}" stroke="${INK}" stroke-width="2"/><rect x="167" y="94" width="6" height="26" rx="2" fill="${RED}" stroke="${INK}" stroke-width="1.5"/>` +
        wheel(207, 107, 33) + arrow(4, 64, 26, 64, RED, 3.5) + tx(4, 50, '200 N', 'b') + tx(84, 46, '4 cm²', 's', 'middle') + tx(140, 144, '12 cm²', 's', 'middle') + tx(207, 30, 'F = ?', 'big', 'middle') },

    { type: 'sim', id: 'glebia', topic: 'A', title: 'Ciśnienie w głębi',
      cap: 'Mietek zjeżdża na linie z czujnikiem przy kostce. Linę trzyma Szef. Podobno pewnie.',
      ctl: [{ k: 'h', label: 'Głębokość h', min: 0, max: 10, step: .5, val: 6, u: 'm' },
        { k: 'c', type: 'seg', label: 'Ciecz', opts: [['n', 'Nafta'], ['w', 'Woda'], ['m', 'Morze'], ['g', 'Gliceryna']], val: 'w' }],
      go: 'Zanurzaj!', T: () => 3,
      draw(v, t, live, done) {
        const L = LQ[v.c], hh = live || done ? v.h * ease(t / 3) : v.h, p = L[1] * hh / 100, ys = 64 + hh * 16, mx = 84;
        const gx = 274, gy = 94, R = 46, ang = q => (225 - 270 * Math.min(q, 140) / 140) * Math.PI / 180, P = (q, r) => [r1(gx + Math.cos(ang(q)) * r), r1(gy - Math.sin(ang(q)) * r)];
        let o = `<defs><linearGradient id="ci5-gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${L[2]}" stop-opacity=".4"/><stop offset="1" stop-color="${L[2]}"/></linearGradient></defs>` +
          ground(234, 0, 340) + `<rect x="40" y="64" width="150" height="170" fill="url(#ci5-gl)"/>` + waves(40, 190, 64);
        for (let m = 0; m <= 10; m += 2) o += `<path d="M33 ${64 + m * 16}h7" stroke="${INK}" stroke-width="2"/>` + tx(29, 68 + m * 16, m === 10 ? '10 m' : m, 's', 'end');
        o += `<path d="M${mx + 8} ${r1(ys)}C${mx + 90} ${r1(ys)} ${gx} ${gy + 110} ${gx} ${gy + R + 6}" fill="none" stroke="#666" stroke-width="3"/>`;
        o += `<path d="M${mx - 5} 0V${r1(ys - 52)}" stroke="#B5832F" stroke-width="2.5"/>` + put(dummy({ pose: 'fly' }), mx, ys, .5) + `<circle cx="${mx + 8}" cy="${r1(ys)}" r="5" fill="${YEL}" stroke="${INK}" stroke-width="2"/>`;
        if (hh > .4) o += arrow(160, (64 + ys) / 2, 160, 66, INK, 2) + arrow(160, (64 + ys) / 2, 160, ys - 2, INK, 2) + tx(154, (64 + ys) / 2 + 5, 'h', 'b', 'end');
        o += `<path d="M40 36V234H190V36" fill="none" stroke="${INK}" stroke-width="3"/>` + tx(186, 56, L[0], 's b', 'end') + tx(104, 16, 'linę trzyma Szef', 's');
        o += `<circle cx="${gx}" cy="${gy}" r="${R + 6}" fill="#fff" stroke="${INK}" stroke-width="4"/>`;
        for (let q = 0; q <= 140; q += 10) { const [a, b] = P(q, R), [c, d] = P(q, R - (q % 40 ? 6 : 11)); o += `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${INK}" stroke-width="2"/>`; if (q % 40 === 0) { const [e, f] = P(q, R - 23); o += tx(e, f + 4, q, 's', 'middle'); } }
        const [nx, ny] = P(p, R - 10);
        o += tx(gx, gy + 37, 'kPa', 's b', 'middle') + `<line x1="${gx}" y1="${gy}" x2="${nx}" y2="${ny}" stroke="${RED}" stroke-width="4" stroke-linecap="round"/><circle cx="${gx}" cy="${gy}" r="6" fill="${RED}"/>`;
        return o + tx(gx, 184, `${fmt(p, 1)} kPa`, 'big', 'middle') + tx(gx, 206, 'p = ρ · g · h', 's', 'middle');
      },
      read(v, t, done, live) {
        const L = LQ[v.c], hh = live || done ? v.h * ease(t / 3) : v.h, p = L[1] * hh / 100;
        return `<span>${L[0]}: ${fmt(L[1])} kg/m³</span><span class="y">p = ${fmt(p, 1)} kPa</span><span>razem z atmosferą ${fmt(p + 100, 0)} kPa</span>`;
      } },

    { type: 'task', id: 'P3', topic: 'A', kind: 'num', ans: 200, unit: 'kPa', title: 'Mietek pod wodą',
      q: 'Zośka opuszcza Mietka na linie 20 m pod powierzchnię jeziora (1000 kg/m³). Producent twierdzi, że Mietek jest wodoszczelny. Jakie ciśnienie hydrostatyczne działa na niego na tej głębokości? Podaj w kPa.',
      nudge: 'Od czego zależy ciśnienie wody na danej głębokości?',
      hint: 'p = ρ · g · h. Wynik w paskalach podziel przez 1000, żeby mieć kilopaskale.',
      sol: 'p = ρ · g · h = 1000 kg/m³ · 10 N/kg · 20 m = 200 000 Pa = <b>200 kPa</b>. Dwa razy tyle, co cała atmosfera nad jeziorem. Mietek wrócił wodoszczelny. Prawie.',
      miss: [[200000, 'To wynik w paskalach. Zamień na kilopaskale: 1 kPa = 1000 Pa.'], [300, 'To razem z atmosferą. Pytanie jest tylko o ciśnienie samej wody.'], [20000, 'Zabrakło g = 10 N/kg. I jeszcze zamiany na kPa.'], [20, 'Zabrakło g = 10 N/kg we wzorze p = ρ · g · h.']],
      fig: () => pool(0, 56, 240, 94) + `<path d="M121 46L125 84" stroke="#B5832F" stroke-width="2.5"/><path d="M84 56H156L148 68H92Z" fill="${RED}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` + put(dummy({ pose: 'pull', who: ZOSKA }), 112, 56, .42) +
        put(dummy({ pose: 'fly' }), 130, 136, .5) + arrow(52, 97, 52, 59, INK, 2) + arrow(52, 97, 52, 134, INK, 2) + tx(60, 103, '20 m', 'b') + tx(226, 110, 'p = ?', 'big', 'end') },

    { type: 'task', id: 'P4', topic: 'A', kind: 'mc', ans: 3, title: 'Trzy naczynia',
      opts: ['W A, walcu', 'W B, rozszerzającym się ku górze', 'W C, zwężającym się ku górze', 'We wszystkich takie samo'],
      why: ['Kształt nie ma znaczenia. Liczy się tylko wysokość słupa wody.', 'Tak obstawiał Mietek. Wody jest więcej, ale ciśnienie zależy od wysokości słupa, a nie od ilości.', 'Węższa góra nic nie zmienia. We wzorze p = ρ · g · h nie ma kształtu.', null],
      q: 'Zośka nalewa wodę do trzech naczyń. Dna mają to samo pole, woda stoi wszędzie na tej samej wysokości. Mietek obstawia B, bo tam najwięcej wody. W którym naczyniu ciśnienie wody na dno jest największe?',
      nudge: 'Które wielkości naprawdę wchodzą do wzoru na ciśnienie cieczy na dno?',
      hint: 'Spójrz na wzór p = ρ · g · h. Czy jest w nim kształt naczynia albo ilość wody?',
      sol: 'Ciśnienie hydrostatyczne zależy tylko od gęstości cieczy i wysokości słupa. Ciecz i wysokość są te same, więc ciśnienie na dno jest <b>wszędzie takie samo</b>. To paradoks hydrostatyczny. Mietek przegrał zakład. Znowu.',
      fig: () => {
        const v = [[44, 0], [120, 18], [196, -12]], Y0 = 128, Y1 = 30, W = 62;
        return v.map(([x, k], j) => {
          const xb = x - 20, xt = x - 20 - k, wt = 40 + 2 * k, xw = xb + (xt - xb) * (Y0 - W) / (Y0 - Y1), ww = 40 + (wt - 40) * (Y0 - W) / (Y0 - Y1);
          return `<path d="M${r1(xw)} ${W}H${r1(xw + ww)}L${x + 20} ${Y0}H${xb}Z" fill="${WAT}"/>` + waves(r1(xw + 2), r1(xw + ww - 2), W) + `<path d="M${xt} ${Y1}L${xb} ${Y0}H${x + 20}L${xt + wt} ${Y1}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + tx(x, 146, 'ABC'[j], 'b', 'middle');
        }).join('') + `<path d="M4 ${W}H236" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4"/>`;
      } },

    { type: 'task', id: 'P6', topic: 'A', kind: 'num', ans: 5, unit: 'm', title: 'Zbiornik z naftą',
      q: 'Zbiornik z naftą (800 kg/m³) nie ma okienka. Czujnik na dnie pokazuje 40 kPa ciśnienia hydrostatycznego. Jak głęboka jest nafta? Mietek zgłosił się, żeby zmierzyć osobiście. Odmówiono.',
      nudge: 'Jaki wzór łączy ciśnienie na dnie z głębokością cieczy i czego w nim brakuje?',
      hint: 'Przekształć wzór: h = p / (ρ · g). Najpierw 40 kPa = 40 000 Pa.',
      sol: 'h = p / (ρ · g) = 40 000 Pa : (800 kg/m³ · 10 N/kg) = 40 000 : 8000 = <b>5 m</b>. Pięć metrów nafty. Dobrze, że Mietek nie mierzył osobiście.',
      miss: [[0.005, 'Przed dzieleniem zamień kilopaskale na paskale: 40 kPa = 40 000 Pa.'], [4, 'Tak wyszłoby dla wody. Nafta ma 800 kg/m³.'], [50, 'Zabrakło g = 10 N/kg w mianowniku: h = p / (ρ · g).']],
      fig: () => tank(24, 22, 110, 116, 34, NAFTA) + arrow(44, 86, 44, 37, INK, 2) + arrow(44, 86, 44, 135, INK, 2) + tx(54, 94, 'h = ?', 'big') + `<circle cx="112" cy="132" r="5" fill="${YEL}" stroke="${INK}" stroke-width="2"/><path d="M117 132H150V112" fill="none" stroke="#666" stroke-width="3"/>` +
        `<rect x="140" y="86" width="64" height="28" rx="5" fill="${INK}"/>` + tx(172, 106, '40 kPa', 'lab', 'middle') + tx(24, 16, 'nafta, 800 kg/m³', 's b') + ground(140, 160, 240) + put(dummy({ pose: 'cheer' }), 224, 140, .4) },

    { type: 'swipe', id: 'sw-a', topic: 'A', items: [
      { id: 'A1s', t: 'Ciśnienie wody na dno zależy od kształtu naczynia.', v: false, why: 'Liczą się tylko gęstość cieczy i wysokość słupa. Kształt nie ma znaczenia.' },
      { id: 'A2s', t: 'Hamulce w aucie działają dzięki prawu Pascala.', v: true, why: 'Pedał naciska na płyn hamulcowy, a płyn przenosi ten nacisk aż do tłoczków przy kołach.' },
      { id: 'A3s', t: 'Prasa hydrauliczna zwiększa siłę za darmo.', v: false, why: 'Siła rośnie, ale duży tłok przesuwa się tyle samo razy mniej. Coś za coś.' },
      { id: 'A4s', t: 'Na głębokości 10 m woda daje ciśnienie około 100 kPa.', v: true, why: '1000 · 10 · 10 = 100 000 Pa. Mniej więcej tyle, co cała atmosfera nad nami.' },
      { id: 'A5s', t: 'Ciecz w zamkniętym naczyniu przenosi nacisk tylko w dół.', v: false, why: 'Prawo Pascala: we wszystkich kierunkach jednakowo. Mietek sprawdził to na sobie.' }] },

    /* ===== B: prawo Archimedesa ===== */
    { type: 'law', id: 'wzory-b', topic: 'B', title: 'Prawo Archimedesa',
      forms: ['F<sub>w</sub> = ρ · g · V', 'Q = m · g', 'pływa: F<sub>w</sub> = Q', '1 dm³ = 0,001 m³'],
      law: 'Na ciało zanurzone w cieczy działa w górę siła wyporu równa ciężarowi wypartej cieczy. ρ to gęstość cieczy, a V to objętość części zanurzonej.',
      cap: 'Wrzucili mnie do zbiornika w kole ratunkowym. Pływam. Archimedes byłby zadowolony. Moje czujniki mniej.',
      fig: () => `<rect x="2" y="58" width="116" height="52" fill="${GLASS}"/>` + ring(60, 64, 26, 7, 'b') + put(dummy({}), 60, 95, .66) + pool(2, 60, 116, 50, WAT, .82) + ring(60, 64, 26, 7, 'f') + `<path d="M2 46V110H118V46" fill="none" stroke="${INK}" stroke-width="2.5"/>` },

    { type: 'sim', id: 'wypor', topic: 'B', title: 'Siłomierz i zbiornik',
      cap: 'Klocek na siłomierzu albo luzem do wody. Mietek patrzy z daleka. Pierwszy raz w karierze.',
      ctl: [{ k: 'm', label: 'Klocek', min: 0, max: 4, step: 1, val: 3, f: i => MAT[i][0] }, { k: 'V', label: 'Objętość', min: 1, max: 5, step: 1, val: 2, u: 'dm³' },
        { k: 'c', type: 'seg', label: 'Ciecz', opts: [['n', 'Nafta'], ['w', 'Woda'], ['m', 'Morze'], ['r', 'Rtęć']], val: 'w', reset: true },
        { k: 'tr', type: 'seg', label: 'Tryb', opts: [['hang', 'Siłomierz'], ['free', 'Swobodnie']], val: 'hang', reset: true }],
      go: 'Do wody!', T: () => 3,
      draw(v, t, live, done) {
        const S = archSt(v, t, live, done), x = 236, top = r1(S.bt - S.s), cy = S.bt - S.s / 2, oy = Math.min(cy, Math.max(top + 2, 184)), k = Math.min(48, 232 - oy) / S.Q, wet = Math.max(top, S.sy);
        let o = ground(236, 0, 340) + pool(150, S.sy, 172, 236 - S.sy, S.L[2]);
        if (S.hang) {
          o += `<path d="M118 236V14H${x}" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + dyn(x, 20, 40, '', S.Fs / S.Q) + tx(x + 14, 48, `${fmt(S.Fs, 1)} N`, 'big');
          o += done && S.ff < 1 ? `<path d="M${x} 60Q${x + 16} ${r1((60 + top) / 2)} ${x} ${top}" fill="none" stroke="${INK}" stroke-width="2"/>` : `<path d="M${x} 60V${top}" stroke="${INK}" stroke-width="2"/>`;
        }
        o += `<rect x="${r1(x - S.s / 2)}" y="${top}" width="${S.s}" height="${S.s}" rx="3" fill="${S.M[2]}" stroke="${INK}" stroke-width="2.5"/>`;
        if (S.bt > S.sy) o += `<rect x="${r1(x - S.s / 2)}" y="${r1(wet)}" width="${S.s}" height="${r1(S.bt - wet)}" fill="${S.L[2]}" opacity=".45"/>`;
        o += arrow(x - 7, oy, x - 7, oy + S.Q * k, RED, 4) + tx(x - S.s / 2 - 6, Math.min(oy + 24, 226), 'Q', 'b red', 'end');
        if (S.Fw > .01) o += arrow(x + 7, oy, x + 7, oy - Math.max(S.Fw * k, 12), BLUE, 4) + tx(x + S.s / 2 + 6, oy - 6, sub('F', 'w'), 'b blue');
        o += `<path d="M150 100V236H322V100" fill="none" stroke="${INK}" stroke-width="3"/>`;
        const fin = !S.hang && done;
        return o + put(dummy({ pose: S.hang ? 'phone' : fin && S.ff < 1 ? 'cheer' : 'stand', fx: fin && S.ff >= 1 ? '!' : '' }), 56, 236, .7);
      },
      read(v, t, done, live) {
        const S = archSt(v, t, live, done), b = `<span>Q = ${fmt(S.Q, 1)} N</span><span>F<sub>w</sub> = ${fmt(S.Fw, 1)} N</span>`;
        if (S.hang) return b + (done && S.ff < 1 ? '<span class="y">Siłomierz 0 N. Klocek pływa sam.</span>' : `<span${done ? ' class="y"' : ''}>Siłomierz: Q − F<sub>w</sub> = ${fmt(S.Fs, 1)} N</span>`);
        if (!done) return b;
        if (S.ff < 1) return b + `<span class="y">${v.m === 4 && v.c === 'r' ? 'Stal pływa w rtęci. Mietek potrzebuje chwili.' : `Pływa. Pod powierzchnią ${fmt(S.ff * 100, 0)}%.`}</span>`;
        return b + `<span class="y">Tonie: ${fmt(S.M[1])} > ${fmt(S.L[1])} kg/m³.</span>`;
      } },

    { type: 'task', id: 'A1', topic: 'B', kind: 'num', ans: 20, unit: 'N', title: 'Noga na dnie',
      q: 'Zapasowa noga Mietka (stal, 7800 kg/m³, objętość 2 dm³) wpadła do zbiornika z wodą. Leży na dnie, cała pod wodą. Jaka siła wyporu na nią działa?',
      nudge: 'Od czego zależy siła, z jaką woda wypycha zanurzone ciało?',
      hint: 'F<sub>w</sub> = ρ<sub>cieczy</sub> · g · V. Do wzoru idzie gęstość wody, nie stali. 2 dm³ = 0,002 m³.',
      sol: 'F<sub>w</sub> = 1000 kg/m³ · 10 N/kg · 0,002 m³ = <b>20 N</b>. Stal nic tu nie zmienia: wypór zależy od cieczy i objętości. Noga i tak tonie, bo waży 156 N. Mietek czeka na jednej nodze.',
      miss: [[156, 'To ciężar nogi, policzony z gęstością stali. Do wyporu bierzemy gęstość wody.'], [20000, 'Zamień dm³ na m³: 2 dm³ = 0,002 m³.'], [200, 'Sprawdź zamianę: 1 dm³ = 0,001 m³, więc 2 dm³ = 0,002 m³.'], [2, 'Sprawdź zamianę: 2 dm³ = 0,002 m³, a nie 0,0002 m³.']],
      fig: () => tank(16, 28, 208, 110, 46) + `<path d="M70 126H130L156 106" fill="none" stroke="${INK}" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/><path d="M70 126H130L156 106" fill="none" stroke="${MIETEK.d}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="130" cy="126" r="3" fill="${INK}"/><path d="M152 100l10 12" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>` +
        arrow(104, 118, 104, 84, BLUE, 4) + tx(112, 92, sub('F', 'w', ' = ?'), 'big') + tx(24, 22, 'V = 2 dm³, stal', 's b') },

    { type: 'task', id: 'A2', topic: 'B', kind: 'num', ans: 5, unit: 'N', title: 'Beton na siłomierzu',
      q: 'Zośka wiesza na siłomierzu kawałek betonu z barierki, w którą wjechał Mietek. W powietrzu: 12 N. Cały w wodzie: 7 N. Jaka siła wyporu działa na beton?',
      nudge: 'Dlaczego siłomierz pokazuje mniej, kiedy beton wejdzie do wody?',
      hint: 'Woda pcha beton w górę, więc wskazanie maleje. O ile zmalało?',
      sol: 'F<sub>w</sub> = 12 N − 7 N = <b>5 N</b>. Z tego wychodzi też objętość: V = 5 N : (1000 kg/m³ · 10 N/kg) = 0,0005 m³, czyli 0,5 dm³. Barierka miała więcej. Teraz ma mniej.',
      miss: [[19, 'Wypór działa w górę i zmniejsza wskazanie. Odejmij zamiast dodawać.'], [7, '7 N to wskazanie w wodzie. Szukamy różnicy wskazań.'], [12, '12 N to ciężar w powietrzu. Szukamy różnicy wskazań.']],
      fig: () => `<path d="M10 10H230" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` + dyn(56, 16, 62, '12 N', .75) + rock(56, 92) + tank(132, 56, 96, 86, 74) + dyn(180, 16, 80, '7 N', .45) + rock(180, 110) +
        tx(56, 134, 'w powietrzu', 's', 'middle') + tx(80, 104, sub('F', 'w', ' = ?'), 'b') },

    { type: 'task', id: 'A3', topic: 'B', kind: 'mc', ans: 3, title: 'Co pójdzie na dno?',
      opts: ['Styropian, 30 kg/m³', 'Drewno sosnowe, 500 kg/m³', 'Lód, 920 kg/m³', 'Aluminium, 2700 kg/m³'],
      why: ['Styropian jest ponad 30 razy rzadszy od wody. Pływa prawie cały nad nią.', 'Drewno ma połowę gęstości wody, więc pływa zanurzone mniej więcej do połowy.', 'Blisko, ale 920 to mniej niż 1000. Lód pływa, choć prawie cały siedzi pod wodą.', null],
      q: 'Mietek wrzuca do zbiornika z wodą (1000 kg/m³) cztery rzeczy z labu. Które z nich zatonie?',
      nudge: 'Co trzeba porównać, żeby wiedzieć, czy coś zatonie?',
      hint: 'Porównaj gęstość każdej rzeczy z gęstością wody. Co jest gęstsze od wody, tonie.',
      sol: 'Ciało tonie, gdy jest gęstsze od cieczy. Tylko <b>aluminium</b> (2700 kg/m³) ma większą gęstość niż woda. Lód pływa, choć prawie cały siedzi pod wodą. Mietek wyłowił wszystko. Aluminium najdłużej.',
      fig: () => tank(10, 70, 220, 74, 96) + [['A', '#fff', 22, 18], ['B', '#E0AE66', 40, 12], ['C', '#E4F5FF', 22, 22], ['D', STEEL, 26, 14]].map(([n, c, w, h], j) => {
        const x = 40 + j * 54;
        return `<rect x="${x - w / 2}" y="${52 - h}" width="${w}" height="${h}" rx="2" fill="${c}" stroke="${INK}" stroke-width="2.5"/>` + tx(x, 24, n, 'b', 'middle') + arrow(x, 58, x, 78, INK, 2);
      }).join('') + tx(220, 138, 'woda', 's', 'end') },

    { type: 'task', id: 'A4', topic: 'B', kind: 'mc', ans: 1, title: 'Z rzeki do morza',
      opts: ['Zanurzy się głębiej', 'Wynurzy się trochę', 'Zanurzenie się nie zmieni', 'Barka zatonie'],
      why: ['Odwrotnie. Gęstsza woda daje większy wypór z tej samej objętości.', null, 'Ciężar ten sam, ale woda gęstsza. Wystarczy mniejsza część pod wodą.', 'Morze jest gęstsze od rzeki, więc niesie lepiej, nie gorzej.'],
      q: 'Barka z Mietkiem na pokładzie płynie rzeką (1000 kg/m³) i wpływa do morza (1030 kg/m³). Ładunek się nie zmienia. Co stanie się z jej zanurzeniem?',
      nudge: 'Co się nie zmienia, kiedy barka przepływa z rzeki do morza?',
      hint: 'Barka pływa, więc wypór równa się jej ciężarowi. Ciężar się nie zmienia. Co, jeśli ciecz jest gęstsza?',
      sol: 'Pływająca barka: F<sub>w</sub> = Q. Ciężar się nie zmienia, więc wypór też nie. Skoro F<sub>w</sub> = ρ · g · V<sub>zan</sub>, przy gęstszej wodzie wystarczy mniejsza objętość zanurzona. Barka <b>trochę się wynurzy</b>. Mietek tego nie zauważył. Miał chorobę morską.',
      fig: () => `<path d="M24 84H120L108 110H36Z" fill="${RED}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` + put(dummy({}), 70, 84, .46) + pool(0, 96, 120, 54, WAT, .8) + pool(120, 96, 120, 54, '#5DB7C7', .8) +
        `<path d="M120 60V150" stroke="${INK}" stroke-width="1.5" stroke-dasharray="5 4"/>` + arrow(128, 70, 176, 70, INK, 3) + tx(200, 80, '?', 'big', 'middle') + tx(8, 142, 'rzeka 1000', 's b') + tx(232, 142, 'morze 1030', 's b', 'end') },

    { type: 'task', id: 'A5', topic: 'B', kind: 'num', ans: 92, unit: '%', title: 'Lód w szklance',
      q: 'Zośka wrzuca kostkę lodu (920 kg/m³) do szklanki wody (1000 kg/m³). Kostka pływa. Jaka część jej objętości jest pod wodą? Podaj w procentach.',
      nudge: 'Jaki warunek spełnia każde ciało, które spokojnie pływa?',
      hint: 'Ciało pływające: V<sub>zan</sub> / V = ρ<sub>ciała</sub> / ρ<sub>cieczy</sub>.',
      sol: 'Pływa, więc Q = F<sub>w</sub>: ρ<sub>lodu</sub> · V · g = ρ<sub>wody</sub> · V<sub>zan</sub> · g. Stąd V<sub>zan</sub> / V = 920 : 1000 = 0,92 = <b>92%</b>. Nad wodą wystaje tylko 8%. Z górami lodowymi jest podobnie, dlatego statki ich nie lubią.',
      miss: [[0.92, 'Dobrze liczone, ale podaj wynik w procentach.'], [8, '8% to część nad wodą. Pytanie jest o część zanurzoną.'], [108.7, 'Odwrotnie: gęstość lodu przez gęstość wody.']],
      fig: () => `<path d="M30 40H96L90 140H36Z" fill="${GLASS}"/><path d="M32.4 60H93.6L90 140H36Z" fill="${WAT}"/>` + `<rect x="44" y="${r1(60 - 36 * .08)}" width="36" height="36" rx="4" fill="#E4F5FF" stroke="${INK}" stroke-width="2"/><rect x="44" y="60" width="36" height="${r1(36 * .92)}" fill="${WAT}" opacity=".5"/>` +
        waves(34, 94, 60) + `<path d="M28 24L36 140H90L98 24" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>` + tx(112, 44, 'lód: 920 kg/m³', 's b') + tx(112, 66, 'woda: 1000 kg/m³', 's b') + tx(112, 100, 'pod wodą:', 's b') + tx(112, 128, '? %', 'big') },

    { type: 'task', id: 'A6', topic: 'B', kind: 'mc', ans: 1, title: 'Boja testowa',
      opts: ['Zatonie', 'Będzie pływać, częściowo zanurzona', 'Zawiśnie cała pod powierzchnią', 'Wyskoczy z wody i odleci'],
      why: ['Ciężar to 30 N, a cała pod wodą dostałaby 40 N wyporu. Za dużo, żeby tonąć.', null, 'Tak byłoby, gdyby wypór całej boi równał się ciężarowi. 40 N to więcej niż 30 N.', 'Wypór działa tylko na część pod wodą. Nad wodą go nie ma, więc boja nie odleci.'],
      q: 'Mietek dostaje do testów boję: masa 3 kg, objętość 4 dm³. Wrzuca ją do jeziora. Co zrobi boja?',
      nudge: 'Jakie dwie siły walczą o boję i jak je uczciwie porównać?',
      hint: 'Policz ciężar boi i wypór, gdy cała jest pod wodą. Porównaj.',
      sol: 'Q = 3 kg · 10 N/kg = 30 N. Cała pod wodą: F<sub>w</sub> = 1000 · 10 · 0,004 = 40 N. Wypór może przekroczyć ciężar, więc boja wypłynie i <b>będzie pływać</b>, zanurzona w 3/4 objętości (wtedy F<sub>w</sub> = 30 N). Boja zdała test. Mietek wpisał to sobie.',
      fig: () => pool(0, 108, 180, 42) + `<rect x="176" y="100" width="64" height="8" fill="#C98B4E" stroke="${INK}" stroke-width="2"/><path d="M188 108V150M228 108V150" stroke="${INK}" stroke-width="4"/>` + put(dummy({ fx: '!' }), 210, 100, .5) +
        `<circle cx="100" cy="56" r="22" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M80 47Q100 41 120 47V65Q100 71 80 65Z" fill="${RED}"/><circle cx="100" cy="56" r="22" fill="none" stroke="${INK}" stroke-width="2.5"/>` + arrow(100, 82, 100, 104, INK, 2.5) +
        tx(10, 34, 'm = 3 kg', 'b') + tx(10, 56, 'V = 4 dm³', 'b') },

    { type: 'swipe', id: 'sw-b', topic: 'B', items: [
      { id: 'B1s', t: 'Ciężkie rzeczy zawsze toną.', v: false, why: 'Stalowy statek waży tysiące ton i pływa. Liczy się średnia gęstość, a nie sam ciężar.' },
      { id: 'B2s', t: 'Im głębiej zanurzymy cały klocek, tym większy wypór.', v: false, why: 'Gdy klocek jest już cały pod wodą, wypór się nie zmienia. Liczy się objętość zanurzona, nie głębokość.' },
      { id: 'B3s', t: 'W morzu łatwiej utrzymać się na wodzie niż w jeziorze.', v: true, why: 'Słona woda jest gęstsza, więc z tej samej objętości daje większy wypór.' },
      { id: 'B4s', t: 'Na pływającą łódkę działa wypór mniejszy niż jej ciężar.', v: false, why: 'Gdy coś spokojnie pływa, wypór równa się ciężarowi. Inaczej by tonęło albo wyskakiwało.' },
      { id: 'B5s', t: 'Prawo Archimedesa działa też w powietrzu.', v: true, why: 'Dlatego balon z helem leci w górę: wypór powietrza jest większy od jego ciężaru.' }] },

    /* ===== C: zadania z planem ===== */
    { type: 'law', id: 'wzory-c', topic: 'C', title: 'Wzory do zadań',
      forms: ['p = F / S', 'p = ρ · g · h', 'F<sub>w</sub> = ρ · g · V', 'ρ = m / V'],
      law: 'Najpierw zamień jednostki: cm² na m², dm³ na m³, kPa na Pa. Przyjmij g = 10 N/kg. Plan każdego zadania jest w Pomocy.',
      cap: 'Dzień 263 w labie. Szef dał mi zadania na kilka kroków. Robię je jak naprawy: po kolei i bez skrótów.',
      fig: () => `<path d="M84 66v40" stroke="${INK}" stroke-width="2.5"/><rect x="52" y="10" width="64" height="58" rx="4" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M60 24h34M60 36h44M60 48h22" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M88 54l6 6 12-14" fill="none" stroke="${RED}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>` + put(dummy({ pose: 'push' }), 18, 106, .7) },

    { type: 'task', id: 'W1', topic: 'C', kind: 'num', ans: 60, unit: 'N', title: 'Auto Szefa na podnośniku',
      q: 'Auto Szefa (1200 kg) stoi na dużym tłoku podnośnika hydraulicznego o polu 800 cm². Mały tłok pompy ma 4 cm². Z jaką siłą Mietek musi naciskać mały tłok, żeby unieść auto? Ciężar tłoków pomijamy.',
      nudge: 'Jaka siła naciska na duży tłok i co łączy ją z siłą na małym?',
      hint: 'Krok 1: ciężar auta, Q = m · g.<br>Krok 2: ciśnienie w oleju, p = Q / S₂, z polem w m²: 800 cm² = 0,08 m².<br>Krok 3: siła na mały tłok, F₁ = p · S₁, gdzie 4 cm² = 0,0004 m².',
      sol: 'Q = 1200 kg · 10 N/kg = 12 000 N.<br>p = 12 000 N : 0,08 m² = 150 000 Pa = 150 kPa.<br>F₁ = 150 000 Pa · 0,0004 m² = <b>60 N</b>.<br>Coś za coś: żeby auto wjechało 2 cm w górę, mały tłok musi przejść łącznie 2 cm · 800 : 4 = 400 cm, czyli 4 m. Dlatego się pompuje. Długo.',
      miss: [[12000, 'To wynik z kroku 1: ciężar auta. Teraz policz ciśnienie w oleju i siłę na mały tłok.'], [150000, 'To ciśnienie z kroku 2, w paskalach. Pomnóż je jeszcze przez pole małego tłoka.'], [150, 'To ciśnienie z kroku 2, w kPa. Pomnóż je przez pole małego tłoka w m².'], [600, 'Sprawdź zamianę: 4 cm² = 0,0004 m².'], [6, 'Dziesięć razy za mało. Sprawdź ciężar (Q = m · g) i zamianę 4 cm² = 0,0004 m².']],
      fig: () => pressU(34, 14, 62, 92, 150, 96, 96, 104, 122, 20) + `<rect x="104" y="78" width="92" height="6" rx="2" fill="${STEEL}" stroke="${INK}" stroke-width="2"/>` + car(150, 78, '#9A9A9A', .92) + tx(150, 30, '1200 kg', 'b', 'middle') +
        arrow(34, 40, 34, 80, RED, 4) + tx(46, 52, sub('F', '1', ' = ?'), 'big') + tx(34, 135, '4 cm²', 's', 'middle') + tx(150, 135, '800 cm²', 's', 'middle') },

    { type: 'task', id: 'W2', topic: 'C', kind: 'num', ans: 12.5, unit: 'razy', title: 'Słoń kontra szpilki',
      q: 'Lab testuje nową podłogę. Najpierw wchodzi słoń: 4000 kg, cztery stopy po 0,1 m². Potem Zośka w szpilkach: 50 kg, połowa ciężaru na dwóch obcasach po 1 cm². Ile razy większe ciśnienie wywierają obcasy niż stopy słonia?',
      nudge: 'Na jaką powierzchnię rozkłada się ciężar słonia, a na jaką ciężar Zośki?',
      hint: 'Krok 1: ciśnienie słonia, p₁ = m · g / S, gdzie S = 4 · 0,1 m².<br>Krok 2: siła na obcasy, połowa z 50 kg · 10 N/kg.<br>Krok 3: ciśnienie obcasów, p₂ = F / S, gdzie S = 2 cm² = 0,0002 m².<br>Krok 4: podziel p₂ przez p₁.',
      sol: 'Słoń: Q = 40 000 N, S = 0,4 m², p₁ = 100 000 Pa = 100 kPa.<br>Zośka: Q = 500 N, na obcasy 250 N, S = 0,0002 m², p₂ = 1 250 000 Pa = 1250 kPa.<br>p₂ : p₁ = <b>12,5</b>. Zośka jest 80 razy lżejsza, a naciska mocniej. Podłoga zapamiętała Zośkę, słonia nie.',
      miss: [[40000, 'To wynik z kroku 1: ciężar słonia. Dalej ciśnienie i porównanie.'], [100, 'To ciśnienie słonia w kPa. Policz jeszcze ciśnienie obcasów i podziel.'], [1250, 'To ciśnienie obcasów w kPa. Podziel je przez ciśnienie słonia.'], [0.08, 'Odwrotnie: ciśnienie obcasów przez ciśnienie słonia.'], [25, 'Na obcasy przypada tylko połowa ciężaru Zośki.'], [3.125, 'Słoń stoi na czterech nogach: S = 4 · 0,1 m² = 0,4 m².']],
      fig: () => ground(124, 0, 240) + elephant(70, 124) + put(dummy({ who: ZOSKA }), 178, 122, .66) + heel(178, 122) + tx(66, 24, '4000 kg', 'b', 'middle') + tx(66, 142, '4 × 0,1 m²', 's', 'middle') + tx(184, 40, '50 kg', 'b', 'middle') + tx(184, 142, 'obcas 1 cm²', 's', 'middle') },

    { type: 'task', id: 'W3', topic: 'C', kind: 'num', ans: 20, unit: 'm', title: 'Trzy atmosfery',
      q: 'Nad jeziorem ciśnienie atmosferyczne wynosi 100 kPa. Zośka opuszcza Mietka z czujnikiem, aż łączne ciśnienie (powietrza i wody razem) będzie trzy razy większe niż na powierzchni. Na jakiej głębokości jest wtedy Mietek? Woda: 1000 kg/m³.',
      nudge: 'Jaka część łącznego ciśnienia pochodzi od samej wody?',
      hint: 'Krok 1: łączne ciśnienie, 3 · 100 kPa.<br>Krok 2: ile z tego daje sama woda? Odejmij ciśnienie atmosferyczne.<br>Krok 3: h = p / (ρ · g), z ciśnieniem w paskalach.',
      sol: 'p<sub>całk</sub> = 3 · 100 kPa = 300 kPa.<br>Woda: p = 300 kPa − 100 kPa = 200 kPa = 200 000 Pa.<br>h = 200 000 Pa : (1000 kg/m³ · 10 N/kg) = <b>20 m</b>. Każde 10 m wody dokłada mniej więcej jedną atmosferę. Mietek zaliczył dwie.',
      miss: [[300, 'To wynik z kroku 1: łączne ciśnienie w kPa. Szukamy głębokości.'], [200, 'To ciśnienie samej wody z kroku 2. Teraz h = p / (ρ · g).'], [30, 'Atmosfera nie pochodzi od wody. Odejmij 100 kPa przed liczeniem h.'], [0.02, 'Zamień kPa na Pa przed dzieleniem: 200 kPa = 200 000 Pa.'], [0.03, 'Dwa błędy naraz: odejmij atmosferę i zamień kPa na Pa.']],
      fig: () => pool(0, 40, 240, 110) + tx(8, 30, 'powietrze: 100 kPa', 's b') + `<path d="M153 0V84" stroke="#B5832F" stroke-width="2.5"/>` + put(dummy({ pose: 'fly' }), 158, 136, .5) + `<circle cx="166" cy="136" r="5" fill="${YEL}" stroke="${INK}" stroke-width="2"/>` +
        arrow(52, 88, 52, 43, INK, 2) + arrow(52, 88, 52, 134, INK, 2) + tx(60, 94, 'h = ?', 'big') + tx(232, 108, 'razem:', 's b', 'end') + tx(232, 128, '300 kPa', 's b', 'end') },

    { type: 'task', id: 'W4', topic: 'C', kind: 'num', ans: 7725, unit: 'kg', title: 'Okienko łodzi',
      q: 'Mietek płynie łodzią badawczą 150 m pod powierzchnią morza (1030 kg/m³). Patrzy przez okienko o polu 0,05 m². W środku jest zwykłe powietrze, więc okno trzyma tylko ciśnienie wody. Jaka masa położona na okienku naciskałaby na nie tak samo?',
      nudge: 'Jak przejść od ciśnienia wody do siły na okienko, a od siły do masy?',
      hint: 'Krok 1: ciśnienie wody, p = ρ · g · h.<br>Krok 2: siła nacisku na okienko, F = p · S.<br>Krok 3: masa o takim ciężarze, m = F / g.',
      sol: 'p = 1030 kg/m³ · 10 N/kg · 150 m = 1 545 000 Pa.<br>F = 1 545 000 Pa · 0,05 m² = 77 250 N.<br>m = 77 250 N : 10 N/kg = <b>7725 kg</b>. Ponad 7 ton na małym okienku. Mietek patrzy teraz w drugą stronę.',
      miss: [[77250, 'To siła z kroku 2. Zamień ją jeszcze na masę: m = F / g.'], [1545, 'To ciśnienie z kroku 1 w kPa. Dalej: siła na okienko, potem masa.'], [1545000, 'To ciśnienie z kroku 1 w paskalach. Dalej: siła na okienko, potem masa.'], [7500, 'Tak wychodzi dla słodkiej wody. Morze ma 1030 kg/m³.'], [7.725, 'Ciśnienie podstaw w paskalach, nie w kilopaskalach.'], [772.5, 'Zabrakło g w kroku 1: p = ρ · g · h.']],
      fig: () => pool(0, 14, 240, 136, '#5DB7C7') + bathy(140, 100) + arrow(28, 50, 28, 17, INK, 2) + arrow(28, 50, 28, 82, INK, 2) + tx(36, 56, '150 m', 'b') + tx(232, 34, 'm = ?', 'big', 'end') + tx(232, 146, 'okienko 0,05 m²', 's b', 'end') },

    { type: 'task', id: 'W5', topic: 'C', kind: 'num', ans: 2600, unit: 'kg/m³', title: 'Skała z Księżyca',
      q: 'Szef kupił w internecie „skałę z Księżyca”. Zośka sprawdza ją siłomierzem: w powietrzu 6,5 N, cała w wodzie 4 N. Jaka jest gęstość skały?',
      nudge: 'Co mówi różnica wskazań siłomierza w powietrzu i w wodzie?',
      hint: 'Krok 1: masa, m = Q / g.<br>Krok 2: wypór, czyli różnica wskazań.<br>Krok 3: objętość, V = F<sub>w</sub> / (ρ<sub>wody</sub> · g), w m³.<br>Krok 4: gęstość, ρ = m / V.',
      sol: 'm = 6,5 N : 10 N/kg = 0,65 kg.<br>F<sub>w</sub> = 6,5 N − 4 N = 2,5 N.<br>V = 2,5 N : (1000 kg/m³ · 10 N/kg) = 0,00025 m³.<br>ρ = 0,65 kg : 0,00025 m³ = <b>2600 kg/m³</b>. Tyle co granit. Szef nie chce o tym rozmawiać.',
      miss: [[0.65, 'To masa z kroku 1. Dalej wypór, objętość i gęstość.'], [2.5, 'To wypór z kroku 2. Dalej objętość i gęstość.'], [0.00025, 'To objętość z kroku 3. Ostatni krok: ρ = m / V.'], [0.25, 'To objętość w dm³. Ostatni krok: ρ = m / V, z objętością w m³.'], [2.6, 'Objętość podstaw w m³, nie w dm³.'], [1600, 'Do masy bierzemy ciężar w powietrzu, 6,5 N, a nie wskazanie w wodzie.'], [26000, 'To ciężar przez objętość. Najpierw masa: m = Q / g = 0,65 kg.']],
      fig: () => `<path d="M10 10H230" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` + dyn(56, 16, 62, '6,5 N', .7) + rock(56, 92, '#9C9C9C') + tank(138, 56, 92, 86, 74) + dyn(184, 16, 80, '4 N', .45) + rock(184, 110, '#9C9C9C') +
        tx(56, 132, '„z Księżyca”', 's b', 'middle') + tx(80, 108, 'ρ = ?', 'big') },

    { type: 'task', id: 'W6', topic: 'C', kind: 'num', ans: 800, unit: 'kg/m³', title: 'Kanister bez etykiety',
      q: 'W labie stoi kanister bez etykiety. Zośka bada ciecz walcem na siłomierzu: w powietrzu 5,4 N, cały w wodzie 3,4 N, cały w tajemniczej cieczy 3,8 N. Jaka jest gęstość cieczy? Mietek chciał ją powąchać. Nie pozwolono.',
      nudge: 'Po co mierzyć walec w wodzie, skoro pytanie jest o tajemniczą ciecz?',
      hint: 'Krok 1: wypór w wodzie, 5,4 N − 3,4 N.<br>Krok 2: objętość walca, V = F<sub>w</sub> / (ρ<sub>wody</sub> · g).<br>Krok 3: wypór w cieczy, 5,4 N − 3,8 N.<br>Krok 4: ρ = F<sub>w</sub> / (g · V), z wyporem w cieczy.',
      sol: 'Wypór w wodzie: 2 N, więc V = 2 N : (1000 kg/m³ · 10 N/kg) = 0,0002 m³.<br>Wypór w cieczy: 5,4 N − 3,8 N = 1,6 N.<br>ρ = 1,6 N : (10 N/kg · 0,0002 m³) = <b>800 kg/m³</b>. Może to być nafta. Szybciej: ρ = 1000 kg/m³ · 1,6 : 2. Dobrze, że Mietek nie wąchał.',
      miss: [[2, 'To wypór w wodzie z kroku 1. Dalej objętość, wypór w cieczy i gęstość.'], [0.0002, 'To objętość walca z kroku 2. Dalej wypór w cieczy i gęstość.'], [0.2, 'To objętość w dm³. Do gęstości potrzebne są m³ i wypór w cieczy.'], [1.6, 'To wypór w cieczy z kroku 3. Ostatni krok: ρ = F<sub>w</sub> / (g · V).'], [0.8, 'Objętość podstaw w m³: 0,2 dm³ = 0,0002 m³.'], [1250, 'Odwrotnie: wypór w cieczy przez wypór w wodzie, razy 1000 kg/m³.'], [1900, 'Do wzoru idzie wypór w cieczy (5,4 N − 3,8 N), a nie wskazanie siłomierza.']],
      fig: () => `<path d="M8 10H232" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` + [[36, 0, '5,4 N'], [112, 1, '3,4 N'], [190, 2, '3,8 N']].map(([x, j, s]) => {
        const y = j ? 98 : 82;
        return dyn(x, 16, y - 16, s, [.75, .5, .58][j]) + (j ? tank(x - 22, 70, 44, 72, 84, j === 2 ? NAFTA : WAT) : '') + `<rect x="${x - 7}" y="${y}" width="14" height="22" rx="2" fill="${STEEL}" stroke="${INK}" stroke-width="2"/>`;
      }).join('') + tx(36, 138, 'powietrze', 's', 'middle') + tx(112, 138, 'woda', 's', 'middle') + tx(190, 138, '?', 'b', 'middle') },

    { type: 'task', id: 'W7', topic: 'C', kind: 'num', ans: 8, unit: 'manekinów', title: 'Tratwa dla manekinów',
      q: 'Lab zbił tratwę z 8 sosnowych bali, każdy 0,1 m³ (500 kg/m³). Pływa po jeziorze (1000 kg/m³). Ile manekinów dziecięcych po 45 kg może wejść na tratwę, żeby nie zanurzyła się cała? Mietek ma 75 kg, więc czeka na brzegu.',
      nudge: 'Jaki największy wypór może dać tratwa i ile z niego zjada ona sama?',
      hint: 'Krok 1: masa tratwy, m = ρ · V, gdzie V = 8 · 0,1 m³.<br>Krok 2: największy wypór, gdy cała tratwa jest pod wodą.<br>Krok 3: wypór minus ciężar tratwy to ciężar ładunku. Zamień go na kg.<br>Krok 4: podziel przez 45 kg i zaokrąglij w dół.',
      sol: 'V = 0,8 m³, m = 500 kg/m³ · 0,8 m³ = 400 kg, czyli Q = 4000 N.<br>Największy wypór: 1000 kg/m³ · 10 N/kg · 0,8 m³ = 8000 N.<br>Na ładunek zostaje 8000 N − 4000 N = 4000 N, czyli 400 kg.<br>400 kg : 45 kg ≈ 8,9, więc <b>8 manekinów</b>. Dziewiąty zatopiłby wszystkich. Mietek na brzegu czuje się mniej pominięty.',
      miss: [[400, 'To masa tratwy z kroku 1 albo ładunek z kroku 3. Podziel ładunek przez 45 kg.'], [8000, 'To największy wypór z kroku 2. Odejmij ciężar tratwy i zamień na kg.'], [9, 'Dziewiąty manekin przeciąży tratwę: 9 · 45 kg = 405 kg, a to więcej niż 400 kg.'], [8.9, 'Manekiny dzielą się tylko na całe. Zaokrąglij w dół.'], [17, 'Zapomniany ciężar samej tratwy. Ją też musi utrzymać wypór.'], [17.8, 'Zapomniany ciężar samej tratwy. Ją też musi utrzymać wypór.']],
      fig: () => Array.from({ length: 8 }, (_, i) => `<circle cx="${34 + i * 19}" cy="104" r="9.5" fill="#C98B4E" stroke="${INK}" stroke-width="2"/><circle cx="${34 + i * 19}" cy="104" r="4" fill="none" stroke="#8a5a2b" stroke-width="1.5"/>`).join('') +
        [60, 98, 136].map(x => put(dummy({ who: KID }), x, 94, .34)).join('') + pool(0, 104, 194, 46, WAT, .8) + `<path d="M194 86H240V150H210Z" fill="#E3C38A" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` + put(dummy({}), 220, 86, .44) + tx(110, 40, 'ile?', 'big', 'middle') },

    { type: 'task', id: 'W8', topic: 'C', kind: 'num', ans: 2.36, unit: 'kg', title: 'Balon z helem',
      q: 'Lab wypuszcza balon meteorologiczny: 3 m³ helu (0,18 kg/m³), powłoka 1 kg. Powietrze ma gęstość 1,3 kg/m³. Wypór działa też w gazach. Jaką największą masę przyrządów uniesie balon? Mietek się zgłosił. Za ciężki.',
      nudge: 'Co pcha balon w górę, a co ciągnie go w dół, oprócz przyrządów?',
      hint: 'Krok 1: wypór powietrza, F<sub>w</sub> = ρ<sub>powietrza</sub> · g · V.<br>Krok 2: ciężar helu: m = ρ<sub>helu</sub> · V, potem Q = m · g.<br>Krok 3: od wyporu odejmij ciężar helu i powłoki (10 N).<br>Krok 4: zamień wynik na masę.',
      sol: 'F<sub>w</sub> = 1,3 kg/m³ · 10 N/kg · 3 m³ = 39 N.<br>Hel: 0,18 kg/m³ · 3 m³ = 0,54 kg, czyli 5,4 N. Powłoka: 10 N.<br>Na przyrządy zostaje 39 N − 5,4 N − 10 N = 23,6 N, czyli <b>2,36 kg</b>. Mietek ma 75 kg. Zostaje na ziemi.',
      miss: [[39, 'To wypór z kroku 1. Odejmij jeszcze ciężar helu i powłoki.'], [5.4, 'To ciężar helu z kroku 2. Dalej: wypór minus hel minus powłoka.'], [23.6, 'To ciężar przyrządów w niutonach. Zamień na masę: m = Q / g.'], [3.36, 'Zapomniana powłoka: 1 kg, czyli 10 N.'], [2.9, 'Zapomniany ciężar helu: 5,4 N.'], [3.9, 'To sam wypór zamieniony na kg. Odejmij hel i powłokę.'], [0.54, 'To masa helu. Dalej: wypór minus hel minus powłoka.']],
      fig: () => ground(140, 0, 240) + `<path d="M132 84V108" stroke="${INK}" stroke-width="1.5"/><circle cx="132" cy="48" r="36" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M126 84h12l-6 6z" fill="${INK}"/>` + tx(132, 54, '3 m³ helu', 's b', 'middle') +
        `<rect x="120" y="108" width="24" height="18" rx="2" fill="#ddd" stroke="${INK}" stroke-width="2"/>` + tx(152, 124, 'm = ?', 'big') + put(dummy({ pose: 'cheer' }), 50, 140, .62) },

    { type: 'swipe', id: 'sw-c', topic: 'C', items: [
      { id: 'C1s', t: '1 cm² to 0,0001 m².', v: true, why: '1 m = 100 cm, więc 1 m² = 100 · 100 cm² = 10 000 cm².' },
      { id: 'C2s', t: '1 dm³ to 0,01 m³.', v: false, why: '1 dm³ = 0,001 m³. To sześcian 10 cm na 10 cm na 10 cm, czyli litr.' },
      { id: 'C3s', t: '100 kPa to tyle samo co 1000 hPa.', v: true, why: '1 kPa = 10 hPa. Ciśnienie atmosferyczne to około 1000 hPa.' },
      { id: 'C4s', t: 'Siłomierz w wodzie pokazuje mniej, bo ciało traci część masy.', v: false, why: 'Masa się nie zmienia. Woda pcha ciało w górę i część ciężaru przejmuje wypór.' },
      { id: 'C5s', t: 'Podnośnik, który zwiększa siłę 200 razy, wymaga 200 razy dłuższej drogi tłoka.', v: true, why: 'Objętość oleju się nie zmienia: S₁ · h₁ = S₂ · h₂. Coś za coś.' }] }
  ],
  /* Sprawdzian: jeden wariant na zadanie (of = id zadania), ta sama fizyka, inne liczby, inne słowa */
  variants: [
    { of: 'P1', ans: 12000, unit: 'N', calc: () => 150 * 480 / 6,
      q: 'Szef chce zgnieść starą blaszaną szafkę. Kładzie ją pod tłokiem prasy hydraulicznej, który ma 480 cm². Mietek pcha drugi, wąski tłok o polu 6 cm² z siłą 150 N. Ile wynosi siła zgniatająca szafkę?',
      sol: 'S₂ / S₁ = 480 cm² : 6 cm² = 80, więc F₂ = 80 · 150 N = <b>12 000 N</b>. Jakby na szafce zaparkowało auto Szefa. Szafka jest teraz tacą.' },
    { of: 'P2', ans: 1, opts: ['Ten na prawej ściance, na wprost tłoka', 'Każdy pokaże ten sam wzrost', 'Ten na dnie, bo woda naciska w dół', 'Ten tuż przy tłoku'],
      q: 'Zamknięty zbiornik jest pełen wody. W lewą ściankę wchodzi tłok. Czujniki ciśnienia siedzą przy tłoku, na prawej ściance, na dnie i w pokrywie. Szef wciska tłok. Który czujnik pokaże największy wzrost ciśnienia? Ciężar wody pomijamy.',
      sol: 'Prawo Pascala: nacisk tłoka rozchodzi się w zamkniętej wodzie po równo w każdą stronę. Dlatego <b>każdy czujnik pokaże ten sam wzrost</b>. Odległość od tłoka i kierunek nie grają roli. Szef sprawdził dwa razy.' },
    { of: 'P5', ans: 320, unit: 'N', calc: () => 80 * 8 / 2,
      q: 'Rowerzystka ściska klamkę hydraulicznego hamulca tarczowego. Tłoczek w klamce (2 cm²) naciska olej siłą 80 N. Tłoczek w zacisku przy tarczy ma 8 cm². Jaką siłą olej pcha ten drugi tłoczek?',
      sol: 'S₂ / S₁ = 8 cm² : 2 cm² = 4, więc F₂ = 4 · 80 N = <b>320 N</b>. Olej w przewodzie: 80 N : 0,0002 m² = 400 000 Pa, czyli 400 kPa. Rower stanął. Rowerzystka została na siodełku.' },
    { of: 'P3', ans: 120, unit: 'kPa', calc: () => 1000 * 10 * 12 / 1000,
      q: 'Szef upuścił kluczyki od auta do zalanego wodą kamieniołomu (1000 kg/m³). Leżą na dnie, 12 m pod powierzchnią. Mietek po nie nurkuje. Ile wynosi tam ciśnienie hydrostatyczne? Podaj w kPa.',
      sol: 'p = ρ · g · h = 1000 kg/m³ · 10 N/kg · 12 m = 120 000 Pa = <b>120 kPa</b>. Mietek wrócił z kluczykami. Auto Szefa i tak nie zapaliło.' },
    { of: 'P4', ans: 0, opts: ['Wszędzie jest jednakowe', 'W wannie', 'W wąskim wazonie', 'W wiadrze, szerszym u góry'],
      q: 'Wanna, wąski wazon i wiadro rozszerzone ku górze: w każdym woda ma 40 cm głębokości. Szef twierdzi, że wygrywa wanna, bo mieści najwięcej wody. Gdzie woda daje na dno największe ciśnienie?',
      sol: 'We wzorze p = ρ · g · h nie ma kształtu naczynia ani ilości wody. Ciecz i wysokość te same, więc ciśnienie na dno jest <b>wszędzie jednakowe</b>. Wanna ma tylko większe dno, więc większą siłę nacisku. Szef przegrał. Do raportu to nie trafi.' },
    { of: 'P6', ans: 3, unit: 'm', calc: () => 27 * 1000 / (900 * 10),
      q: 'Olejarnia trzyma olej rzepakowy (900 kg/m³) w wysokim stalowym zbiorniku. Czujnik w dnie pokazuje 27 kPa: tyle ciśnienia daje sam olej. Do jakiej wysokości sięga olej w zbiorniku?',
      sol: 'h = p / (ρ · g) = 27 000 Pa : (900 kg/m³ · 10 N/kg) = 27 000 : 9000 = <b>3 m</b>. Mietek chciał to zmierzyć miarką, od środka. Szef dopisał to do listy złych pomysłów.' },
    { of: 'A1', ans: 30, unit: 'N', calc: () => 1000 * 10 * (3 / 1000),
      q: 'Szef ćwiczył nad basenem i upuścił żeliwny hantel (7200 kg/m³, objętość 3 dm³). Hantel leży teraz na dnie, cały w wodzie. Jaką siłą woda wypycha go w górę?',
      sol: 'F<sub>w</sub> = 1000 kg/m³ · 10 N/kg · 0,003 m³ = <b>30 N</b>. Żeliwo nic tu nie zmienia: liczą się gęstość wody i objętość hantla. Hantel i tak zostaje na dnie, bo waży 216 N. Nurkuje Mietek.' },
    { of: 'A2', ans: 6, unit: 'N', calc: () => 15 - 9,
      q: 'Trener przywiózł z gór kamień i zawiesza go na siłomierzu: 15 N. Potem zanurza kamień w całości w wiadrze z wodą i siłomierz pokazuje już tylko 9 N. Ile wynosi siła wyporu?',
      sol: 'F<sub>w</sub> = 15 N − 9 N = <b>6 N</b>. Przy okazji objętość: V = 6 N : (1000 kg/m³ · 10 N/kg) = 0,0006 m³, czyli 0,6 dm³. Kamień robi teraz za przycisk do papieru.' },
    { of: 'A3', ans: 1, opts: ['Korek od butelki, 240 kg/m³', 'Kostka lodu, 920 kg/m³', 'Klocek sosnowy, 500 kg/m³', 'Kawałek styropianu, 20 kg/m³'],
      q: 'Zośka nalewa do szklanego akwarium naftę (800 kg/m³). Szef wrzuca tam po kolei cztery przedmioty. Który z nich opadnie na dno?',
      sol: 'Tonie to, co jest gęstsze od cieczy, w której leży. Nafta ma 800 kg/m³, a lód 920 kg/m³, więc <b>kostka lodu</b> idzie na dno. W wodzie by pływała. Tu wody nie ma. Reszta zostaje na powierzchni.' },
    { of: 'A4', ans: 2, opts: ['Wynurzy się nieco wyżej', 'Zostanie bez zmian, bo ciężar ten sam', 'Zanurzy się trochę głębiej', 'Pójdzie na dno'],
      q: 'Kontenerowiec wpływa z oceanu (1025 kg/m³) do portu na rzece (1000 kg/m³). Ładunek zostaje na pokładzie bez zmian. Co dzieje się z jego zanurzeniem?',
      sol: 'Statek pływa, więc F<sub>w</sub> = Q, a ciężar się nie zmienia. Rzeka jest rzadsza od oceanu, więc ten sam wypór wymaga większej objętości pod wodą. Statek <b>zanurzy się trochę głębiej</b>. Dlatego burty mają osobne kreski dla wody słonej i słodkiej.' },
    { of: 'A5', ans: 75, unit: '%', calc: () => 750 / 1000 * 100,
      q: 'Szef puszcza w wannie (woda: 1000 kg/m³) łódeczkę wyciętą z jednego kawałka dębu, 750 kg/m³. Łódeczka spokojnie pływa. Jaki procent jej objętości jest zanurzony?',
      sol: 'Pływa, więc ciężar = wypór: 750 · V · g = 1000 · V<sub>zan</sub> · g. Stąd V<sub>zan</sub> : V = 750 : 1000 = 0,75, czyli <b>75%</b>. Ćwierć łódeczki sterczy nad wodą. Szef nie mówi, skąd ją ma.' },
    { of: 'A6', ans: 2, opts: ['Wystrzeli nad powierzchnię', 'Będzie pływać, trochę wystając', 'Opadnie na dno', 'Zawiśnie w wodzie pod powierzchnią'],
      q: 'Zośka zamyka czujnik w szczelnej skrzynce. Razem mają masę 6 kg i objętość 5 dm³. Skrzynka ląduje w stawie. Co zrobi?',
      sol: 'Q = 6 kg · 10 N/kg = 60 N. Cała pod wodą: F<sub>w</sub> = 1000 · 10 · 0,005 = 50 N. Nawet największy wypór jest mniejszy od ciężaru, więc skrzynka <b>opadnie na dno</b>. Czujnik zmierzy dno stawu. To też dane.' },
    { of: 'W1', ans: 75, unit: 'N', calc: () => (1500 * 10 / (600 / 10000)) * (3 / 10000),
      q: 'Mechaniczka podnosi w warsztacie terenówkę sąsiada (1500 kg). Terenówka wjechała na szeroki tłok podnośnika: 600 cm². Wąski tłoczek pompy ma 3 cm². Jaka siła na tłoczku wystarczy, żeby terenówka poszła w górę? Tłoki są lekkie.',
      sol: 'Q = 1500 kg · 10 N/kg = 15 000 N.<br>p = 15 000 N : 0,06 m² = 250 000 Pa = 250 kPa.<br>F₁ = 250 000 Pa · 0,0003 m² = <b>75 N</b>.<br>Tyle, ile waży 7,5 kg. Sąsiad mówi, że podniósł terenówkę sam.' },
    { of: 'W2', ans: 12, unit: 'razy', calc: () => ((75 * 10 / 2) / (2.5 / 10000)) / ((500 * 10) / (4 * 0.01)),
      q: 'Próba lodowiska. Koń (500 kg) staje na czterech kopytach, każde dotyka lodu na 0,01 m². Mietek (75 kg) staje na łyżwach: każda płoza dźwiga pół jego ciężaru na 2,5 cm². Ile razy ciśnienie pod płozą przewyższa ciśnienie pod kopytami?',
      sol: 'Koń: Q = 5000 N, S = 0,04 m², p₁ = 125 000 Pa = 125 kPa.<br>Mietek: Q = 750 N, na płozę 375 N, S = 0,00025 m², p₂ = 1 500 000 Pa = 1500 kPa.<br>p₂ : p₁ = <b>12</b>. Po koniu lód jest gładki. Po Mietku zostały rysy.' },
    { of: 'W3', ans: 12, unit: 'm', calc: () => (2.5 * 80 - 80) * 1000 / (1000 * 10),
      q: 'Wysoko w górach nad jeziorem powietrze daje 80 kPa. Nurek schodzi w głąb, dopóki manometr nie pokaże 2,5 raza tyle, wliczając powietrze i wodę. Jak głęboko zszedł? Gęstość wody 1000 kg/m³.',
      sol: 'p<sub>całk</sub> = 2,5 · 80 kPa = 200 kPa.<br>Woda: p = 200 kPa − 80 kPa = 120 kPa = 120 000 Pa.<br>h = 120 000 Pa : (1000 kg/m³ · 10 N/kg) = <b>12 m</b>. W górach powietrze naciska słabiej. Woda nie.' },
    { of: 'W4', ans: 4120, unit: 'kg', calc: () => 1030 * 10 * 200 * 0.02 / 10,
      q: 'Robot Zośki nurkuje w morzu (1030 kg/m³) na 200 m. Szybka kamery ma pole 0,02 m². W środku robota jest sucho i ciśnienie jak na plaży, więc liczy się sama woda. Jaki ładunek (w kg) położony na szybce dociskałby ją równie mocno?',
      sol: 'p = 1030 kg/m³ · 10 N/kg · 200 m = 2 060 000 Pa.<br>F = 2 060 000 Pa · 0,02 m² = 41 200 N.<br>m = 41 200 N : 10 N/kg = <b>4120 kg</b>. Cztery tony na szybce mniejszej od kartki z zeszytu. Zośka ma film.' },
    { of: 'W5', ans: 8500, unit: 'kg/m³', calc: () => (8.5 / 10) / ((8.5 - 7.5) / (1000 * 10)),
      q: 'Szef dostał „złotą” statuetkę Szefa Roku. Zośka wiesza ją na siłomierzu: w powietrzu 8,5 N, cała zanurzona w wodzie 7,5 N. Ile wynosi gęstość statuetki?',
      sol: 'm = 8,5 N : 10 N/kg = 0,85 kg.<br>F<sub>w</sub> = 8,5 N − 7,5 N = 1 N.<br>V = 1 N : (1000 kg/m³ · 10 N/kg) = 0,0001 m³.<br>ρ = 0,85 kg : 0,0001 m³ = <b>8500 kg/m³</b>. Złoto ma 19 300 kg/m³. To mosiądz. Statuetka i tak stoi na biurku.' },
    { of: 'W6', ans: 1200, unit: 'kg/m³', calc: () => (10 - 5.2) / (10 * ((10 - 6) / (1000 * 10))),
      q: 'Szef znalazł w szafce butelkę gęstego płynu bez napisu. Zośka wiesza obciążnik na siłomierzu: 10 N nad stołem, 6 N w wodzie, 5,2 N w płynie, zawsze cały pod powierzchnią. Ile wynosi gęstość płynu? Mietek nie próbuje: nie ma żołądka.',
      sol: 'Wypór w wodzie: 10 N − 6 N = 4 N, więc V = 4 N : (1000 kg/m³ · 10 N/kg) = 0,0004 m³.<br>Wypór w płynie: 10 N − 5,2 N = 4,8 N.<br>ρ = 4,8 N : (10 N/kg · 0,0004 m³) = <b>1200 kg/m³</b>. Gęstszy od wody. Pewnie mocna solanka.' },
    { of: 'W7', ans: 7, unit: 'harcerzy', calc: () => Math.floor((1000 * 10 * 6 * 0.15 - 600 * 6 * 0.15 * 10) / 10 / 50),
      q: 'Harcerze zbili tratwę z 6 modrzewiowych bali (600 kg/m³), każdy ma 0,15 m³. Rzeka: 1000 kg/m³. Ilu harcerzy po 50 kg zmieści się na pokładzie, zanim tratwa całkiem zniknie pod wodą? Mietek nie ma mięśni, więc pilnuje plecaków.',
      sol: 'V = 0,9 m³, m = 600 kg/m³ · 0,9 m³ = 540 kg, Q = 5400 N.<br>Największy wypór: 1000 · 10 · 0,9 = 9000 N.<br>Na ludzi zostaje 9000 N − 5400 N = 3600 N, czyli 360 kg.<br>360 kg : 50 kg = 7,2, więc <b>7 harcerzy</b>. Ósmy zamoczyłby wszystkich.' },
    { of: 'W8', ans: 3.6, unit: 'kg', calc: () => (1.3 * 10 * 5 - 0.18 * 5 * 10 - 2 * 10) / 10,
      q: 'Na szkolny festyn ktoś z klasy chce podnieść baner balonem. W balonie jest 5 m³ helu o gęstości 0,18 kg/m³, a powłoka z linką ma 2 kg. Powietrze: 1,3 kg/m³. Jaka może być największa masa banera, żeby balon jeszcze wzleciał?',
      sol: 'F<sub>w</sub> = 1,3 kg/m³ · 10 N/kg · 5 m³ = 65 N.<br>Hel: 0,18 kg/m³ · 5 m³ = 0,9 kg, czyli 9 N. Powłoka z linką: 20 N.<br>Na baner zostaje 65 N − 9 N − 20 N = 36 N, czyli <b>3,6 kg</b>. Szkolny baner waży 4 kg. Wisi na płocie.' }
  ]
});
}

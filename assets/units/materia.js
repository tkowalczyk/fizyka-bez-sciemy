/* Dział 4: Właściwości materii. Karty w kolejności feedu. */
{
'use strict';
const { INK, YEL, RED, MIETEK, ZOSKA, dummy, mark, put, arrow, tx, dim, ground, crate, fmt, clamp, r1 } = F7.kit;

/* rekwizyty i pomocniki tylko dla tego działu */
const WAT = '#7CC8F2', ICE = '#D9F1FF', HG = '#B4BCC4', BRK = '#C9573A', SAND = '#EBCB8B', INKP = '#7B3FC4';
const rn = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const tri = u => { const f = ((u % 2) + 2) % 2; return f < 1 ? f : 2 - f; };
const fold = (x, a, b) => a + tri((x - a) / (b - a)) * (b - a);
const ease = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const mixC = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), clamp(k, 0, 1))).toString(16).padStart(2, '0')).join('');
const dot = (x, y, r = 7, c = WAT) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${c}" stroke="${INK}" stroke-width="1.5"/>`;
const jar = (x, y, w, h, lv = 0, col = WAT) => (lv ? `<rect x="${x}" y="${r1(y + h - lv)}" width="${w}" height="${r1(lv)}" fill="${col}"/>` : '') +
  `<path d="M${x} ${y}V${y + h}H${x + w}V${y}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>`;
const brick = (x, y, w, h, d = 0) => (d ? `<path d="M${r1(x)} ${r1(y - h)}l${r1(d * .5)} ${r1(-d * .36)}h${r1(w)}l${r1(-d * .5)} ${r1(d * .36)}Z" fill="#E07A58" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
  `<path d="M${r1(x + w)} ${r1(y - h)}l${r1(d * .5)} ${r1(-d * .36)}v${r1(h)}l${r1(-d * .5)} ${r1(d * .36)}Z" fill="#9E3F27" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` : '') +
  `<rect x="${r1(x)}" y="${r1(y - h)}" width="${r1(w)}" height="${r1(h)}" fill="${BRK}" stroke="${INK}" stroke-width="2"/>`;
const scales = (x, y, w, s) => `<rect x="${x + 8}" y="${y - 30}" width="${w - 16}" height="6" rx="2" fill="#D6DADD" stroke="${INK}" stroke-width="2"/><rect x="${x + w / 2 - 5}" y="${y - 25}" width="10" height="5" fill="${INK}"/>` +
  `<rect x="${x}" y="${y - 21}" width="${w}" height="21" rx="5" fill="#9AA3AB" stroke="${INK}" stroke-width="2.5"/><rect x="${r1(x + w * .2)}" y="${y - 17}" width="${r1(w * .6)}" height="14" rx="2" fill="#1B2620"/>` + tx(x + w / 2, y - 5.5, s, 'lab', 'middle');
const tube = (x, yb, w, h, max, vol, col = WAT) => {
  const Y = q => yb - q / max * h;
  let s = `<rect x="${x}" y="${r1(Y(vol))}" width="${w}" height="${r1(yb - Y(vol))}" fill="${col}"/>`;
  for (let q = 10; q <= max; q += 10) s += `<path d="M${x + w - (q % 50 ? 7 : 14)} ${r1(Y(q))}H${x + w}" stroke="${INK}" stroke-width="1.5"/>`;
  return s + `<path d="M${x} ${yb - h - 12}V${yb}H${x + w}V${yb - h - 12}" fill="none" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><rect x="${x - 10}" y="${yb}" width="${w + 20}" height="8" rx="3" fill="#9AA3AB" stroke="${INK}" stroke-width="2"/>`;
};
const snowy = (y, x2 = 240) => `<rect x="0" y="${y}" width="${x2}" height="${150 - y}" fill="#fff"/><path d="M0 ${y}H${x2}" stroke="#9CC7E4" stroke-width="3"/>`;
const cube = (x, y, s, c) => `<path d="M${r1(x)} ${r1(y)}l${r1(s * .22)} ${r1(-s * .16)}h${r1(s)}v${r1(s)}l${r1(-s * .22)} ${r1(s * .16)}Z" fill="${mixC(c, '#000000', .18)}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` +
  `<path d="M${r1(x)} ${r1(y)}l${r1(s * .22)} ${r1(-s * .16)}h${r1(s)}l${r1(-s * .22)} ${r1(s * .16)}Z" fill="${mixC(c, '#ffffff', .45)}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><rect x="${r1(x)}" y="${r1(y)}" width="${r1(s)}" height="${r1(s)}" fill="${c}" stroke="${INK}" stroke-width="2"/>`;

/* stany skupienia */
const ST = {
  s: { n: 'lód', ks: 'własny', ob: 'własna', mv: 'drgają w miejscu' },
  l: { n: 'woda', ks: 'naczynia', ob: 'własna', mv: 'przesuwają się' },
  g: { n: 'para wodna', ks: 'naczynia', ob: 'całe naczynie', mv: 'pędzą chaotycznie' }
};
/* dyfuzja: czas wymieszania w minutach modelu, dwa razy krótszy co 20 °C */
const tmx = T => 40 * 2 ** ((20 - T) / 20);
/* rurki włoskowate: x, średnica w px, średnica w mm */
const TB = [[60, 5, 1], [120, 10, 2], [188, 20, 4]];
/* menzurka */
const OBJ = [
  { k: 'kamyk', n: 'kamyk z parkingu', m: 65, V: 25, c: '#9A9083', sh: 'o', e: 'Granit. Kamyk jak kamyk.' },
  { k: 'klocek', n: 'klocek bez podpisu', m: 54, V: 20, c: '#C5CDD3', sh: 'k', e: 'Aluminium. Klocek dostaje podpis.' },
  { k: 'śruba', n: 'śruba z kolana Mietka', m: 78, V: 10, c: '#8A939B', sh: 's', e: 'Stal. Śruba wraca do kolana.' },
  { k: 'odważnik', n: 'odważnik ołowiany', m: 113, V: 10, c: '#5D646C', sh: 'k', e: 'Ołów. Zgadza się z napisem.' },
  { k: 'kulka', n: 'szklana kulka', m: 25, V: 10, c: '#BDEBDD', sh: 'o', e: 'Szkło. Bez niespodzianek.' },
  { k: 'medal', n: '„złoty” medal Szefa', m: 89, V: 10, c: '#F2C230', sh: 'm', e: 'Miedź. Nikt nie powie tego Szefowi.' }];
const thing = (O, x, y, a) => O.sh === 'o' ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(a / 2)}" fill="${O.c}" stroke="${INK}" stroke-width="2"/>`
  : O.sh === 'm' ? `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(a / 2)}" fill="${O.c}" stroke="${INK}" stroke-width="2"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(a / 4)}" fill="none" stroke="#B88A12" stroke-width="2"/>`
  : O.sh === 's' ? `<rect x="${r1(x - a * .17)}" y="${r1(y - a * .2)}" width="${r1(a * .34)}" height="${r1(a * .7)}" fill="${O.c}" stroke="${INK}" stroke-width="2"/><rect x="${r1(x - a / 2)}" y="${r1(y - a / 2)}" width="${r1(a)}" height="${r1(a * .34)}" rx="2" fill="${O.c}" stroke="${INK}" stroke-width="2"/>`
  : `<rect x="${r1(x - a / 2)}" y="${r1(y - a / 2)}" width="${r1(a)}" height="${r1(a)}" rx="3" fill="${O.c}" stroke="${INK}" stroke-width="2"/>`;
/* kilogram czego: nazwa, gęstość w kg/m³, kolor */
const CUB = [['styropian', 30, '#FFFFFF'], ['drewno', 500, '#D9A45B'], ['lód', 920, '#CDEBFF'], ['aluminium', 2700, '#C5CDD3'], ['żelazo', 7800, '#6E767E'], ['złoto', 19300, '#F2C230']];
/* śnieg: nazwa, pole w cm², szerokość śladu w px */
const FOOT = { but: ['buty', 300, 26], rak: ['rakiety', 2400, 66], nar: ['narty', 3200, 150] };
/* cegła 25 × 12 × 6,5 cm: szerokość przodu, wysokość, głębokość (cm) */
const FACE = { plask: [25, 6.5, 12], bok: [25, 12, 6.5], sztorc: [12, 25, 6.5] };

F7.unit('materia', {
  topics: { A: 'Budowa materii i stany skupienia', B: 'Gęstość', C: 'Ciśnienie ciał stałych' },
  cover: {
    cap: 'Cząsteczki, gęstość i ciśnienie. Mietek leży na tysiącu gwoździ i twierdzi, że to fizyka, nie odwaga.',
    vb: '0 0 300 250',
    fig: () => ground(240, 0, 300) +
      `<path d="M30 0V18M186 0V18" stroke="${INK}" stroke-width="2.5"/><rect x="10" y="18" width="198" height="62" rx="8" fill="${INK}"/>` + tx(22, 40, 'TEST 004', 'lab') + tx(22, 70, '1000 gwoździ', 'labb') +
      `<path d="M262 0V76" stroke="${INK}" stroke-width="2.5"/><path d="M244 76h36l8 34h-52z" fill="#5D646C" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` + tx(262, 100, '100 kg', 'lab', 'middle') +
      `<rect x="20" y="196" width="260" height="12" rx="3" fill="#B98450" stroke="${INK}" stroke-width="2.5"/><path d="M42 208V240M258 208V240" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>` +
      Array.from({ length: 42 }, (_, i) => `<path d="M${27 + i * 6} 196V185" stroke="#6E767E" stroke-width="2.2" stroke-linecap="round"/>`).join('') +
      put(dummy({ fx: 'sweat' }), 72, 166, 1.5, 1, 90)
  },
  cards: [
    /* ===== A: budowa materii ===== */
    { type: 'law', id: 'wzory-a', topic: 'A', title: 'Budowa materii',
      forms: ['lód · woda · para', 'dyfuzja', 'spójność', 'przyleganie'],
      law: 'Wszystko składa się z cząsteczek w ciągłym ruchu. Między nimi są przerwy, a same cząsteczki się przyciągają.',
      cap: 'Dzień 247 w labie. Szef mówi, że składam się z cząsteczek. Jak wszystko. Nawet Szef.',
      fig: () => put(dummy({ pose: 'phone' }), 30, 106, .8) + `<path d="M45 49L62 56" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><circle cx="80" cy="38" r="24" fill="#fff" stroke="${INK}" stroke-width="4"/>` +
        [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => dot(67 + (i % 3) * 13, 25 + Math.floor(i / 3) * 13, 5)).join('') },

    { type: 'sim', id: 'stany', topic: 'A', title: 'Mietek kontra tłok',
      cap: 'Pod tłokiem lód, woda albo para. Mietek skacze na tłok i sprawdza, co da się ścisnąć. Na sobie, jak zawsze.',
      ctl: [{ k: 's', type: 'seg', label: 'Stan skupienia', opts: [['s', 'Lód'], ['l', 'Woda'], ['g', 'Para']], val: 's', reset: true }],
      go: 'Mietek, skacz!', T: () => 3,
      draw(v, t) {
        const L = 40, R = 180, B = 222, gas = v.s === 'g', land = .8, S = ST[v.s];
        const pb = 96 + (gas ? 63 * ease((t - land) / 1.5) : 0), H = B - pb, jy = t < land ? -16 * Math.sin(Math.PI * t / land) : 0;
        let o = ground(226, 10, 200);
        if (v.s === 's') {
          let g = '';
          for (let r = 0; r < 6; r++) g += `M${L + 20} ${r1(B - 11 - r * 21.6)}H${R - 20}`;
          for (let c = 0; c < 6; c++) g += `M${L + 20 + c * 20} ${B - 11}V${r1(B - 11 - 5 * 21.6)}`;
          o += `<path d="${g}" stroke="#A9D8F5" stroke-width="3"/>`;
          for (let i = 0; i < 36; i++) o += dot(L + 20 + (i % 6) * 20 + 1.6 * Math.sin(t * 15 + i * 1.7), B - 11 - Math.floor(i / 6) * 21.6 + 1.6 * Math.cos(t * 13 + i * 2.3), 8);
        } else if (v.s === 'l') {
          for (let i = 0; i < 40; i++) {
            const c = i % 7, r = Math.floor(i / 7);
            const x = L + 12 + c * 19.5 + (r % 2 ? 5 : -2) + (rn(i) - .5) * 6 + 5 * Math.sin(t * 3.1 + 6.3 * rn(i + 7));
            const y = B - 10 - r * 20 + (rn(i + 99) - .5) * 6 + 4 * Math.cos(t * 2.7 + 6.3 * rn(i + 13));
            o += dot(clamp(x, L + 8, R - 8), clamp(y, pb + 8, B - 8), 8);
          }
        } else {
          for (let i = 0; i < 9; i++) {
            const sx = (rn(i + 5) < .5 ? -1 : 1) * (.5 + rn(i + 6) * .7), sy = (rn(i + 8) < .5 ? -1 : 1) * (.6 + rn(i + 9) * .8);
            o += dot(L + 8 + tri(2 * rn(i + 3) + sx * t) * (R - L - 16), pb + 8 + tri(2 * rn(i + 4) + sy * t) * (H - 16), 8);
          }
        }
        o += `<path d="M${L - 2} 30V${B + 2}H${R + 2}V30" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
        o += `<rect x="${L + 1}" y="${r1(pb - 10)}" width="${R - L - 2}" height="10" rx="2" fill="#9AA3AB" stroke="${INK}" stroke-width="2.5"/>`;
        o += put(dummy({ pose: t > 0 && t < land ? 'cheer' : 'stand', fx: !gas && t >= land ? 'dizzy' : '' }), 110, pb - 10 + jy, .55);
        if (gas && t > land) o += arrow(194, 86, 194, pb - 10, RED, 3);
        o += tx(206, 44, S.n, 'big');
        [['kształt', S.ks], ['objętość', S.ob], ['cząsteczki', S.mv]].forEach(([a, b], j) => { o += tx(206, 84 + j * 50, a, 's') + tx(206, 103 + j * 50, b, 's b'); });
        return o;
      },
      read(v, t, done) {
        if (!done) return `<span>Cząsteczki ${ST[v.s].mv}</span><span>Odstępy ${v.s === 'g' ? 'duże' : 'małe'}</span>`;
        return v.s === 'g' ? `<span class="y">Para ściśnięta o połowę. Miejsca między cząsteczkami było dużo.</span>`
          : `<span class="y">Tłok ani drgnie. Cząsteczki prawie się stykają.</span><span>Mietek: kolano do serwisu</span>`;
      } },

    { type: 'task', id: 'M1', topic: 'A', kind: 'mc', ans: 0, title: 'Własny kształt',
      opts: ['Ciało stałe', 'Ciecz', 'Gaz', 'Ciecz i gaz'],
      why: [null, 'Ciecz ma własną objętość, ale bierze kształt naczynia.', 'Gaz nie ma ani jednego, ani drugiego. Zajmuje całe naczynie.', 'Obie biorą kształt naczynia. Własny ma tylko ciało stałe.'],
      q: 'Zośka przekłada lód, wodę i parę wodną do pojemników o innych kształtach. Mietek notuje, co się zmieniło. Który stan skupienia ma i własny kształt, i własną objętość?',
      nudge: 'Co dzieje się z kształtem i objętością każdej substancji, kiedy zmienia się pojemnik?',
      hint: 'Przełącz stany w symulacji „Mietek kontra tłok” i spójrz na tabelkę obok.',
      sol: '<b>Ciało stałe</b>. Jego cząsteczki siedzą na stałych miejscach i tylko drgają, więc kostka lodu zostaje kostką. Ciecz ma własną objętość, ale kształt naczynia. Gaz zajmuje całe naczynie.',
      fig: () => ground(118, 0, 240) + `<rect x="24" y="82" width="32" height="32" rx="3" fill="${ICE}" stroke="${INK}" stroke-width="2.5"/><path d="M29 88h10" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` + jar(12, 54, 56, 64) +
        jar(92, 54, 56, 64, 30) + `<rect x="172" y="54" width="56" height="64" rx="4" fill="#F6FBFF" stroke="${INK}" stroke-width="3"/><rect x="168" y="46" width="64" height="9" rx="2" fill="${INK}"/>` +
        [[184, 70], [214, 66], [196, 90], [220, 102], [182, 106]].map(([x, y]) => dot(x, y, 4.5)).join('') +
        tx(40, 138, 'lód', 'b', 'middle') + tx(120, 138, 'woda', 'b', 'middle') + tx(200, 138, 'para', 'b', 'middle') + tx(120, 28, 'własny kształt i objętość?', 'b', 'middle') },

    { type: 'task', id: 'M2', topic: 'A', kind: 'mc', ans: 2, title: 'Strzykawka',
      opts: ['Cząsteczki powietrza są mniejsze', 'Powietrze nie ma masy', 'W gazie cząsteczki są daleko od siebie', 'Woda jest cięższa od powietrza'],
      why: ['Rozmiar cząsteczek nie gra tu roli. Liczą się przerwy między nimi.', 'Ma. Litr powietrza waży około 1,3 g.', null, 'Ciężar nie ma tu nic do rzeczy. Liczą się odstępy między cząsteczkami.'],
      q: 'Zośka zatyka palcem strzykawkę z powietrzem i wciska tłok bez trudu. Mietek próbuje tego samego ze strzykawką pełną wody. Od rana. Dlaczego powietrze da się ścisnąć, a wody prawie wcale?',
      nudge: 'Dokąd przesuwają się cząsteczki powietrza, kiedy tłok idzie w dół?',
      hint: 'Porównaj odstępy między cząsteczkami gazu i cieczy w symulacji z tłokiem.',
      sol: 'W gazie <b>cząsteczki są daleko od siebie</b>, więc można je zbliżyć. W cieczy prawie się stykają i nie ma ich gdzie wcisnąć. Mietek może już odpuścić.',
      fig: () => {
        const syr = (y, px, fill) => `<rect x="20" y="${y - 13}" width="120" height="26" rx="4" fill="#F6FBFF" stroke="${INK}" stroke-width="2.5"/>` + (fill ? `<rect x="21" y="${y - 11.5}" width="${px - 21}" height="23" fill="${WAT}"/>` : '') +
          `<rect x="8" y="${y - 5}" width="12" height="10" fill="${INK}"/><rect x="${px}" y="${y - 11}" width="6" height="22" fill="#666" stroke="${INK}" stroke-width="1.5"/><path d="M${px + 6} ${y}H${px + 36}" stroke="${INK}" stroke-width="4"/><rect x="${px + 36}" y="${y - 12}" width="5" height="24" fill="${INK}"/>`;
        return syr(42, 92, 0) + [[32, 36], [48, 50], [62, 34], [76, 46], [86, 38]].map(([x, y]) => dot(x, y, 4)).join('') + arrow(186, 42, 142, 42, RED, 3.5) + tx(190, 47, 'łatwo', 'b') +
          syr(100, 132, 1) + Array.from({ length: 10 }, (_, i) => dot(28 + (i % 5) * 24 + (i > 4 ? 10 : 0), i > 4 ? 107 : 93, 5.5)).join('') + ground(138, 150, 240) +
          put(dummy({ pose: 'push', fx: 'sweat' }), 205, 138, .6, 1) + tx(20, 24, 'powietrze', 's b') + tx(20, 82, 'woda', 's b');
      } },

    { type: 'sim', id: 'dyfuzja', topic: 'A', title: 'Atrament w akwarium',
      cap: 'Jedna kropla atramentu i zero mieszania. Kamera przyspiesza czas. Porównaj zimną wodę z gorącą.',
      ctl: [{ k: 'T', label: 'Temperatura wody', min: 5, max: 85, step: 5, val: 20, u: '°C' }],
      go: 'Kropla!', T: v => tmx(v.T) * 1.1, speed: (v, T) => T / (1.6 + 4.4 * tmx(v.T) / tmx(5)),
      draw(v, t, live, done) {
        const tm = tmx(v.T), s = Math.sqrt(clamp(t / tm, 0, 1)), k = (v.T - 5) / 80, L = 18, R = 214, Tp = 50, B = 206, ph = t / tm * 50, on = live || done;
        let o = ground(212, 0, 340) + `<rect x="${L}" y="${Tp}" width="${R - L}" height="${B - Tp}" fill="${mixC('#DDF1FF', '#FFE0CC', k)}"/>`;
        for (let i = 0; i < 46; i++) o += `<circle cx="${r1(L + 8 + rn(i) * (R - L - 16) + (1.5 + 3 * k) * Math.sin(ph * (1 + k) + i))}" cy="${r1(Tp + 8 + rn(i + 50) * (B - Tp - 16) + (1.5 + 3 * k) * Math.cos(ph * (1.2 + k) + 2 * i))}" r="3.5" fill="#62B0E8" opacity=".55"/>`;
        if (on) {
          const cx = 64 + 54 * s, cy = 68 + 60 * s;
          o += `<rect x="${L}" y="${Tp}" width="${R - L}" height="${B - Tp}" fill="${INKP}" opacity="${(.15 * s).toFixed(3)}"/>`;
          for (let i = 0; i < 30; i++) {
            const a = 6.283 * rn(i + 200), d = Math.sqrt(rn(i + 300)) * s * 340 + 3 * Math.sin(ph + i);
            o += dot(fold(cx + Math.cos(a) * d, L + 6, R - 6), fold(cy + Math.sin(a) * d, Tp + 6, B - 6), 5, INKP);
          }
        }
        o += `<path d="M${L} ${Tp}H${R}" stroke="#4A9BD6" stroke-width="2"/><path d="M${L - 2} 36V${B + 2}H${R + 2}V36" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
        o += `<path d="M60 4h8v30l-4 8l-4-8z" fill="#EAF6FF" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><ellipse cx="64" cy="6" rx="8" ry="6" fill="${RED}" stroke="${INK}" stroke-width="2"/>` + (on ? '' : dot(64, 47, 4.5, INKP));
        const yF = 172 - v.T / 90 * 136;
        o += `<rect x="191" y="26" width="10" height="156" rx="5" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="194" y="${r1(yF)}" width="4" height="${r1(186 - yF)}" fill="${RED}"/><circle cx="196" cy="188" r="8" fill="${RED}" stroke="${INK}" stroke-width="2"/>` + tx(196, 18, `${v.T} °C`, 's b', 'middle');
        return o + put(dummy({ pose: 'phone' }), 290, 212, .8, 1) + `<rect x="269" y="142" width="9" height="16" rx="2" fill="${INK}"/><circle cx="273.5" cy="147" r="1.6" fill="${RED}"/>`;
      },
      read(v, t, done, live) {
        const tm = tmx(v.T);
        if (done) return `<span class="y">Wymieszane po ${fmt(tm, 0)} min. Nikt nie mieszał.</span><span>Woda ${v.T} °C</span>`;
        if (!live) return `<span>Woda ${v.T} °C</span><span>Czysta. Na razie.</span>`;
        return `<span>t = ${fmt(t, 0)} min</span><span>wymieszane w ${fmt(100 * Math.sqrt(clamp(t / tm, 0, 1)), 0)}%</span>`;
      } },

    { type: 'task', id: 'M3', topic: 'A', kind: 'mc', ans: 1, title: 'Woda kolońska Szefa',
      opts: ['Przez parowanie i skraplanie', 'Cząsteczki same wędrują wśród powietrza', 'Cząsteczki zapachu są cięższe od powietrza', 'Szef psika za dużo'],
      why: ['Parowanie zachodzi, ale skraplanie zapachu nie przenosi. Robią to wędrujące cząsteczki.', null, 'Wtedy zapach zostałby na podłodze gabinetu. A czuć go wszędzie.', 'Możliwe. Ale ilość nie tłumaczy, jak zapach przeszedł przez cały lab.'],
      q: 'Szef psika się wodą kolońską w swoim gabinecie. Po kilku minutach czuć ją w całym labie, choć nikt nie włączył wentylatora. Jak zapach tu dotarł?',
      nudge: 'Co robią cząsteczki wody kolońskiej, kiedy nie ma wiatru ani wentylatora?',
      hint: 'Cząsteczki ciągle się poruszają. Jak się nazywa samorzutne mieszanie się substancji?',
      sol: 'To <b>dyfuzja</b>. Cząsteczki wody kolońskiej ciągle się ruszają, zderzają z cząsteczkami powietrza i powoli rozchodzą po całym labie. Szefa nie widać, ale czuć.',
      fig: () => ground(128, 0, 240) + `<rect x="14" y="22" width="52" height="106" fill="#C98B4E" stroke="${INK}" stroke-width="2.5"/><rect x="20" y="34" width="40" height="18" rx="2" fill="#fff" stroke="${INK}" stroke-width="1.5"/>` + tx(40, 48, 'SZEF', 's b', 'middle') + `<circle cx="57" cy="80" r="3.5" fill="${INK}"/>` +
        [[80, 66], [94, 82], [106, 56], [118, 94], [130, 70], [146, 50], [152, 100], [164, 80], [176, 58], [98, 106], [126, 42], [140, 116]].map(([x, y]) => dot(x, y, 4.5, '#E85DA8')).join('') + put(dummy({ fx: '!' }), 206, 128, .62) },

    { type: 'task', id: 'M4', topic: 'A', kind: 'mc', ans: 0, title: 'Dwie herbaty',
      opts: ['W gorącym: cząsteczki ruszają się szybciej', 'W zimnym, bo woda jest gęstsza', 'W obu tak samo', 'W zimnym, bo jest tam więcej miejsca'],
      why: [null, 'Gęstość wody prawie się nie zmienia. Liczy się tempo ruchu cząsteczek.', 'Temperatura zmienia tempo dyfuzji. Sprawdź w symulacji z atramentem.', 'Przerwy są podobne. Różni się prędkość cząsteczek.'],
      q: 'Zośka wrzuca torebkę herbaty do kubka zimnej wody i do kubka gorącej. Nikt nie miesza, bo Mietek zgubił łyżeczkę. W którym kubku szybciej zabarwi się cała woda?',
      nudge: 'Co temperatura zmienia w ruchu cząsteczek wody?',
      hint: 'Porównaj w symulacji „Atrament w akwarium” czas dla zimnej i gorącej wody.',
      sol: 'W <b>gorącym</b>. W wyższej temperaturze cząsteczki ruszają się szybciej, więc dyfuzja idzie szybciej. Łyżeczki dalej nie ma.',
      fig: () => {
        const mug = (x, col) => `<path d="M${x} 62H${x + 64}V110Q${x + 64} 122 ${x + 52} 122H${x + 12}Q${x} 122 ${x} 110Z" fill="${col}" stroke="${INK}" stroke-width="2.5"/><path d="M${x + 64} 74h8q10 0 10 12t-10 12h-8" fill="none" stroke="${INK}" stroke-width="2.5"/>` +
          `<ellipse cx="${x + 30}" cy="102" rx="15" ry="11" fill="#B07040" opacity=".45"/><rect x="${x + 22}" y="92" width="16" height="18" rx="2" fill="#8A4B2A" stroke="${INK}" stroke-width="1.5"/><path d="M${x + 30} 92L${x + 46} 58" stroke="${INK}" stroke-width="1.2" fill="none"/><rect x="${x + 42}" y="46" width="12" height="11" fill="#fff" stroke="${INK}" stroke-width="1.5"/>`;
        return mug(26, '#DDF1FF') + mug(136, '#FFE0CC') + `<path d="M150 40q-6-8 0-16t0-16M166 40q-6-8 0-16t0-16M182 40q-6-8 0-16t0-16" fill="none" stroke="#999" stroke-width="2.5" stroke-linecap="round"/>` +
          tx(58, 142, '10 °C', 'b', 'middle') + tx(168, 142, '80 °C', 'b', 'middle') + tx(120, 50, '?', 'big', 'middle');
      } },

    { type: 'task', id: 'M5', topic: 'A', kind: 'mc', ans: 2, title: 'Brakujące 4 cm³',
      opts: ['Część cieczy wyparowała', 'Cząsteczki się zmniejszyły', 'Cząsteczki weszły w przerwy między innymi', 'Błąd pomiaru, wychodzi 100 cm³'],
      why: ['Tyle nie paruje w sekundę. A objętość spada od razu po zmieszaniu.', 'Cząsteczki nie zmieniają rozmiaru. Zmienia się to, jak są ułożone.', null, 'To nie błąd. Za każdym razem wychodzi mniej niż 100 cm³.'],
      q: 'Zośka wlewa do menzurki 50 cm³ wody i 50 cm³ spirytusu. Wychodzi około 96 cm³. Mietek szuka brakujących 4 cm³ pod stołem. Jak to wyjaśnić?',
      nudge: 'Czy między cząsteczkami cieczy jest jakieś wolne miejsce?',
      hint: 'Pomyśl, co się stanie, gdy wsypie się groch do wiadra ziemniaków.',
      sol: 'Między cząsteczkami są <b>przerwy</b>. Cząsteczki jednej cieczy wchodzą w przerwy między cząsteczkami drugiej, więc razem zajmują mniej miejsca. Jak groch wsypany między ziemniaki. Pod stołem nic nie ma.',
      fig: () => jar(18, 28, 40, 80, 40, WAT) + tx(79, 82, '+', 'big', 'middle') + jar(100, 28, 40, 80, 40, '#E6DAFF') + tx(161, 82, '=', 'big', 'middle') + jar(182, 28, 40, 80, 76.8, '#B9DDF5') +
        `<path d="M182 28H222" stroke="${RED}" stroke-width="2" stroke-dasharray="4 3"/>` + tx(202, 20, '100?', 's b red', 'middle') +
        tx(38, 126, 'woda', 's', 'middle') + tx(120, 126, 'spirytus', 's', 'middle') + tx(202, 126, 'razem', 's', 'middle') +
        tx(38, 144, '50 cm³', 's b', 'middle') + tx(120, 144, '50 cm³', 's b', 'middle') + tx(202, 144, '96 cm³', 's b', 'middle') },

    { type: 'sim', id: 'wloski', topic: 'A', title: 'Rurki i menisk',
      cap: 'Trzy szklane rurki: 1, 2 i 4 mm. Woda wspina się po szkle, rtęć od niego ucieka. Mietkowi rtęci nie dajemy.',
      ctl: [{ k: 'c', type: 'seg', label: 'Ciecz', opts: [['w', 'Woda'], ['hg', 'Rtęć']], val: 'w', reset: true }],
      go: 'Wstaw rurki', T: () => 2.4,
      draw(v, t, live, done) {
        const w = v.c === 'w', col = w ? WAT : HG, S = 170, B = 222, L = 14, R = 232;
        const dip = ease(t / .8), rise = ease((t - .8) / 1.6), bot = 148 + 58 * dip, top = bot - 140;
        let o = ground(226, 0, 340) + `<path d="M${L} ${w ? S - 7 : S + 6}Q${L + 2} ${S} ${L + 16} ${S}H${R - 16}Q${R - 2} ${S} ${R} ${w ? S - 7 : S + 6}V${B}H${L}Z" fill="${col}"/>`;
        TB.forEach(([x, d, mm]) => {
          const lv = S - (w ? 90 : -33) / mm * rise, a = x - d / 2, b = x + d / 2, m = Math.min(3.5, d * .3) * (w ? 1 : -1);
          o += `<rect x="${a}" y="${r1(top)}" width="${d}" height="${r1(bot - top)}" fill="#FAFDFF"/>`;
          if (bot > S) o += `<path d="M${a} ${r1(lv - m)}Q${x} ${r1(lv + m)} ${b} ${r1(lv - m)}V${r1(bot)}H${a}Z" fill="${col}"/>`;
          o += `<path d="M${a - 1.5} ${r1(top)}V${r1(bot)}M${b + 1.5} ${r1(top)}V${r1(bot)}" stroke="${INK}" stroke-width="2.5"/>` + tx(x, 244, `${mm} mm`, 's b', 'middle');
          if (done) o += tx(x, top - 8, `${w ? '+' : '−'}${fmt((w ? 30 : 11) / mm, 1)} mm`, 's b', 'middle');
        });
        o += `<path d="M${L - 2} 128V${B + 2}H${R + 2}V128" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
        const cx = 290, cy = 66, P = w ? [[-14, -2], [-2, 14], [14, 22], [28, 26], [-16, 22], [4, 32], [22, 8]] : [[-12, 22], [4, 12], [18, 4], [30, 2], [-14, 34], [10, 28], [26, 22]];
        o += `<path d="M251 77L${R + 2} ${w ? S - 6 : S + 5}" stroke="${INK}" stroke-width="2" stroke-dasharray="4 4"/>`;
        o += `<clipPath id="ma-lupa"><circle cx="${cx}" cy="${cy}" r="40"/></clipPath><g clip-path="url(#ma-lupa)"><rect x="${cx - 40}" y="${cy - 40}" width="80" height="80" fill="#FAFDFF"/>` +
          `<path d="${w ? `M${cx - 26} ${cy - 24}Q${cx - 18} ${cy + 8} ${cx + 40} ${cy + 10}` : `M${cx - 26} ${cy + 26}Q${cx - 16} ${cy - 4} ${cx + 40} ${cy - 6}`}V${cy + 40}H${cx - 26}Z" fill="${col}"/>` +
          P.map(([a, b]) => dot(cx + a, cy + b, 4.5, w ? '#4FA6DE' : '#8E979F')).join('') + `<rect x="${cx - 42}" y="${cy - 42}" width="16" height="84" fill="#CFE8F5" stroke="${INK}" stroke-width="2"/></g>` +
          `<circle cx="${cx}" cy="${cy}" r="40" fill="none" stroke="${INK}" stroke-width="4"/>` + tx(cx, 126, w ? 'przyleganie' : 'spójność', 's b', 'middle') + tx(cx, 142, 'wygrywa', 's', 'middle');
        return o + put(dummy({ who: ZOSKA }), 302, 226, .6);
      },
      read(v, t, done) {
        const w = v.c === 'w';
        if (!done) return `<span>${w ? 'Woda' : 'Rtęć'} i trzy szklane rurki</span>`;
        return w ? `<span class="y">Im cieńsza rurka, tym wyżej. To włoskowatość.</span><span>menisk wklęsły</span>`
          : `<span class="y">Rtęć w rurkach opada. Woli siebie niż szkło.</span><span>menisk wypukły</span>`;
      } },

    { type: 'task', id: 'M6', topic: 'A', kind: 'mc', ans: 3, title: 'Nartnik',
      opts: ['Nartnik jest lżejszy od powietrza', 'Woda w stawie jest bardzo gęsta', 'Wypór wody wypycha go w górę', 'Napięcie powierzchniowe wody'],
      why: ['Wtedy by odleciał. Nartnik ma masę jak każdy owad.', 'Woda w stawie ma zwykłą gęstość, 1000 kg/m³. Mietek to potwierdza.', 'Nartnik się nie zanurza, więc wypór prawie nie działa. Trzyma go sama powierzchnia.', null],
      q: 'Nartnik spaceruje po stawie i nie tonie. Mietek próbował tego samego i jest w serwisie. Dzięki czemu nartnikowi się udaje?',
      nudge: 'Co trzyma razem cząsteczki na samej powierzchni wody?',
      hint: 'Cząsteczki na powierzchni wody przyciągają tylko sąsiedzi z boku i od dołu.',
      sol: 'Dzięki <b>napięciu powierzchniowemu</b>. Cząsteczki wody na powierzchni mocno się przyciągają i tworzą coś jak sprężystą błonkę. Pod nóżkami nartnika ugina się, ale nie pęka. Pod Mietkiem pękła.',
      fig: () => put(dummy({ pose: 'cheer', fx: '!' }), 186, 124, .7) + `<rect x="0" y="92" width="240" height="58" fill="${WAT}"/><path d="M0 92H240" stroke="#3F8FC4" stroke-width="2.5"/>` +
        `<path d="M156 96q6 4 12 0M204 96q6 4 12 0M146 102q8 5 16 0M210 102q8 5 16 0" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>` +
        `<path d="M70 84L40 92M74 84L58 92M82 84L96 92M86 84L114 92M88 82L98 76M92 82l12-4" fill="none" stroke="#3B2A1A" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="78" cy="83" rx="16" ry="4" fill="#3B2A1A"/>` +
        [40, 58, 96, 114].map(x => `<path d="M${x - 6} 92q6 5 12 0" fill="none" stroke="#fff" stroke-width="2"/>`).join('') + tx(78, 66, 'nartnik', 's b', 'middle') },

    { type: 'task', id: 'M7', topic: 'A', kind: 'mc', ans: 0, title: 'Trzy rurki',
      opts: ['W najcieńszej', 'W najgrubszej', 'We wszystkich tak samo', 'W żadnej'],
      why: [null, 'Mietek przegrał. W grubej woda podniesie się najniżej.', 'Wysokość zależy od średnicy. Sprawdź w symulacji z rurkami.', 'Woda przylega do szkła i wspina się po ściankach. Podniesie się w każdej.'],
      q: 'Zośka wstawia do wody trzy szklane rurki: grubą, średnią i cienką jak igła. Mietek obstawia grubą, bo „więcej miejsca”. W której woda podniesie się najwyżej?',
      nudge: 'Co sprawia, że woda w ogóle wspina się w rurce do góry?',
      hint: 'Zobacz symulację „Rurki i menisk”. Co się dzieje w najcieńszej rurce?',
      sol: 'W <b>najcieńszej</b>. Woda przylega do szkła i wspina się po ściankach, a w cienkiej rurce ma do podniesienia mało wody. To <b>włoskowatość</b>: tak woda wędruje w łodygach i w ręczniku papierowym.',
      fig: () => `<rect x="20" y="96" width="200" height="34" fill="${WAT}"/>` + [[62, 18], [120, 9], [178, 4]].map(([x, d]) => `<rect x="${x - d / 2}" y="26" width="${d}" height="70" fill="#FAFDFF"/><path d="M${x - d / 2 - 1.5} 26V122M${x + d / 2 + 1.5} 26V122" stroke="${INK}" stroke-width="2.5"/>`).join('') +
        jar(20, 80, 200, 50) + tx(62, 18, 'typ Mietka', 's b', 'middle') + tx(120, 18, '?', 'b', 'middle') + tx(178, 18, '?', 'b', 'middle') +
        tx(62, 146, 'gruba', 's b', 'middle') + tx(120, 146, 'średnia', 's b', 'middle') + tx(178, 146, 'cienka', 's b', 'middle') },

    { type: 'swipe', id: 'sw-a', topic: 'A', items: [
      { id: 'A1', t: 'Cząsteczki w ciele stałym w ogóle się nie ruszają.', v: false, why: 'Drgają wokół swoich miejsc. Nie mogą się tylko przemieszczać.' },
      { id: 'A2', t: 'Między cząsteczkami wody są przerwy.', v: true, why: 'Dlatego 50 cm³ wody i 50 cm³ spirytusu daje mniej niż 100 cm³.' },
      { id: 'A3', t: 'Gaz zajmuje całe naczynie, w którym go zamkniemy.', v: true, why: 'Jego cząsteczki prawie się nie przyciągają i rozlatują się po całym naczyniu.' },
      { id: 'A4', t: 'Przyleganie to przyciąganie cząsteczek tej samej substancji.', v: false, why: 'To spójność. Przyleganie działa między różnymi substancjami, na przykład wodą i szkłem.' },
      { id: 'A5', t: 'W gorącej wodzie dyfuzja jest szybsza niż w zimnej.', v: true, why: 'Wyższa temperatura, szybsze cząsteczki.' }] },

    /* ===== B: gęstość ===== */
    { type: 'law', id: 'wzory-b', topic: 'B', title: 'Gęstość',
      forms: ['ρ = m / V', 'm = ρ · V', '1 g/cm³ = 1000 kg/m³', '1 l = 1 dm³ = 1000 cm³'],
      law: 'Gęstość mówi, jaka masa mieści się w jednostce objętości. Mała i duża śruba ze stali mają tę samą gęstość.',
      cap: 'Kilogram styropianu i kilogram żelaza mają tę samą masę. Na głowę i tak wolę styropian.',
      fig: () => put(dummy({ pose: 'cheer' }), 46, 106, .72) + `<rect x="16" y="6" width="60" height="26" rx="2" fill="#fff" stroke="${INK}" stroke-width="2.5"/>` + tx(46, 24, '1 kg', 's b', 'middle') +
        `<rect x="92" y="92" width="14" height="14" fill="#6E767E" stroke="${INK}" stroke-width="2"/>` + tx(99, 86, '1 kg', 's b', 'middle') },

    { type: 'sim', id: 'menzurka', topic: 'B', title: 'Waga i menzurka',
      cap: 'Najpierw waga, potem menzurka. O ile podniesie się woda, tyle wynosi objętość. Mietek oddał na badania śrubę z kolana.',
      ctl: [{ k: 'o', label: 'Co wrzucamy', min: 0, max: 5, step: 1, val: 2, f: i => OBJ[i].k }],
      go: 'Wrzuć!', T: () => 2.4,
      draw(v, t, live, done) {
        const O = OBJ[v.o], a = 6 * Math.cbrt(O.V) + 7, X = 166, W = 56, YB = 220, Y = q => YB - q / 200 * 160, lv0 = Y(100);
        let x, y;
        if (t < 1.1) { const e = ease(t / 1.1); x = lerp(70, X + W / 2, e); y = lerp(202 - a / 2, 20, e) - 40 * Math.sin(Math.PI * e); }
        else { const q = clamp((t - 1.1) / .6, 0, 1); x = X + W / 2; y = 20 + (YB - 2 - a / 2 - 20) * q * q; }
        const vol = 100 + O.V * clamp((y + a / 2 - lv0) / a, 0, 1);
        let o = ground(230, 0, 340) + scales(20, 230, 100, t < .05 ? `${O.m} g` : '0 g') + tube(X, YB, W, 160, 200, vol);
        [50, 100, 150, 200].forEach(q => { o += tx(X + W + 6, Y(q) + 4, q, 's'); });
        o += tx(X + W + 6, 42, 'cm³', 's b') + thing(O, x, y, a);
        if (v.o === 2) o += crate(280, 210, 28, 20);
        return o + put(dummy({ pose: v.o === 2 ? 'sit' : done ? 'cheer' : 'stand', fx: v.o === 2 ? 'sweat' : done && v.o === 5 ? '!' : '' }), 294, 230, .75) + tx(8, 247, O.n, 's b');
      },
      read(v, t, done) {
        const O = OBJ[v.o], r = O.m / O.V;
        if (!done) return `<span>m = ${O.m} g</span><span>V = ?</span>`;
        return `<span>V = ${100 + O.V} − 100 = ${O.V} cm³</span><span class="y">ρ = ${fmt(r, 1)} g/cm³. ${O.e}</span><span>= ${fmt(r * 1000, 0)} kg/m³</span>`;
      } },

    { type: 'task', id: 'G1', topic: 'B', kind: 'num', ans: 2700, unit: 'kg/m³', title: 'Klocek bez podpisu',
      q: 'Na stole w labie leży srebrny klocek bez podpisu. Waga pokazuje 540 g, a jego objętość to 200 cm³. Jaka jest gęstość klocka w kg/m³?',
      nudge: 'Jak z masy i objętości dostać gęstość i w jakich jednostkach wyjdzie?',
      hint: 'ρ = m / V da wynik w g/cm³. Potem pomnóż przez 1000, bo 1 g/cm³ = 1000 kg/m³.',
      sol: 'ρ = m / V = 540 g : 200 cm³ = 2,7 g/cm³ = <b>2700 kg/m³</b>. Tyle ma aluminium. Klocek dostaje podpis.',
      miss: [[2.7, 'To wynik w g/cm³. Zamień na kg/m³: pomnóż przez 1000.'], [370, 'Odwrotnie: masa przez objętość, a nie objętość przez masę.'], [.37, 'Odwrotnie: masa przez objętość. Potem jeszcze zamiana na kg/m³.'], [108000, 'Masę trzeba podzielić przez objętość, a nie pomnożyć.']],
      fig: () => ground(128, 0, 240) + scales(14, 128, 110, '540 g') + `<rect x="40" y="62" width="58" height="36" rx="3" fill="#C5CDD3" stroke="${INK}" stroke-width="2.5"/><path d="M46 68h16" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` + tx(69, 87, '?', 'b', 'middle') +
        tx(140, 46, 'V = 200 cm³', 'b') + tx(140, 88, 'ρ = ?', 'big') + tx(140, 110, 'w kg/m³', 's') },

    { type: 'task', id: 'G2', topic: 'B', kind: 'num', ans: 7.8, unit: 'g/cm³', title: 'Śruba z kolana',
      q: 'Zośka wrzuca śrubę z kolana Mietka (78 g) do menzurki z 60 cm³ wody. Poziom wody rośnie do 70 cm³. Jaka jest gęstość śruby w g/cm³?',
      nudge: 'Skąd wziąć objętość śruby, skoro nikt jej nie mierzył linijką?',
      hint: 'Objętość śruby to różnica poziomów wody: 70 − 60. Potem ρ = m / V.',
      sol: 'V = 70 cm³ − 60 cm³ = 10 cm³. ρ = m / V = 78 g : 10 cm³ = <b>7,8 g/cm³</b>. Stal. Śruba wraca do kolana.',
      miss: [[78 / 70, 'Podziel masę przez objętość samej śruby, czyli przez różnicę poziomów wody.'], [1.3, 'Objętość śruby to różnica poziomów: 70 − 60 = 10 cm³.'], [7800, 'To wynik w kg/m³. Pytanie jest o g/cm³.']],
      fig: () => tube(118, 128, 44, 100, 80, 70) + `<path d="M118 ${128 - 75}H162" stroke="${INK}" stroke-width="2" stroke-dasharray="4 3"/>` +
        `<rect x="137" y="110" width="6" height="15" fill="#8A939B" stroke="${INK}" stroke-width="1.5"/><rect x="132" y="104" width="16" height="7" rx="1" fill="#8A939B" stroke="${INK}" stroke-width="1.5"/>` +
        tx(170, 46, 'po: 70 cm³', 's b') + tx(112, 58, 'przed: 60 cm³', 's', 'end') + tx(14, 30, 'm = 78 g', 'b') + ground(136, 0, 100) + crate(18, 118, 28, 18) + put(dummy({ pose: 'sit', fx: 'sweat' }), 34, 136, .6) },

    { type: 'task', id: 'G3', topic: 'B', kind: 'num', ans: 800, unit: 'kg/m³', title: 'Lampa naftowa',
      q: 'Na awaryjnej lampie w labie jest napis: nafta, 0,8 g/cm³. Szef woli kilogramy i metry. Ile to kg/m³?',
      nudge: 'Ile gramów ma kilogram i ile centymetrów sześciennych mieści metr sześcienny?',
      hint: '1 g/cm³ = 1000 kg/m³, bo w 1 m³ mieści się milion cm³, a 1000 g to 1 kg.',
      sol: '0,8 g/cm³ = 0,8 · 1000 kg/m³ = <b>800 kg/m³</b>. Szef zadowolony. Na razie.',
      miss: [[.0008, 'W drugą stronę: z g/cm³ na kg/m³ mnożymy przez 1000.'], [80, 'Mnożymy przez 1000, a nie przez 100.'], [8000, 'Mnożymy przez 1000, a nie przez 10 000.']],
      fig: () => ground(128, 0, 240) + `<rect x="28" y="96" width="68" height="32" rx="8" fill="#E3B567" stroke="${INK}" stroke-width="2.5"/>` + tx(62, 117, 'nafta', 's b', 'middle') +
        `<rect x="52" y="84" width="20" height="12" fill="#8A939B" stroke="${INK}" stroke-width="2"/><path d="M50 84Q38 64 54 50V24H70V50Q86 64 74 84Z" fill="#EAF6FF" stroke="${INK}" stroke-width="2.5"/><path d="M62 54q-7 10 0 16q7-6 0-16z" fill="#FFB020" stroke="${INK}" stroke-width="1.5"/>` +
        tx(118, 58, '0,8 g/cm³', 'big') + tx(118, 98, '= ? kg/m³', 'big') },

    { type: 'sim', id: 'kilogram', topic: 'B', title: 'Kilogram czego?',
      cap: 'Każda kostka ma tę samą masę. Różni je tylko gęstość. Mietek siedzi na styropianie, bo na złocie by się nie zmieścił.',
      ctl: [{ k: 'm', label: 'Masa kostki', min: .5, max: 2.5, step: .5, val: 1, u: 'kg' }],
      go: 'Zrzuć!', T: () => 1.8,
      draw(v, t, live, done) {
        const tt = live || done ? t : 9, k = 2.3, G = 192, a = CUB.map(c => Math.cbrt(v.m / c[1]) * 100 * k), rows = [-99, -99, -99];
        let x = (340 - a.reduce((s, q) => s + q * 1.22, 0) - 50) / 2, o = ground(G, 0, 340) + tx(170, 24, `Każda kostka: ${fmt(v.m, 1)} kg`, 'b', 'middle');
        CUB.forEach(([n, , c], i) => {
          const s = a[i], f = clamp((tt - i * .18) / .5, 0, 1), dy = -(1 - f * f) * 260, cx = x + s / 2, lw = n.length * 7.6, lx = clamp(cx, lw / 2 + 4, 336 - lw / 2);
          if (f > 0) {
            o += cube(x, G - s + dy, s, c);
            if (!i) o += put(dummy({ pose: 'sit', fx: live ? '!' : '' }), cx, G - s + dy + 13.5, .5);
          }
          let j = rows.findIndex(q => q + 8 < lx - lw / 2); if (j < 0) j = 2;
          rows[j] = lx + lw / 2;
          o += tx(lx, G + 17 + j * 16, n, 's b', 'middle');
          x += s * 1.22 + 10;
        });
        return o;
      },
      read(v) {
        const a = r => fmt(Math.cbrt(v.m / r) * 100, 1);
        return `<span>styropian: bok ${a(30)} cm</span><span>złoto: bok ${a(19300)} cm</span><span class="y">Masa ta sama. Styropian zajmuje 643 razy więcej miejsca niż złoto.</span>`;
      } },

    { type: 'task', id: 'G4', topic: 'B', kind: 'mc', ans: 1, title: 'Kilogram pierza',
      opts: ['Kilogram żelaza', 'Kilogram pierza', 'Obie tak samo', 'Nie da się tego stwierdzić'],
      why: ['Żelazo ma dużą gęstość. Kilogram żelaza to kostka o boku 5 cm.', null, 'Masa ta sama, ale gęstości bardzo różne. A objętość to masa przez gęstość.', 'Da się. Wystarczy znać gęstości: V = m / ρ.'],
      q: 'Test 412: na Mietka spadnie z półki kilogram pierza albo kilogram żelaza. Mietek może wybrać. Najpierw pyta: co zajmuje większą objętość?',
      nudge: 'Skoro masa jest ta sama, co jeszcze decyduje o tym, ile miejsca coś zajmuje?',
      hint: 'Masa jest ta sama. Która substancja ma mniejszą gęstość? Zobacz symulację „Kilogram czego?”.',
      sol: '<b>Kilogram pierza</b>. Masa ta sama, ale pierze ma bardzo małą gęstość, więc zajmuje dużo więcej miejsca: V = m / ρ. Mietek wybiera pierze. Pierwszy dobry wybór w tym tygodniu.',
      fig: () => ground(142, 0, 240) + `<path d="M70 0V30M184 0V40" stroke="${INK}" stroke-width="2"/><rect x="38" y="30" width="64" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="2.5"/><path d="M50 42q10-6 18 2M66 54q10-6 18 2" fill="none" stroke="#C9C2B4" stroke-width="2.5" stroke-linecap="round"/>` +
        `<rect x="176" y="40" width="16" height="16" fill="#6E767E" stroke="${INK}" stroke-width="2"/>` + tx(70, 84, '1 kg pierza', 's b', 'middle') + tx(184, 84, '1 kg żelaza', 's b', 'middle') + tx(127, 46, '?', 'big', 'middle') + put(dummy({ fx: 'sweat' }), 124, 142, .52) },

    { type: 'task', id: 'G5', topic: 'B', kind: 'num', ans: 1.84, unit: 'kg', title: 'Oliwa do kolan',
      q: 'Szef kazał nasmarować Mietkowi kolana. Smaru zabrakło, więc Zośka przynosi 2 litry oliwy. Gęstość oliwy to 920 kg/m³. Jaka jest masa tej oliwy?',
      nudge: 'Czy litry pasują do gęstości podanej w kilogramach na metr sześcienny?',
      hint: 'Zamień litry na m³: 2 l = 2 dm³ = 0,002 m³. Potem m = ρ · V.',
      sol: 'V = 2 l = 0,002 m³. m = ρ · V = 920 kg/m³ · 0,002 m³ = <b>1,84 kg</b>. Mniej niż 2 kg, bo oliwa ma mniejszą gęstość niż woda. Kolana dalej skrzypią.',
      miss: [[1840, 'Litry zamień na m³: 1 l = 0,001 m³. Wtedy wynik wyjdzie w kilogramach.'], [2, 'Tyle ważyłyby 2 litry wody. Oliwa ma mniejszą gęstość.'], [460, 'Gęstość trzeba pomnożyć przez objętość, a nie podzielić.']],
      fig: () => ground(132, 0, 240) + `<path d="M40 34h16v12q16 8 16 26v60H24V72q0-18 16-26Z" fill="#D6B62C" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><rect x="40" y="24" width="16" height="10" rx="2" fill="#8A939B" stroke="${INK}" stroke-width="2"/><rect x="28" y="84" width="40" height="24" rx="3" fill="#fff" stroke="${INK}" stroke-width="1.5"/>` + tx(48, 101, '2 l', 'b', 'middle') +
        crate(100, 115, 28, 17) + put(dummy({ pose: 'sit' }), 116, 132, .62) + `<path d="M138 104q5 4 0 9M145 101q7 6 0 15" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>` +
        tx(140, 30, 'ρ = 920 kg/m³', 's b') + tx(140, 52, 'V = 2 l', 's b') + tx(164, 92, 'm = ?', 'big') },

    { type: 'task', id: 'G6', topic: 'B', kind: 'num', ans: 200, unit: 'cm³', title: 'Ołowiany ciężarek',
      q: 'Do testu trzeba dociążyć Mietka. Zośka przykręca mu ołowiany ciężarek o masie 2,26 kg. Gęstość ołowiu to 11 300 kg/m³. Jaka jest objętość ciężarka w cm³?',
      nudge: 'Jak z masy i gęstości dostać objętość i jak potem przejść na centymetry sześcienne?',
      hint: 'V = m / ρ da wynik w m³. A 1 m³ = 1 000 000 cm³.',
      sol: 'V = m / ρ = 2,26 kg : 11 300 kg/m³ = 0,0002 m³ = <b>200 cm³</b>. Mniej niż szklanka, a waży ponad 2 kg. Mietek od teraz lekko przechyla się w lewo.',
      miss: [[.0002, 'To wynik w m³. Zamień na cm³: pomnóż przez 1 000 000.'], [.2, 'To wynik w dm³. A 1 dm³ = 1000 cm³.'], [5000, 'Odwrotnie: V = m / ρ, masa przez gęstość.'], [25538, 'Masę trzeba podzielić przez gęstość, a nie pomnożyć.']],
      fig: () => ground(136, 0, 240) + put(`<path d="M-30 -62h16l3 20h-22z" fill="#5D646C" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` + dummy(), 70, 136, .7, 0, -6) +
        tx(118, 36, 'm = 2,26 kg', 'b') + tx(118, 60, 'ρ = 11 300 kg/m³', 's b') + tx(118, 108, 'V = ?', 'big') + tx(174, 108, 'cm³', 'b') },

    { type: 'swipe', id: 'sw-b', topic: 'B', items: [
      { id: 'B1', t: 'Kilogram pierza jest lżejszy od kilograma żelaza.', v: false, why: 'Oba mają masę 1 kg. Pierze zajmuje tylko dużo więcej miejsca.' },
      { id: 'B2', t: 'Mała i duża śruba ze stali mają tę samą gęstość.', v: true, why: 'Gęstość zależy od substancji, a nie od rozmiaru.' },
      { id: 'B3', t: '1 g/cm³ to 1000 kg/m³.', v: true, why: 'W 1 m³ mieści się milion cm³, a 1000 g to 1 kg.' },
      { id: 'B4', t: 'Lód ma większą gęstość niż woda.', v: false, why: 'Mniejszą: 920 kg/m³ wobec 1000 kg/m³. Dlatego kostki lodu pływają.' },
      { id: 'B5', t: 'Objętość kamienia można zmierzyć menzurką z wodą.', v: true, why: 'Wystarczy go wrzucić i sprawdzić, o ile podniósł się poziom wody.' }] },

    /* ===== C: ciśnienie ciał stałych ===== */
    { type: 'law', id: 'wzory-c', topic: 'C', title: 'Ciśnienie ciał stałych',
      forms: ['p = F / S', '1 Pa = 1 N/m²', '1 kPa = 1000 Pa', '1 m² = 10 000 cm²'],
      law: 'Ciśnienie to siła nacisku na jednostkę powierzchni. Ten sam ciężar na małej powierzchni daje duże ciśnienie, a na dużej małe.',
      cap: 'Leżę na tysiącu gwoździ i nic. Szef proponował jeden. Odmówiłem, bo znam wzór.',
      fig: () => put(dummy({ pose: 'push' }), 34, 106, .72) + `<rect x="104" y="8" width="14" height="100" fill="#DDD" stroke="${INK}" stroke-width="2.5"/><path d="M104 30l14-10M104 54l14-10M104 78l14-10M104 102l14-10" stroke="${INK}" stroke-width="1.5"/>` +
        `<path d="M88 59H105" stroke="#6E767E" stroke-width="2.5"/><path d="M76 52L88 55V63L76 66Z" fill="${RED}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><rect x="68" y="44" width="8" height="30" rx="3" fill="${RED}" stroke="${INK}" stroke-width="2"/>` },

    { type: 'sim', id: 'snieg', topic: 'C', title: 'Ślady na śniegu',
      cap: 'Mietek (75 kg) wchodzi na świeży śnieg. Dorzuć mu plecak, zmień buty na rakiety albo narty i porównaj ślady.',
      ctl: [{ k: 'p', label: 'Plecak', min: 0, max: 50, step: 5, val: 0, u: 'kg' }, { k: 'b', type: 'seg', label: 'Na nogach', reset: true, opts: [['but', 'Buty'], ['rak', 'Rakiety'], ['nar', 'Narty']], val: 'but' }],
      go: 'Wchodź!', T: () => 2.4,
      draw(v, t, live, done) {
        const m = 75 + v.p, [, S, w] = FOOT[v.b], p = m * 10 / (S / 1e4), D = Math.min(44, p / 1000), d = D * ease(t / 2.2), X = 140, G = 186, x1 = X - w / 2, x2 = X + w / 2;
        let o = `<rect x="0" y="0" width="340" height="${G}" fill="#EEF7FF"/>` + [[30, 30], [80, 70], [214, 22], [250, 96], [36, 120], [310, 140], [180, 54], [300, 60]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3.5" fill="#fff" stroke="#BFD9EC"/>`).join('');
        const pack = v.p ? `<rect x="-29" y="-80" width="17" height="${r1(14 + v.p * .45)}" rx="4" fill="#3C7D3E" stroke="${INK}" stroke-width="2.5"/>` : '';
        o += put(pack + dummy({ fx: done && D > 30 ? '!' : '' }), X, G + d, .9);
        if (v.b === 'rak') o += `<ellipse cx="${X + 3}" cy="${r1(G + d - 2)}" rx="33" ry="5" fill="#2A6F9E" stroke="${INK}" stroke-width="2"/><path d="M${X - 20} ${r1(G + d - 2)}h46" stroke="#fff" stroke-width="1.5"/>`;
        if (v.b === 'nar') o += `<path d="M${X - 72} ${r1(G + d - 2)}H${X + 70}q8 0 10-8" fill="none" stroke="${RED}" stroke-width="5" stroke-linecap="round"/>`;
        o += `<path d="M0 ${G}H${r1(x1 - 10)}Q${r1(x1)} ${G} ${r1(x1)} ${r1(G + d)}H${r1(x2)}Q${r1(x2)} ${G} ${r1(x2 + 10)} ${G}H340V250H0Z" fill="#fff" stroke="#9CC7E4" stroke-width="3"/>`;
        if (d > 8) o += arrow(x2 + 22, G - 2, x2 + 22, G + d, INK, 2) + tx(x2 + 28, G + d / 2 + 5, 'ślad', 's');
        return o + tx(332, 28, `m = ${m} kg`, 'b', 'end') + tx(332, 50, `S = ${S} cm²`, 'b', 'end');
      },
      read(v, t, done) {
        const m = 75 + v.p, S = FOOT[v.b][1], F = m * 10, p = F / (S / 1e4);
        if (!done) return `<span>F = m · g = ${F} N</span><span>S = ${fmt(S / 1e4, 2)} m²</span>`;
        const e = v.b === 'rak' ? 'Ten sam ciężar, 8 razy większe pole.' : v.b === 'nar' ? 'Prawie bez śladu. Pole ponad 10 razy większe niż w butach.' : p > 33000 ? 'Po pas. Mietek zostaje do wiosny.' : 'Po kolana. Mietek zostaje na dłużej.';
        return `<span class="y">p = ${fmt(p / 1000, 1)} kPa. ${e}</span><span>F = ${F} N</span><span>S = ${fmt(S / 1e4, 2)} m²</span>`;
      } },

    { type: 'task', id: 'P1', topic: 'C', kind: 'num', ans: 2000, unit: 'Pa', title: 'Skrzynia z kolanami',
      q: 'Skrzynia z zapasowymi kolanami Mietka ma ciężar 600 N. Pole jej podstawy wynosi 0,3 m². Jakie ciśnienie wywiera skrzynia na podłogę?',
      nudge: 'Jaka siła przypada na każdy metr kwadratowy podłogi?',
      hint: 'p = F / S. Siła w niutonach, pole w m², wynik w paskalach.',
      sol: 'p = F / S = 600 N : 0,3 m² = <b>2000 Pa</b>, czyli 2 kPa. Kolan jest dużo. Mietek wie dlaczego.',
      miss: [[180, 'Ciśnienie to siła podzielona przez pole, a nie pomnożona.'], [.0005, 'Odwrotnie: siła przez pole, F / S.'], [2, 'To wynik w kPa. Pytanie jest o paskale.']],
      fig: () => ground(106, 0, 240) + crate(70, 44, 100, 62, 'kolana') + arrow(120, 2, 120, 38, RED, 4) + tx(130, 24, 'F = 600 N', 'b') + arrow(120, 120, 70, 120, INK, 2) + arrow(120, 120, 170, 120, INK, 2) + tx(120, 144, 'S = 0,3 m²', 'b', 'middle') },

    { type: 'task', id: 'P2', topic: 'C', kind: 'num', ans: 40, unit: 'kPa', title: 'Stół na śniegu',
      q: 'Zośka stawia na śniegu stół z kamerą do zimowego testu. Razem mają 40 kg. Stół ma cztery nogi, każda dotyka śniegu powierzchnią 25 cm². Jakie ciśnienie stół wywiera na śnieg? Podaj w kPa.',
      nudge: 'Ile nóg dotyka śniegu i jaką siłą stół naciska na nie wszystkie razem?',
      hint: 'F = m · g = 400 N. Pole czterech nóg: 4 · 25 cm² = 100 cm² = 0,01 m².',
      sol: 'F = 40 kg · 10 N/kg = 400 N. S = 4 · 25 cm² = 100 cm² = 0,01 m². p = 400 N : 0,01 m² = 40 000 Pa = <b>40 kPa</b>. Więcej niż Mietek w butach, więc stół zapadnie się głębiej.',
      miss: [[40000, 'To wynik w paskalach. Zamień na kPa: podziel przez 1000.'], [160, 'Stół ma cztery nogi, więc pole jest 4 razy większe.'], [4, 'Sprawdź dwie rzeczy: ciężar F = m · g = 400 N i pole 100 cm² = 0,01 m².']],
      fig: () => `<path d="M60 66V110M148 66V110" stroke="#8A6234" stroke-width="5"/>` + snowy(112) + `<path d="M48 70V116M136 70V116" stroke="#8A6234" stroke-width="6"/><rect x="40" y="62" width="112" height="8" rx="2" fill="#C98B4E" stroke="${INK}" stroke-width="2"/>` +
        `<rect x="76" y="38" width="34" height="24" rx="3" fill="${INK}"/><circle cx="112" cy="50" r="8" fill="#555" stroke="${INK}" stroke-width="2"/><circle cx="83" cy="44" r="2" fill="${RED}"/>` +
        tx(96, 26, '40 kg', 'b', 'middle') + tx(96, 138, 'każda noga: 25 cm²', 's b', 'middle') + put(dummy({ who: ZOSKA }), 206, 112, .62) },

    { type: 'task', id: 'P3', topic: 'C', kind: 'mc', ans: 2, title: 'Tort na urodziny labu',
      opts: ['Ostry nóż jest lżejszy', 'Ostry nóż zwiększa siłę nacisku', 'Małe pole ostrza daje duże ciśnienie', 'Ostrze zmniejsza ciśnienie'],
      why: ['Masa noża prawie się nie zmienia. Zmienia się pole, którym dotyka tortu.', 'Siła jest ta sama, ręka ta sama. Zmienia się pole powierzchni.', null, 'Odwrotnie. Mniejsze pole to większe ciśnienie.'],
      q: 'Urodziny labu. Mietek kroi tort tępym nożem i tort wygląda jak po teście zderzeniowym. Zośka bierze ostry nóż, naciska tak samo mocno i tnie równo. Dlaczego ostry nóż tnie lepiej?',
      nudge: 'Czym różni się ostrze ostrego noża od tępego, kiedy dotyka tortu?',
      hint: 'p = F / S. Jakie pole ma ostrze, które dotyka tortu?',
      sol: 'Ostrze dotyka tortu bardzo <b>małym polem</b>. Przy tej samej sile ciśnienie p = F / S jest ogromne i nóż tnie. Tak samo działają igły, gwoździe i zęby. Tort Mietka nie przeżył testu.',
      fig: () => `<ellipse cx="110" cy="128" rx="84" ry="9" fill="#fff" stroke="${INK}" stroke-width="2"/><rect x="50" y="80" width="120" height="46" rx="6" fill="#FF9FD6" stroke="${INK}" stroke-width="2.5"/><path d="M52 102H168" stroke="#fff" stroke-width="5"/>` +
        [74, 132, 152].map(x => `<rect x="${x}" y="64" width="6" height="16" fill="#fff" stroke="${INK}" stroke-width="1.5"/><path d="M${x + 3} 52q-5 6 0 10q5-4 0-10z" fill="#FFB020" stroke="${INK}" stroke-width="1"/>`).join('') +
        `<rect x="98" y="6" width="14" height="28" rx="3" fill="${INK}"/><path d="M98 34H112V72L98 82Z" fill="#C5CDD3" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` + arrow(128, 8, 128, 50, RED, 4) + tx(136, 30, 'F', 'b red') +
        `<circle cx="206" cy="58" r="26" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M196 40H216L206 76Z" fill="#C5CDD3" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` + tx(206, 102, 'małe S', 's b', 'middle') },

    { type: 'sim', id: 'cegla', topic: 'C', title: 'Cegła na piasku',
      cap: 'Cegła: 3 kg, 25 × 12 × 6,5 cm. Kładź ją różnymi ścianami, dokładaj kolejne i patrz na ślad w piasku.',
      ctl: [{ k: 'n', label: 'Cegły w stosie', min: 1, max: 3, step: 1, val: 1, f: n => `${n} szt.` }, { k: 'f', type: 'seg', label: 'Ułożenie', reset: true, opts: [['plask', 'Płasko'], ['bok', 'Na boku'], ['sztorc', 'Na sztorc']], val: 'plask' }],
      go: 'Połóż', T: () => 2,
      draw(v, t, live, done) {
        const [W, H, Dp] = FACE[v.f], k = 2.7, S = W * Dp, F = 30 * v.n, p = F / (S / 1e4), G = 214, D = Math.min(30, p / 350);
        const tt = live || done ? t : 2, s = D * ease(tt - 1), drop = tt < 1 ? -150 * (1 - tt * tt) : 0, bw = W * k, bh = H * k, x0 = 150 - bw / 2;
        let o = '';
        for (let i = 0; i < v.n; i++) o += brick(x0, G + s + drop - i * bh, bw, bh, Dp * k);
        o += `<path d="M0 ${G}H${r1(x0 - 8)}Q${r1(x0)} ${G} ${r1(x0)} ${r1(G + s)}H${r1(x0 + bw)}Q${r1(x0 + bw)} ${G} ${r1(x0 + bw + 8)} ${G}H340V250H0Z" fill="${SAND}" stroke="${INK}" stroke-width="2.5"/>` +
          Array.from({ length: 28 }, (_, i) => `<circle cx="${(i * 67) % 340}" cy="${226 + (i * 11) % 22}" r="1.8" fill="#B88D45"/>`).join('');
        if (s > 5) o += arrow(x0 - 14, G - 2, x0 - 14, G + s, INK, 2) + tx(x0 - 20, G - 8, 'ślad', 's', 'end');
        o += put(`<rect x="-20" y="-116" width="40" height="11" fill="${BRK}" stroke="${INK}" stroke-width="2"/>` + dummy({ pose: 'cheer', fx: done && v.f === 'sztorc' && v.n === 3 ? '!' : '' }), 292, G, .75);
        return o + tx(12, 28, `F = ${F} N`, 'b') + tx(12, 50, `S = ${fmt(S, 1)} cm²`, 'b');
      },
      read(v, t, done) {
        const [W, , Dp] = FACE[v.f], S = W * Dp, F = 30 * v.n, p = F / (S / 1e4);
        if (!done) return `<span>F = ${v.n} · 30 N = ${F} N</span><span>S = ${fmt(S, 1)} cm²</span>`;
        return `<span class="y">p = ${fmt(p, 0)} Pa. ${v.f === 'sztorc' ? 'Mała ściana, głęboki ślad.' : v.f === 'plask' ? 'Duża ściana, płytki ślad.' : 'Coś pomiędzy.'}</span><span>F = ${F} N</span><span>S = ${fmt(S / 1e4, 5)} m²</span>`;
      } },

    { type: 'task', id: 'P4', topic: 'C', kind: 'num', ans: 1500, unit: 'Pa', title: 'Kostka brukowa',
      q: 'Mietek kładzie na piasku kostkę brukową o masie 3 kg. Kostka leży ścianą o wymiarach 20 cm × 10 cm. Jakie ciśnienie wywiera na piasek?',
      nudge: 'Skąd wziąć nacisk, skoro znasz tylko masę kostki?',
      hint: 'F = m · g = 30 N. S = 20 cm · 10 cm = 200 cm² = 0,02 m².',
      sol: 'F = 3 kg · 10 N/kg = 30 N. S = 0,2 m · 0,1 m = 0,02 m². p = F / S = 30 N : 0,02 m² = <b>1500 Pa</b>.',
      miss: [[.15, 'Zamień cm² na m²: 200 cm² = 0,02 m².'], [150, 'Masę zamień na ciężar: F = m · g = 30 N.'], [15000, '200 cm² to 0,02 m², a nie 0,002 m².'], [.015, 'Dwie poprawki: F = m · g = 30 N i 200 cm² = 0,02 m².']],
      fig: () => `<rect x="0" y="112" width="240" height="38" fill="${SAND}"/><path d="M0 112H240" stroke="${INK}" stroke-width="2.5"/>` + brick(50, 114, 110, 28, 55) + tx(105, 105, '3 kg', 'b', 'middle') + arrow(105, 124, 50, 124, INK, 2) + arrow(105, 124, 160, 124, INK, 2) + tx(105, 145, '20 cm', 'b', 'middle') + tx(192, 106, '10 cm', 's b') },

    { type: 'task', id: 'P5', topic: 'C', kind: 'mc', ans: 1, title: 'Gąsienice',
      opts: ['Żeby zwiększyć ciśnienie na grunt', 'Żeby zmniejszyć ciśnienie na grunt', 'Żeby koparka była lżejsza', 'Dla wyglądu'],
      why: ['Odwrotnie. Wtedy koparka zapadałaby się w błoto.', null, 'Gąsienice są ciężkie. Ciężar się nie zmniejsza, rośnie pole.', 'Wygląd to bonus. Chodzi o duże pole i małe ciśnienie.'],
      q: 'Obok labu pracuje koparka. Zamiast kół ma szerokie gąsienice. Mietek pyta, czy to dla wyglądu. Po co koparce gąsienice?',
      nudge: 'Czemu po błocie łatwiej przejść w szerokich butach niż w szpilkach?',
      hint: 'Ciężar koparki się nie zmienia. Co zmienia się dzięki gąsienicom?',
      sol: 'Gąsienice mają <b>duże pole</b>. Ciężar rozkłada się na dużą powierzchnię, więc <b>ciśnienie na grunt jest małe</b> i koparka nie grzęźnie w błocie. Tak samo działają narty i rakiety śnieżne.',
      fig: () => `<rect x="0" y="118" width="240" height="32" fill="#8A6A3A"/><path d="M0 118H240" stroke="${INK}" stroke-width="2.5"/>` +
        `<path d="M146 66L192 30L216 84" fill="none" stroke="${INK}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="M146 66L192 30L216 84" fill="none" stroke="${YEL}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M204 82H228L230 102L210 104Z" fill="#8A939B" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>` +
        `<rect x="52" y="60" width="104" height="36" rx="4" fill="${YEL}" stroke="${INK}" stroke-width="2.5"/><rect x="60" y="28" width="42" height="34" rx="3" fill="${YEL}" stroke="${INK}" stroke-width="2.5"/><rect x="66" y="34" width="30" height="20" fill="#CFEFFF" stroke="${INK}" stroke-width="2"/><circle cx="81" cy="46" r="6" fill="${MIETEK.c}" stroke="${INK}" stroke-width="1.5"/>` + mark(3, 82, 46) +
        `<rect x="36" y="94" width="136" height="24" rx="12" fill="#3A3A3A" stroke="${INK}" stroke-width="2.5"/>` + [50, 76, 104, 132, 158].map(x => `<circle cx="${x}" cy="106" r="7" fill="#8A939B" stroke="${INK}" stroke-width="1.5"/>`).join('') },

    { type: 'task', id: 'P6', topic: 'C', kind: 'num', ans: 50, unit: 'kg', title: 'Sanki na lodzie',
      q: 'Lód na stawie za labem wytrzyma ciśnienie najwyżej 25 kPa. Płozy sanek dotykają lodu powierzchnią 0,02 m². Jaka może być największa masa sanek razem z pasażerem?',
      nudge: 'Skoro lód zniesie tylko określone ciśnienie, jaki największy nacisk przyjmą płozy?',
      hint: 'Przekształć wzór: F = p · S, a 25 kPa = 25 000 Pa. Na koniec m = F / g.',
      sol: 'F = p · S = 25 000 Pa · 0,02 m² = 500 N. m = F / g = 500 N : 10 N/kg = <b>50 kg</b>. Mietek z sankami ma 82 kg. Test odwołany. Pierwszy raz fizyka uratowała Mietka.',
      miss: [[500, 'To największy ciężar w niutonach. Zamień na masę: m = F / g.'], [.05, 'Zamień kPa na Pa: 25 kPa = 25 000 Pa.'], [.5, 'Zamień kPa na Pa i podziel ciężar przez g.'], [125000, 'Siła to p · S, a nie p / S.']],
      fig: () => `<rect x="0" y="110" width="240" height="40" fill="${ICE}"/><path d="M0 110H240" stroke="#7FB6D6" stroke-width="3"/><path d="M150 112l14 12-6 10 12 12M40 118l-10 14 8 6" fill="none" stroke="#7FB6D6" stroke-width="2"/>` +
        put(dummy({ pose: 'sit', fx: 'sweat' }), 96, 107, .55) + `<rect x="66" y="92" width="72" height="7" rx="3" fill="${RED}" stroke="${INK}" stroke-width="2"/><path d="M62 108H134Q144 108 142 96M74 99v9M126 99v9" fill="none" stroke="${INK}" stroke-width="2.5"/>` +
        tx(12, 26, 'lód: najwyżej 25 kPa', 's b') + tx(12, 46, 'płozy: 0,02 m²', 's b') + tx(170, 74, 'm = ?', 'big') },

    { type: 'swipe', id: 'sw-c', topic: 'C', items: [
      { id: 'C1', t: 'Obcas szpilki może dawać większe ciśnienie niż noga słonia.', v: true, why: 'Obcas ma pole około 1 cm². Noga słonia ponad 1000 razy więcej.' },
      { id: 'C2', t: 'Na nartach Mietek naciska na śnieg mniejszą siłą niż w butach.', v: false, why: 'Siła ta sama: to jego ciężar. Mniejsze jest ciśnienie, bo pole jest większe.' },
      { id: 'C3', t: '1 Pa to nacisk 1 N na 1 m².', v: true, why: 'Mało. Mniej więcej tyle daje kartka papieru leżąca na stole.' },
      { id: 'C4', t: 'Im większe pole powierzchni, tym większe ciśnienie.', v: false, why: 'Odwrotnie: p = F / S. Przy tej samej sile większe pole daje mniejsze ciśnienie.' },
      { id: 'C5', t: 'Na łożu z gwoździ boli mniej, gdy gwoździ jest więcej.', v: true, why: 'Ciężar rozkłada się na więcej ostrzy, więc ciśnienie pod każdym jest mniejsze.' }] }
  ],
  /* Sprawdzian: jeden wariant na zadanie (of = id zadania), ta sama fizyka, inne liczby, inne słowa */
  variants: [
    { of: 'M1', ans: 2, opts: ['Stan gazowy', 'Stan ciekły', 'Stan stały', 'Ciekły i gazowy'],
      q: 'Przeprowadzka labu. Mietek pakuje śrubę, olej i powietrze z pompki do szczelnych słoików o różnych kształtach. Który stan skupienia w każdym słoiku zachowa swój kształt i swoją objętość?',
      sol: 'Śruba, czyli <b>stan stały</b>. Cząsteczki ciała stałego drgają w miejscu, więc śruba w każdym słoiku jest taka sama. Olej przyjmuje kształt słoika, a powietrze wypełnia go całego. Mietek pakuje dalej.' },
    { of: 'M2', ans: 0, opts: ['Między cząsteczkami gazu są duże odstępy', 'Cząsteczki wody są większe', 'Powietrze prawie nic nie waży', 'Woda przykleja się do tłoka'],
      q: 'Zośka zakrywa palcem końcówkę pompki rowerowej i łatwo przesuwa tłok do połowy. Mietek robi to samo z drugą pompką, pełną wody. Tłok ani drgnie. Skąd ta różnica?',
      sol: 'Bo <b>między cząsteczkami gazu są duże odstępy</b>. Tłok tylko zsuwa je bliżej siebie. W wodzie cząsteczki są już ciasno upakowane, więc nie ma czego zbliżać. Mietek pompuje do dziś.' },
    { of: 'M3', ans: 2, opts: ['Cząsteczki zapachu są lżejsze i lecą w górę', 'Sok paruje i skrapla się na ławkach', 'Cząsteczki same rozchodzą się wśród powietrza', 'Mandarynka była wyjątkowo soczysta'],
      q: 'Na przerwie ktoś z klasy obiera mandarynkę w pierwszej ławce. Okna zamknięte, nikt nie macha zeszytem. Po paru minutach pachnie nawet w ostatnim rzędzie. Jak zapach tam trafił?',
      sol: 'To <b>dyfuzja</b>. Cząsteczki zapachu bez przerwy są w ruchu. Odbijają się od cząsteczek powietrza i krok po kroku docierają do ostatniego rzędu. Mandarynka znikła szybciej niż zapach.' },
    { of: 'M4', ans: 3, opts: ['Tak samo, temperatura nie gra roli', 'W zimnej, bo zimna woda jest cięższa', 'Nigdzie, bez mieszania sok zostanie na dnie', 'W ciepłej, bo cząsteczki są tam szybsze'],
      q: 'Zośka wpuszcza kroplę soku malinowego do szklanki wody z kranu (12 °C) i do szklanki ciepłej wody (60 °C). Mieszać nie wolno, Mietek pilnuje. W której szklance cała woda szybciej zrobi się różowa?',
      sol: 'W <b>ciepłej</b>. Im wyższa temperatura, tym szybciej poruszają się cząsteczki, więc dyfuzja przebiega szybciej. Zimna też się zabarwi, tylko później. Mietek pilnował do wieczora.' },
    { of: 'M5', ans: 1, opts: ['Denaturat zdążył wyparować', 'Jedne cząsteczki wcisnęły się między drugie', 'Cząsteczki po zmieszaniu się skurczyły', 'Miarka kłamie, naprawdę są 2 litry'],
      q: 'Szef robi płyn do spryskiwaczy: wlewa do kanistra 1 l denaturatu i 1 l wody. Miarka pokazuje około 1,93 l. Szef podejrzewa, że Mietek coś rozlał. Gdzie się podziała reszta?',
      sol: 'W obu płynach są <b>przerwy między cząsteczkami</b>. Cząsteczki wody i alkoholu z denaturatu wciskają się jedne między drugie. Mieszanina ma więc mniejszą objętość niż oba płyny osobno. Mietek niczego nie rozlał. Tym razem.' },
    { of: 'M6', ans: 1, opts: ['Siła wyporu, jak przy łódce', 'Siły napięcia powierzchniowego', 'Spinacz ma mniejszą gęstość niż woda', 'Powietrze pod spinaczem go trzyma'],
      q: 'Zośka ostrożnie kładzie stalowy spinacz płasko na wodzie w misce. Spinacz zostaje na wierzchu. Mietek wrzuca drugi z rozmachu i ten od razu idzie na dno. Co utrzymuje pierwszy spinacz?',
      sol: 'To <b>napięcie powierzchniowe</b>. Na powierzchni wody cząsteczki silnie trzymają się sąsiadów, więc powstaje cienka, sprężysta warstwa. Delikatnie położony spinacz tylko ją ugina. Rzut Mietka ją przebił.' },
    { of: 'M7', ans: 2, opts: ['W rurce 3 mm', 'W rurce 1 mm', 'W rurce 0,5 mm', 'Wszędzie na tej samej wysokości'],
      q: 'Zośka nagrywa trzy szklane rurki o średnicach 3 mm, 1 mm i 0,5 mm, wstawione do miski z zabarwioną wodą. Woda wchodzi do każdej. W której słupek wody będzie najwyższy?',
      sol: 'W <b>rurce 0,5 mm</b>. Szkło przyciąga wodę, więc ścianki ciągną ją w górę. W wąskiej rurce na ten sam kawałek ścianki przypada mało wody, więc słupek idzie wyżej. To włoskowatość.' },
    { of: 'G1', ans: 8500, unit: 'kg/m³', calc: () => (340 / 40) * 1000,
      q: 'Zośka wyjmuje z szuflady Szefa żółtą kostkę, która „na pewno jest złota”. Na wadze kostka ma 340 g, a jej objętość wynosi 40 cm³. Ile wynosi gęstość kostki w kg/m³?',
      sol: 'ρ = m / V = 340 g : 40 cm³ = 8,5 g/cm³ = <b>8500 kg/m³</b>. Złoto ma 19 300 kg/m³. To mosiądz. Szefowi powie to ktoś inny.' },
    { of: 'G2', ans: 2.6, unit: 'g/cm³', calc: () => 104 / (160 - 120),
      q: 'Kamyk z akwarium ma masę 104 g. Ktoś z klasy zanurza go w menzurce, w której woda sięga kreski 120 cm³. Woda podchodzi do 160 cm³. Ile wynosi gęstość kamyka? Podaj w g/cm³.',
      sol: 'V = 160 cm³ − 120 cm³ = 40 cm³. ρ = m / V = 104 g : 40 cm³ = <b>2,6 g/cm³</b>. Zwykły kamień. Rybki nie zgłaszają uwag.' },
    { of: 'G3', ans: 1400, unit: 'kg/m³', calc: () => 1.4 * 1000,
      q: 'Na słoiku miodu w kuchni labu jest dopisek: gęstość 1,4 g/cm³. Mietek prowadzi tabelę w kilogramach na metr sześcienny. Ile wynosi ta gęstość w kg/m³?',
      sol: '1,4 g/cm³ = 1,4 · 1000 kg/m³ = <b>1400 kg/m³</b>. Litr miodu ma 1,4 kg. Mietek i tak nie ma żołądka.' },
    { of: 'G4', ans: 0, opts: ['Kostkę ze złota', 'Kostkę z aluminium', 'Obojętne, będą tej samej wielkości', 'Bez wymiarów nie wiadomo'],
      q: 'Szef zamawia przycisk do papieru w kształcie kostki. Do wyboru: kilogram aluminium albo kilogram złota. Kostka ma zajmować na biurku jak najmniej miejsca. Którą wybrać?',
      sol: '<b>Kostkę ze złota</b>. Masa ta sama, ale złoto ma około 7 razy większą gęstość niż aluminium, a V = m / ρ. Złota kostka ma bok niecałe 4 cm. Mietek dostanie aluminiową.' },
    { of: 'G5', ans: 4.5, unit: 'kg', calc: () => 750 * (6 / 1000),
      q: 'Auto Szefa znowu nie odpala. Zośka przynosi kanister z 6 litrami benzyny. Gęstość benzyny to 750 kg/m³. Ile kilogramów benzyny jest w kanistrze?',
      sol: 'V = 6 l = 0,006 m³. m = ρ · V = 750 kg/m³ · 0,006 m³ = <b>4,5 kg</b>. Tyle samo wody miałoby 6 kg. Auto i tak nie odpala.' },
    { of: 'G6', ans: 500, unit: 'cm³', calc: () => (3.9 / 7800) * 1000000,
      q: 'Trener daje Mietkowi stalową hantlę o masie 3,9 kg. Mietek nie ma mięśni, więc tylko ją trzyma. Gęstość stali to 7800 kg/m³. Ile cm³ zajmuje hantla?',
      sol: 'V = m / ρ = 3,9 kg : 7800 kg/m³ = 0,0005 m³ = <b>500 cm³</b>. Pół litra stali. Mietek trzyma ją od rana i nie narzeka.' },
    { of: 'P1', ans: 1600, unit: 'Pa', calc: () => 800 / 0.5,
      q: 'Szafa z kaskami do testów ma ciężar 800 N i stoi na podłodze całą podstawą o polu 0,5 m². Ile wynosi ciśnienie, jakim szafa naciska na podłogę?',
      sol: 'p = F / S = 800 N : 0,5 m² = <b>1600 Pa</b>, czyli 1,6 kPa. Kaski są dla ludzi. Mietek testuje bez.' },
    { of: 'P2', ans: 100, unit: 'kPa', calc: () => ((50 + 10) * 10) / (4 * 15 / 10000) / 1000,
      q: 'Zośka (50 kg) filmuje test, stojąc na drabince o masie 10 kg. Drabinka ma cztery nóżki, a każda opiera się o trawnik stopką o polu 15 cm². Oblicz ciśnienie, jakim drabinka razem z Zośką naciska na trawnik. Podaj w kPa.',
      sol: 'F = 60 kg · 10 N/kg = 600 N. S = 4 · 15 cm² = 60 cm² = 0,006 m². p = 600 N : 0,006 m² = 100 000 Pa = <b>100 kPa</b>. Cztery dziurki w trawniku. Sąsiad już wie, czyje.' },
    { of: 'P3', ans: 1, opts: ['Na kciuk działa dużo mniejsza siła', 'Pod ostrzem pole jest małe, a ciśnienie duże', 'Ostre rzeczy naciskają większą siłą', 'Szeroka główka zwiększa ciśnienie na kciuk'],
      q: 'Zośka wbija kciukiem pinezkę w tablicę korkową. Ostrze bez trudu wchodzi w korek, a kciuk jest cały. Na obu końcach pinezki działa taka sama siła. Dlaczego tak jest?',
      sol: 'Bo <b>pod ostrzem pole jest małe</b>. Ta sama siła na maleńkim polu daje ogromne ciśnienie: p = F / S. Szeroka główka rozkłada siłę na kciuk, więc tam ciśnienie jest małe. Mietek wbija pinezki czołem.' },
    { of: 'P4', ans: 400, unit: 'Pa', calc: () => (2 * 10) / (0.25 * 0.2),
      q: 'Zośka kładzie na ławce gruby słownik o masie 2 kg. Okładka, którą słownik dotyka ławki, ma 25 cm na 20 cm. Ile wynosi ciśnienie słownika na ławkę?',
      sol: 'F = 2 kg · 10 N/kg = 20 N. S = 0,25 m · 0,2 m = 0,05 m². p = F / S = 20 N : 0,05 m² = <b>400 Pa</b>. Ławka wytrzyma. Uczniowie gorzej.' },
    { of: 'P5', ans: 3, opts: ['Leżący człowiek mniej waży', 'Na leżąco siła nacisku na lód jest mniejsza', 'Na leżąco ciśnienie na lód rośnie', 'Ciężar na dużym polu daje małe ciśnienie'],
      q: 'Lód na stawie jest cienki, a Mietek znowu wpadł do przerębli. Ratownik nie idzie do niego, tylko czołga się na brzuchu. Dlaczego tak jest bezpieczniej?',
      sol: 'Bo <b>ciężar rozkłada się na duże pole</b>. Siła nacisku zostaje ta sama, ale ciśnienie p = F / S maleje i lód wytrzymuje. Działa jak narty na śniegu. Mietek wyłowiony, jedzie do serwisu.' },
    { of: 'P6', ans: 120, unit: 'kg', calc: () => (3 * 1000 * 0.4) / 10,
      q: 'Płyta na strychu labu pęknie, jeśli ciśnienie przekroczy 3 kPa. Szef chce tam schować skrzynię z zapasem herbaty. Skrzynia dotyka płyty powierzchnią 0,4 m². Ile kilogramów najwyżej może mieć skrzynia razem z herbatą?',
      sol: 'F = p · S = 3000 Pa · 0,4 m² = 1200 N. m = F / g = 1200 N : 10 N/kg = <b>120 kg</b>. Zapas herbaty na kwartał. Szef uważa, że to za mało.' }
  ]
});
}

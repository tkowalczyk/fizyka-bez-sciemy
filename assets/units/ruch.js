/* Dział 1: Ruch i siły. Karty w kolejności feedu. */
{
'use strict';
const { INK, YEL, RED, BLUE, MIETEK, ZOSKA, dummy, mark, put, arrow, tx, dim, ground, wheel, crate, flag, board, car, cart, plot, nice, fmt, clamp } = F7.kit;
const MC = MIETEK.d, ZC = ZOSKA.d;

/* rekwizyty tylko dla tego działu */
const scooter = (x, y) => `<path d="M${x - 30} ${y - 10}H${x + 22}L${x + 30} ${y - 62}M${x + 22} ${y - 62}h16" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"/>` + wheel(x - 26, y - 6, 6) + wheel(x + 28, y - 6, 6);
const bike = (x, y) => `<g transform="translate(${x} ${y})"><circle cx="-24" cy="-16" r="15" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="24" cy="-16" r="15" fill="none" stroke="${INK}" stroke-width="3"/><path d="M-24 -16L-6 -40H18L24 -16M-6 -40L0 -16H-24M14 -50L18 -40M8 -50h12M-10 -46h10" fill="none" stroke="${RED}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/></g>`;
const shop = (x, y, k = 1, rider) => put(`${rider ? put(dummy({ pose: 'sit', who: rider }), 8, -40, .78) : ''}<path d="M-40 -58H-31L-22 -18H30L38 -50H-26" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-24 -40H35M-22 -29H32" stroke="${INK}" stroke-width="2"/>${wheel(-14, -6, 6)}${wheel(26, -6, 6)}`, x, y, k);
const snow = y => `<path d="M0 ${y}H240V150H0Z" fill="#EAF6FF"/>` + ground(y);
const surf = { lod: ['Lód', .05], pan: ['Panele', .3], asf: ['Asfalt', .6] };

F7.unit('ruch', {
  topics: { A: 'Ruch i prędkość', B: 'Ruch zmienny', C: 'Siły', D: 'Zasady dynamiki' },
  cover: {
    cap: 'Prędkość, przyspieszenie, siły i trzy zasady Newtona. Mietek testuje wszystko na sobie. Ty tylko przewijasz.',
    vb: '0 0 300 250',
    fig: () => ground(240, 0, 300) + `<clipPath id="cvb"><rect width="56" height="144"/></clipPath><g transform="translate(236 96)"><rect width="56" height="144" fill="#fff"/><g clip-path="url(#cvb)">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${i * 20 - 50} 144L${i * 20 - 2} 0h10L${i * 20 - 40} 144z" fill="${INK}"/>`).join('')}</g><rect width="56" height="144" fill="none" stroke="${INK}" stroke-width="3"/></g>` +
      `<path d="M30 0V18M118 0V18" stroke="${INK}" stroke-width="2.5"/><rect x="10" y="18" width="128" height="62" rx="8" fill="${INK}"/>` + tx(22, 40, 'TEST 001', 'lab') + tx(22, 68, '64 km/h', 'labb') +
      `<path d="M30 150h56M14 172h70M36 194h50" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>` + put(dummy({ pose: 'run', ph: 1.1, fx: '!' }), 150, 240, 1.45)
  },
  cards: [
    /* ===== A: ruch i prędkość ===== */
    { type: 'law', id: 'wzory-a', topic: 'A', title: 'Ruch i prędkość',
      forms: ['v = s / t', 's = v · t', '1 m/s = 3,6 km/h', 'v<sub>śr</sub> = s<sub>całk</sub> / t<sub>całk</sub>'],
      law: 'W ruchu jednostajnym ciało w jednakowych odstępach czasu przebywa jednakowe drogi. Prędkość się nie zmienia.',
      cap: 'Dzień 214 w labie. Szef mówi, że dziś tylko biegam. Podejrzanie spokojnie.',
      fig: () => put(dummy({ pose: 'run', ph: .9 }), 60, 108, .95) },

    { type: 'sim', id: 'wyscig', topic: 'A', title: 'Wyścig na 100 m',
      cap: 'Mietek dostaje fory, bo kolano ma po ostatnim teście. Zośka nie dostaje, bo nie potrzebuje.',
      ctl: [{ k: 'vm', label: 'Mietek', min: 2, max: 10, step: .5, val: 5, u: 'm/s' }, { k: 'f', label: 'Fory Mietka', min: 0, max: 50, step: 5, val: 20, u: 'm' }, { k: 'vz', label: 'Zośka', min: 2, max: 10, step: .5, val: 7, u: 'm/s' },
        { k: 'g', type: 'seg', label: 'Wykres', opts: [['s', 'Wykres s(t)'], ['v', 'Wykres v(t)']], val: 's' }],
      go: 'Start!',
      T: v => Math.max((100 - v.f) / v.vm, 100 / v.vz),
      draw(v, t, live) {
        const tM = (100 - v.f) / v.vm, tZ = 100 / v.vz, Tm = Math.max(tM, tZ);
        const sM = Math.min(100, v.f + v.vm * t), sZ = Math.min(100, v.vz * t), X = s => 28 + s * 2.8;
        let o = `<rect x="18" y="10" width="314" height="88" rx="8" fill="#F0764A" stroke="${INK}" stroke-width="2.5"/><path d="M18 54H332" stroke="#fff" stroke-width="2"/><path d="M${X(0)} 10V98" stroke="#fff" stroke-width="3"/>`;
        for (let j = 0; j < 8; j++) o += `<rect x="${X(100)}" y="${10 + j * 11}" width="7" height="11" fill="${j % 2 ? '#fff' : INK}"/>`;
        if (v.f) o += `<path d="M${X(0)} 49H${X(v.f)}" stroke="#fff" stroke-width="2" stroke-dasharray="4 4"/>` + tx(X(0), 114, `fory ${v.f} m`, 's b');
        o += put(dummy({ pose: live && sM < 100 ? 'run' : 'stand', ph: t * v.vm * 1.7 }), X(sM) - 4, 52, .36);
        o += put(dummy({ pose: live && sZ < 100 ? 'run' : 'stand', ph: t * v.vz * 1.7, who: ZOSKA }), X(sZ) - 4, 96, .36);
        const tm = Math.max(5, Math.ceil(Tm / 5) * 5);
        const lines = v.g === 's'
          ? [{ c: MC, p: [[0, v.f], [Math.min(t, tM), sM]].concat(t > tM ? [[t, 100]] : []) }, { c: ZC, p: [[0, 0], [Math.min(t, tZ), sZ]].concat(t > tZ ? [[t, 100]] : []) }]
          : [{ c: MC, p: [[0, v.vm], [Math.min(t, tM), v.vm]] }, { c: ZC, p: [[0, v.vz], [Math.min(t, tZ), v.vz]] }];
        const P = plot({ x: 42, y: 122, w: 280, h: 96, tm, ym: v.g === 's' ? 100 : 10, xl: 't [s]', yl: v.g === 's' ? 's [m]' : 'v [m/s]', lines });
        o += P.svg;
        if (v.g === 's' && v.vz > v.vm) {
          const tx0 = v.f / (v.vz - v.vm), s0 = v.vz * tx0;
          if (s0 < 100 && t >= tx0) o += `<circle cx="${P.X(tx0)}" cy="${P.Y(s0)}" r="6" fill="${YEL}" stroke="${INK}" stroke-width="2.5"/>` + tx(P.X(tx0) + 9, P.Y(s0) + 16, 'wyprzedza', 's b');
        }
        return o;
      },
      read(v, t, done) {
        const tM = (100 - v.f) / v.vm, tZ = 100 / v.vz;
        if (!done) return `<span>Mietek ${fmt(Math.min(100, v.f + v.vm * t), 0)} m</span><span>Zośka ${fmt(Math.min(100, v.vz * t), 0)} m</span><span>t = ${fmt(t, 1)} s</span>`;
        const w = Math.abs(tM - tZ) < .05 ? 'Remis. Fotofinisz.' : tM < tZ ? 'Wygrywa Mietek. Szok.' : 'Wygrywa Zośka.';
        const ov = v.vz > v.vm ? v.vz * v.f / (v.vz - v.vm) : 999;
        return `<span class="y">${w}</span><span>Mietek ${fmt(tM, 1)} s</span><span>Zośka ${fmt(tZ, 1)} s</span>${ov < 100 ? `<span>Wyprzedzenie na ${fmt(ov, 0)} m</span>` : ''}`;
      } },

    { type: 'task', id: 'R1', topic: 'A', kind: 'num', ans: 3, unit: 'm/s', title: 'Sprint przez korytarz',
      q: 'Szef kazał Mietkowi przebiec cały korytarz laboratorium: 120 m w 40 s, cały czas tym samym tempem. Z jaką prędkością biegł?',
      nudge: 'Jak z drogi i czasu wyciągnąć, ile metrów Mietek robi w każdej sekundzie?',
      hint: 'Prędkość to droga podzielona przez czas: v = s / t.',
      sol: 'v = s / t = 120 m : 40 s = <b>3 m/s</b>. Trzy metry na każdą sekundę. Tempo spacerowe z ambicjami.',
      miss: [[4800, 'Tu wyszło mnożenie. Drogę trzeba podzielić przez czas.'], [.33, 'Odwrotnie: droga przez czas, a nie czas przez drogę.']],
      fig: () => ground(122, 10, 230) + `<path d="M20 122V84" stroke="${INK}" stroke-width="2"/>` + flag(212, 122) + put(dummy({ pose: 'run', ph: 1.2 }), 74, 122, .62) + dim(20, 212, 140, '120 m') + tx(140, 36, 't = 40 s', 'b') + tx(140, 66, 'v = ?', 'big') },

    { type: 'task', id: 'R2', topic: 'A', kind: 'num', ans: 20, unit: 'm/s', title: 'Licznik w autobusie',
      q: 'Wycieczka klasowa. Mietek siedzi z przodu, przypięty pasami, bo zawód zobowiązuje. Licznik pokazuje 72 km/h. Ile to metrów na sekundę?',
      nudge: 'Ile metrów ma kilometr i ile sekund trwa godzina?',
      hint: '1 m/s = 3,6 km/h. Z km/h na m/s: dziel przez 3,6.',
      sol: '72 km/h = 72 000 m : 3600 s = <b>20 m/s</b>. Szybciej: 72 : 3,6 = 20.',
      miss: [[259.2, 'Tu jest mnożenie przez 3,6. Z km/h na m/s się dzieli.'], [72000, 'Tyle metrów autobus robi w godzinę. Podziel jeszcze przez 3600 s.']],
      fig: () => {
        const cx = 92, cy = 112, r = 66;
        let s = `<path d="M${cx - r} ${cy}A${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
        for (let k = 0; k <= 140; k += 20) {
          const a = Math.PI * (1 - k / 140), c = Math.cos(a), sn = Math.sin(a);
          s += `<line x1="${cx + r * c}" y1="${cy - r * sn}" x2="${cx + (r - 11) * c}" y2="${cy - (r - 11) * sn}" stroke="${INK}" stroke-width="2.5"/>`;
          if (k % 40 === 0) s += tx(cx + (r - 25) * c, cy - (r - 25) * sn + 5, k, 's', 'middle');
        }
        const a = Math.PI * (1 - 72 / 140);
        return s + `<line x1="${cx}" y1="${cy}" x2="${cx + (r - 8) * Math.cos(a)}" y2="${cy - (r - 8) * Math.sin(a)}" stroke="${RED}" stroke-width="5" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="7" fill="${INK}"/>` +
          tx(cx, cy + 28, '72 km/h', 'b', 'middle') + tx(176, 72, '= ?', 'big') + tx(176, 96, 'm/s', 'b');
      } },

    { type: 'sim', id: 'kmh', topic: 'A', title: 'km/h czy m/s?',
      cap: 'Licznik mówi w km/h, fizyka woli m/s. Przesuń i zobacz, ile metrów robisz w każdej sekundzie.',
      vb: '0 0 340 272',
      ctl: [{ k: 'v', label: 'Prędkość', min: 0, max: 130, step: 1, val: 64, u: 'km/h' }],
      draw(v) {
        const X = k => 24 + k * 2.25, ms = v.v / 3.6;
        let o = tx(170, 50, `${v.v} km/h`, 'huge', 'middle') + tx(170, 88, `= ${fmt(ms, 1)} m/s`, 'big', 'middle');
        o += `<path d="M${X(0)} 144H${X(130)}M${X(0)} 190H${X(130)}" stroke="${INK}" stroke-width="2.5"/>`;
        for (let k = 0; k <= 130; k += 10) o += `<path d="M${X(k)} 144v${k % 50 ? 6 : 10}" stroke="${INK}" stroke-width="2"/>` + (k % 50 ? '' : tx(X(k), 138, k, 's', 'middle'));
        for (let m = 0; m <= 36; m += 5) o += `<path d="M${X(m * 3.6)} 190v${m % 10 ? -6 : -10}" stroke="${INK}" stroke-width="2"/>` + (m % 10 ? '' : tx(X(m * 3.6), 208, m, 's', 'middle'));
        o += tx(X(130), 136, 'km/h', 's b', 'end') + tx(X(130), 208, 'm/s', 's b', 'end');
        [[5, 'spacer', 0], [20, 'rower', 1], [44, 'Bolt', 0], [64, 'test zderzeniowy', 1], [100, 'gepard', 0]].forEach(([k, n, r]) => {
          o += `<circle cx="${X(k)}" cy="167" r="4" fill="${INK}"/>` + `<path d="M${X(k)} 171V${r ? 250 : 230}" stroke="#999" stroke-dasharray="3 3"/>` + tx(X(k) + 4, r ? 254 : 234, n, 's', k > 90 ? 'end' : 'start');
        });
        return o + `<path d="M${X(v.v)} 130V200" stroke="${RED}" stroke-width="4" stroke-linecap="round"/>` + mark(9, X(v.v), 167);
      },
      read: v => `<span class="y">${v.v} : 3,6 = ${fmt(v.v / 3.6, 2)} m/s</span><span>w 10 s: ${fmt(v.v / .36, 0)} m</span>` },

    { type: 'task', id: 'R3', topic: 'A', kind: 'num', ans: 600, unit: 'm', title: 'Hulajnoga',
      q: 'Zośka jedzie hulajnogą ze stałą prędkością 5 m/s przez 2 minuty. Jaką drogę pokona?',
      nudge: 'Czy czas w minutach pasuje do prędkości podanej w metrach na sekundę?',
      hint: 'Najpierw zamień minuty na sekundy, potem s = v · t.',
      sol: 't = 2 min = 120 s. s = v · t = 5 m/s · 120 s = <b>600 m</b>.',
      miss: [[10, 'Minuty trzeba zamienić na sekundy: 2 min = 120 s.'], [24, 'Prędkość razy czas, nie prędkość przez czas.'], [2.5, 'Prędkość razy czas, nie dzielenie.']],
      fig: () => ground(126, 10, 230) + scooter(76, 126) + put(dummy({ who: ZOSKA, pose: 'ride' }), 72, 116, .6) + arrow(130, 34, 200, 34, INK, 3) + tx(130, 24, 'v = 5 m/s', 'b') + tx(140, 72, 't = 2 min', 'b') + tx(140, 104, 's = ?', 'big') },

    { type: 'task', id: 'R4', topic: 'A', kind: 'mc', ans: 0, title: 'Dwie proste',
      opts: ['Mietek (A)', 'Zośka (B)', 'Oboje tak samo', 'Z wykresu s(t) się nie da'],
      why: [null, 'Spójrz na ten sam czas t. Kto zrobił wtedy dłuższą drogę?', 'Linie mają różne nachylenie, więc prędkości są różne.', 'Da się. Nachylenie linii na s(t) to właśnie prędkość.'],
      q: 'Wykres s(t) pokazuje bieg Mietka (A) i Zośki (B). Kto jest szybszy?',
      nudge: 'Po czym poznać szybszego biegacza, kiedy masz przed sobą jego drogę i czas?',
      hint: 'Wybierz jeden czas na osi t. Kto w tym czasie przebiegł dłuższą drogę?',
      sol: 'Linia A jest <b>bardziej stroma</b>: w tym samym czasie Mietek robi dłuższą drogę, więc jest szybszy. Raz w życiu.',
      fig: () => `<path d="M36 12V122H226" fill="none" stroke="${INK}" stroke-width="2.5"/>` + tx(42, 22, 's', 'b') + tx(222, 116, 't', 'b', 'end') + `<path d="M36 122L140 22" stroke="${MC}" stroke-width="5" stroke-linecap="round"/><path d="M36 122L216 66" stroke="${ZC}" stroke-width="5" stroke-linecap="round"/>` + tx(148, 28, 'A', 'big') + tx(208, 56, 'B', 'big') },

    { type: 'task', id: 'R5', topic: 'A', kind: 'num', ans: 2, unit: 'm/s', title: 'Sklep pod blokiem',
      q: 'Zośka idzie do sklepu pod blokiem: 300 m w 100 s. Wraca z sześciopakiem wody: 300 m w 200 s. Jaka jest jej średnia prędkość na całej trasie?',
      nudge: 'Czy Zośka szła do sklepu i z powrotem tyle samo czasu?',
      hint: 'Średnia prędkość to cała droga przez cały czas. Średniej z dwóch prędkości nie liczymy.',
      sol: 'Droga: 300 m + 300 m = 600 m. Czas: 100 s + 200 s = 300 s. v<sub>śr</sub> = 600 m : 300 s = <b>2 m/s</b>.',
      miss: [[2.25, 'To średnia z 3 m/s i 1,5 m/s. Klasyczna pułapka. Podziel całą drogę przez cały czas.'], [3, 'To tylko prędkość w drodze do sklepu.'], [1.5, 'To tylko prędkość w drodze powrotnej.']],
      fig: () => ground(128, 10, 230) + `<g transform="translate(198 128)"><path d="M-26 0V-42L0 -62L26 -42V0Z" fill="${YEL}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><rect x="-8" y="-24" width="16" height="24" fill="#fff" stroke="${INK}" stroke-width="2"/></g>` + tx(198, 56, 'sklep', 'b', 'middle') +
        put(dummy({ who: ZOSKA }), 32, 128, .55) + arrow(58, 32, 166, 32, INK, 3) + tx(112, 24, '300 m w 100 s', 's', 'middle') + arrow(166, 94, 58, 94, RED, 3) + tx(112, 86, '300 m w 200 s', 's', 'middle') },

    { type: 'task', id: 'R6', topic: 'A', kind: 'mc', ans: 1, title: 'Selfie z pociągu',
      opts: ['Względem drzew za oknem', 'Względem swojego fotela', 'Względem peronu', 'Względem Zośki, która macha z peronu'],
      why: ['Drzewa za oknem uciekają do tyłu. Odległość od nich ciągle się zmienia.', null, 'Peron zostaje z tyłu. Względem peronu Mietek jedzie, i to szybko.', 'Zośka stoi na peronie, więc dla niej Mietek odjeżdża. Machanie nic tu nie zmienia.'],
      q: 'Mietek siedzi w jadącym pociągu i robi selfie przez okno. Względem czego jest w spoczynku?',
      nudge: 'Co w tej scenie jedzie razem z Mietkiem, a co zostaje za oknem?',
      hint: 'Ruch jest względny. Od czego odległość Mietka się nie zmienia, kiedy pociąg jedzie?',
      sol: 'Mietek nie zmienia położenia <b>względem fotela</b> i całego pociągu. Względem drzew, peronu i Zośki pędzi razem z pociągiem. Dlatego zawsze mówimy, względem czego opisujemy ruch.',
      fig: () => ground(132, 0, 240) + `<rect x="8" y="38" width="170" height="78" rx="12" fill="${YEL}" stroke="${INK}" stroke-width="2.5"/>` + [20, 72, 124].map(x => `<rect x="${x}" y="50" width="42" height="32" rx="4" fill="#CFEFFF" stroke="${INK}" stroke-width="2"/>`).join('') +
        `<circle cx="93" cy="70" r="9" fill="${MIETEK.c}" stroke="${INK}" stroke-width="2"/>` + mark(4, 94, 70) + `<rect x="104" y="58" width="7" height="13" rx="2" fill="${INK}"/>` + wheel(40, 122, 10) + wheel(146, 122, 10) +
        arrow(60, 22, 140, 22, INK, 3) + `<rect x="206" y="88" width="8" height="44" fill="#8a6234"/><circle cx="210" cy="74" r="22" fill="#7DC97D" stroke="${INK}" stroke-width="2"/>` },

    { type: 'task', id: 'R7', topic: 'A', kind: 'num', ans: 4.2, unit: 's', title: 'Pięć pomiarów',
      q: 'Mietek pięć razy mierzy stoperem w telefonie, w jakim czasie Zośka przebiega 30 m: 4,1 s; 4,3 s; 4,2 s; 4,0 s; 4,4 s. Jaki jest średni wynik?',
      nudge: 'Jak z kilku różnych pomiarów zrobić jeden wynik, który mówi za wszystkie?',
      hint: 'Dodaj wszystkie wyniki i podziel przez liczbę pomiarów.',
      sol: '(4,1 + 4,3 + 4,2 + 4,0 + 4,4) s : 5 = 21,0 s : 5 = <b>4,2 s</b>. Pomiary się powtarza, bo każdy ma niepewność. Choćby przez to, jak szybko palec trafi w ekran.',
      miss: [[21, 'To suma. Podziel ją jeszcze przez 5.']],
      fig: () => `<circle cx="62" cy="82" r="44" fill="#fff" stroke="${INK}" stroke-width="5"/><rect x="55" y="28" width="14" height="10" rx="2" fill="${INK}"/><path d="M62 82L86 56" stroke="${RED}" stroke-width="4" stroke-linecap="round"/><circle cx="62" cy="82" r="5" fill="${INK}"/>` +
        ['4,1', '4,3', '4,2', '4,0', '4,4'].map((x, i) => tx(136, 34 + i * 23, `${i + 1}. ${x} s`, 'b')).join('') },

    { type: 'swipe', id: 'sw-a', topic: 'A', items: [
      { id: 'A1', t: 'Ruch zawsze opisujemy względem czegoś.', v: true, why: 'Bez punktu odniesienia „porusza się” nic nie znaczy.' },
      { id: 'A2', t: '36 km/h to 10 m/s.', v: true, why: '36 : 3,6 = 10.' },
      { id: 'A3', t: 'Prędkość średnia to średnia z prędkości na odcinkach.', v: false, why: 'Liczy się cała droga przez cały czas. Wolniejszy odcinek trwa dłużej, więc waży więcej.' },
      { id: 'A4', t: 'Na wykresie s(t) bardziej stroma linia to większa prędkość.', v: true, why: 'W tym samym czasie ciało robi dłuższą drogę.' },
      { id: 'A5', t: '1 km/h to więcej niż 1 m/s.', v: false, why: 'Odwrotnie: 1 m/s to 3,6 km/h.' }] },

    /* ===== B: ruch zmienny ===== */
    { type: 'law', id: 'wzory-b', topic: 'B', title: 'Ruch przyspieszony i opóźniony',
      forms: ['a = Δv / Δt', 'v = v₀ + a · t', 's = a · t² / 2', '[a] = m/s²'],
      law: 'W ruchu jednostajnie przyspieszonym prędkość rośnie o tyle samo w każdej sekundzie. Gdy maleje, ruch jest opóźniony. Wzór na drogę działa, gdy ciało rusza z miejsca.',
      cap: 'Przyspieszenie to nie prędkość, tylko to, jak szybko prędkość się zmienia. Mój żołądek zna różnicę. Nie mam żołądka.',
      fig: () => cart(58, 104, 1.05, MIETEK) + `<path d="M4 62h18M0 76h16M6 90h14" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` },

    { type: 'sim', id: 'wozek', topic: 'B', title: 'Wózek testowy',
      cap: 'Kropki pokazują, gdzie był wózek co sekundę. Ustaw ujemne a, żeby hamował.',
      ctl: [{ k: 'v0', label: 'Start v₀', min: 0, max: 12, step: 1, val: 0, u: 'm/s' }, { k: 'a', label: 'Przyspieszenie', min: -3, max: 3, step: .5, val: 2, u: 'm/s²' },
        { k: 'g', type: 'seg', label: 'Wykres', opts: [['v', 'Wykres v(t)'], ['s', 'Wykres s(t)']], val: 'v' }],
      go: 'Jedziemy!',
      T: v => v.a < 0 ? Math.min(5, v.v0 / -v.a) : 5,
      draw(v, t) {
        const T = v.a < 0 ? Math.min(5, v.v0 / -v.a) : 5, tt = Math.min(t, T), S = x => v.v0 * x + v.a * x * x / 2, V = x => v.v0 + v.a * x;
        const smax = Math.max(S(T), 1), k = Math.min(9, 280 / smax), X = s => 34 + s * k;
        let o = ground(84, 10, 330);
        for (let n = 1; n <= Math.floor(tt + 1e-9); n++) {
          o += `<circle cx="${X(S(n))}" cy="96" r="5" fill="${YEL}" stroke="${INK}" stroke-width="2"/>`;
          const d = S(n) - S(n - 1);
          if ((X(S(n)) - X(S(n - 1))) > 26) o += tx((X(S(n)) + X(S(n - 1))) / 2, 113, fmt(d, 1), 's', 'middle');
        }
        o += `<circle cx="${X(0)}" cy="96" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/>` + cart(X(S(tt)), 84, .62, MIETEK);
        const lines = v.g === 'v' ? [{ c: MC, p: [[0, v.v0], [tt, V(tt)]] }] : [{ c: MC, p: Array.from({ length: Math.ceil(tt * 10) + 1 }, (_, i) => { const x = Math.min(i / 10, tt); return [x, S(x)]; }) }];
        const ym = v.g === 'v' ? Math.max(1, v.v0, V(T)) : smax;
        return o + plot({ x: 42, y: 132, w: 280, h: 84, tm: 5, ym: nice(ym * 1.05 / 4) * 4, xl: 't [s]', yl: v.g === 'v' ? 'v [m/s]' : 's [m]', lines }).svg;
      },
      read(v, t, done) {
        const T = v.a < 0 ? Math.min(5, v.v0 / -v.a) : 5, tt = Math.min(t, T), S = x => v.v0 * x + v.a * x * x / 2;
        if (T <= 0 || (v.v0 === 0 && v.a === 0)) return `<span class="r">Wózek stoi. Nic go nie rusza.</span>`;
        let s = `<span>t = ${fmt(tt, 1)} s</span><span>v = ${fmt(v.v0 + v.a * tt, 1)} m/s</span><span>s = ${fmt(S(tt), 1)} m</span>`;
        if (done) s = (v.a < 0 && T < 5 ? `<span class="y">Stanął po ${fmt(T, 1)} s</span>` : `<span class="y">Drogi co sekundę: ${[1, 2, 3, 4, 5].map(n => fmt(S(n) - S(n - 1), 1)).join(' · ')} m</span>`) + s;
        return s;
      } },

    { type: 'task', id: 'Z1', topic: 'B', kind: 'num', ans: 4, unit: 'm/s²', title: 'Start z linii',
      q: 'Wózek testowy z Mietkiem rusza na sygnał i po 5 s ma prędkość 20 m/s. Jakie ma przyspieszenie?',
      nudge: 'Od jakiej prędkości wózek rusza i jak szybko ją nabiera?',
      hint: 'a = Δv / Δt: o ile wzrosła prędkość, podzielone przez czas.',
      sol: 'a = Δv / Δt = (20 m/s − 0) : 5 s = <b>4 m/s²</b>. Co sekundę prędkość rośnie o 4 m/s.',
      miss: [[100, 'Prędkość trzeba podzielić przez czas.'], [.25, 'Odwrotnie: zmiana prędkości przez czas.']],
      fig: () => ground(128, 0, 240) + cart(50, 128, .7, MIETEK) + cart(194, 128, .7, MIETEK) + `<path d="M140 76h18M136 90h16M142 104h14" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
        tx(50, 40, 'v = 0', 'b', 'middle') + tx(194, 40, '20 m/s', 'b', 'middle') + arrow(90, 24, 156, 24, INK, 2.5) + tx(123, 16, 'po 5 s', 's', 'middle') + tx(108, 140, 'a = ?', 'b', 'middle') },

    { type: 'task', id: 'Z2', topic: 'B', kind: 'num', ans: 8, unit: 'm/s', title: 'Sanki bez hamulca',
      q: 'Mietek zjeżdża na sankach z górki. Nikt go nie pytał o zdanie. Rusza z miejsca z przyspieszeniem 2 m/s². Jaką prędkość ma po 4 s?',
      nudge: 'Co przyspieszenie mówi o tym, jak prędkość sanek rośnie z każdą sekundą?',
      hint: 'Co sekundę prędkość rośnie o 2 m/s. v = a · t.',
      sol: 'v = a · t = 2 m/s² · 4 s = <b>8 m/s</b>. Prawie 29 km/h. Na sankach. Bez hamulców.',
      miss: [[16, 'To wyszła droga, a pytanie jest o prędkość: v = a · t.'], [2, 'To przyspieszenie. Pomnóż je przez czas.'], [.5, 'Pomnóż, nie dziel: v = a · t.']],
      fig: () => `<path d="M0 30L240 128V150H0Z" fill="#EAF6FF" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><g transform="translate(70 58) rotate(22)">${put(dummy({ pose: 'sit', fx: '!' }), 0, -8, .5)}<rect x="-24" y="-9" width="50" height="7" rx="3" fill="${RED}" stroke="${INK}" stroke-width="2"/><path d="M-26 2H24Q32 2 30 -8" fill="none" stroke="${INK}" stroke-width="2.5"/></g>` +
        tx(140, 22, 'v₀ = 0', 'b') + tx(140, 44, 'a = 2 m/s²', 'b') + tx(140, 66, 't = 4 s', 'b') + tx(16, 136, 'v = ?', 'big') },

    { type: 'task', id: 'Z3', topic: 'B', kind: 'num', ans: 20, unit: 'm', title: 'Droga z wykresu',
      q: 'Wykres pokazuje, jak rozpędzał się rower Zośki. Jaką drogę przejechała w tych 4 sekundach?',
      nudge: 'Jak z wykresu prędkości wyczytać drogę, skoro prędkość cały czas rośnie?',
      hint: 'Droga to pole pod wykresem v(t). Tu jest to trójkąt: podstawa razy wysokość przez 2.',
      sol: 'Pole trójkąta = 4 s · 10 m/s : 2 = <b>20 m</b>. Wzór s = a · t² / 2 da to samo, bo a = 2,5 m/s².',
      miss: [[40, 'To pole całego prostokąta. Pod wykresem jest tylko trójkąt, czyli połowa.'], [10, 'To prędkość odczytana z wykresu. Pytanie jest o drogę, czyli pole.']],
      fig: () => {
        const X = t => 46 + t * 44, Y = v => 124 - v * 9.4;
        return `<path d="M${X(0)} ${Y(0)}L${X(4)} ${Y(10)}V${Y(0)}Z" fill="${YEL}"/><path d="M46 12V124H228" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M${X(0)} ${Y(0)}L${X(4)} ${Y(10)}" stroke="${INK}" stroke-width="4" stroke-linecap="round"/><path d="M46 ${Y(10)}H${X(4)}V124" fill="none" stroke="${INK}" stroke-dasharray="4 4"/>` +
          [1, 2, 3, 4].map(i => tx(X(i), 141, i, 's', 'middle')).join('') + tx(40, Y(10) + 5, '10', 's', 'end') + tx(40, 129, '0', 's', 'end') + tx(52, 20, 'v [m/s]', 's b') + tx(228, 116, 't [s]', 's b', 'end');
      } },

    { type: 'task', id: 'Z4', topic: 'B', kind: 'mc', ans: 1, title: 'Zdjęcie co sekundę',
      opts: ['Wiersz A', 'Wiersz B', 'Wiersz C', 'Żaden'],
      why: ['W A odstępy są równe, czyli ruch jednostajny.', null, 'W C odstępy maleją. To hamowanie.', 'Jeden wiersz pasuje. Szukaj rosnących odstępów.'],
      q: 'Kropki to położenia piłki co 1 sekundę. Piłka toczy się w prawo. Który wiersz to ruch jednostajnie przyspieszony?',
      nudge: 'Co odstępy między kropkami mówią o tym, jak szybko toczy się piłka?',
      hint: 'W ruchu przyspieszonym w każdej kolejnej sekundzie ciało robi coraz dłuższą drogę.',
      sol: 'W wierszu B odstępy <b>rosną jak 1 : 3 : 5 : 7</b>, typowo dla ruchu przyspieszonego od zera. A to ruch jednostajny, C to hamowanie.',
      fig: () => [['A', [30, 78, 126, 174, 222]], ['B', [30, 42, 78, 138, 222]], ['C', [30, 114, 174, 210, 222]]].map(([n, xs], r) => {
        const y = 32 + r * 42;
        return tx(10, y + 6, n, 'b') + `<path d="M30 ${y}H226" stroke="#ccc" stroke-width="2"/>` + xs.map(x => `<circle cx="${x}" cy="${y}" r="6.5" fill="${YEL}" stroke="${INK}" stroke-width="2"/>`).join('');
      }).join('') },

    { type: 'task', id: 'Z5', topic: 'B', kind: 'num', ans: 2, unit: 'm/s', title: 'Hamowanie',
      q: 'Rowerzysta jedzie 6 m/s, widzi Mietka leżącego na ścieżce (znowu) i hamuje jednostajnie. Staje po 3 s. O ile m/s maleje jego prędkość w każdej sekundzie?',
      nudge: 'O ile spadła prędkość roweru od początku hamowania do zatrzymania?',
      hint: 'Prędkość spadła o 6 m/s w ciągu 3 s. Podziel.',
      sol: '6 m/s : 3 s = <b>2 m/s co sekundę</b>. To ruch jednostajnie opóźniony z opóźnieniem 2 m/s². Sprawdź w symulacji: v₀ = 6, a = −2.',
      miss: [[18, 'Wyszło mnożenie. Zmianę prędkości trzeba podzielić przez czas.'], [-2, 'Pytanie jest o to, o ile maleje, więc podaj liczbę dodatnią.'], [.5, 'Odwrotnie: zmiana prędkości przez czas.']],
      fig: () => ground(128, 0, 240) + bike(62, 128) + put(dummy(), 168, 124, .48, 0, 90) + tx(62, 40, '6 m/s → 0', 'b', 'middle') + tx(62, 62, 'w 3 s', 's', 'middle') + arrow(104, 100, 140, 100, RED, 3) },

    { type: 'task', id: 'Z6', topic: 'B', kind: 'mc', ans: 1, title: 'Kolejne sekundy',
      opts: ['1 : 2 : 3 : 4', '1 : 3 : 5 : 7', '1 : 4 : 9 : 16', '1 : 1 : 1 : 1'],
      why: ['Tak rośnie prędkość, a nie droga w kolejnych sekundach.', null, 'Prawie! Tak rosną drogi liczone od startu, a nie w kolejnych sekundach.', 'Tak byłoby w ruchu jednostajnym.'],
      q: 'Wózek rusza z miejsca ruchem jednostajnie przyspieszonym. Jak mają się drogi przebyte w 1., 2., 3. i 4. sekundzie?',
      nudge: 'Czym różni się droga w samej drugiej sekundzie od drogi od startu do końca drugiej sekundy?',
      hint: 'Odpal symulację „Wózek testowy” z v₀ = 0 i spójrz na drogi co sekundę.',
      sol: 'Drogi w kolejnych sekundach rosną jak <b>liczby nieparzyste: 1 : 3 : 5 : 7</b>. Drogi liczone od startu (po 1, 2, 3, 4 s) rosną jak 1 : 4 : 9 : 16. To ta pułapka obok.',
      fig: () => ground(124, 0, 240) + cart(26, 124, .5, MIETEK) + ['1.', '2.', '3.', '4.'].map((n, i) => {
        const x = 58 + i * 44;
        return `<path d="M${x} 74v14M${x + 44} 74v14" stroke="${INK}" stroke-width="2"/><path d="M${x + 3} 81H${x + 41}" stroke="${YEL}" stroke-width="7"/>` + tx(x + 22, 66, n + ' s', 's', 'middle') + tx(x + 22, 114, '?', 'big', 'middle');
      }).join('') },

    { type: 'swipe', id: 'sw-b', topic: 'B', items: [
      { id: 'B1', t: 'a = 3 m/s² znaczy, że co sekundę prędkość rośnie o 3 m/s.', v: true, why: 'Dokładnie to mówi jednostka: m/s na każdą sekundę.' },
      { id: 'B2', t: 'Ciało może mieć prędkość zero i przyspieszenie większe od zera.', v: true, why: 'Auto w chwili ruszania spod świateł: v = 0, ale już przyspiesza.' },
      { id: 'B3', t: 'Pole pod wykresem v(t) to przyspieszenie.', v: false, why: 'Pole pod v(t) to droga. Przyspieszenie to nachylenie tej linii.' },
      { id: 'B4', t: 'W ruchu jednostajnie opóźnionym prędkość maleje o tyle samo co sekundę.', v: true, why: 'Opóźnienie jest stałe, więc spadek na sekundę też.' },
      { id: 'B5', t: 'Kropki co sekundę odległe o 1 m, 3 m i 5 m to ruch jednostajny.', v: false, why: 'Odstępy rosną, więc ruch jest przyspieszony.' }] },

    /* ===== C: siły ===== */
    { type: 'law', id: 'wzory-c', topic: 'C', title: 'Siły i siła wypadkowa',
      forms: ['F<sub>w</sub> = F₁ + F₂', 'F<sub>w</sub> = F₁ − F₂', 'Q = m · g', 'g = 10 N/kg'],
      law: 'Siła ma wartość, kierunek, zwrot i punkt przyłożenia. Kilka sił można zastąpić jedną: wypadkową. Ten sam zwrot: dodajemy. Przeciwne zwroty: odejmujemy.',
      cap: 'Przeciąganie liny z Szefem to dobry sposób, żeby zrozumieć siłę wypadkową. I to, kto tu rządzi.',
      fig: () => `<path d="M40 62H120" stroke="#B5832F" stroke-width="5" stroke-linecap="round"/>` + put(dummy({ pose: 'pull' }), 30, 106, .88) },

    { type: 'sim', id: 'lina', topic: 'C', title: 'Przeciąganie liny',
      cap: 'Mietek i Zośka kontra Szef. Szefa nie widać, bo nie lubi kamer.',
      ctl: [{ k: 'f1', label: 'Mietek ←', min: 0, max: 100, step: 10, val: 40, u: 'N' }, { k: 'f2', label: 'Zośka ←', min: 0, max: 200, step: 10, val: 60, u: 'N' }, { k: 'f3', label: 'Szef →', min: 0, max: 300, step: 10, val: 150, u: 'N' }],
      go: 'Ciągnijcie!', T: () => 2,
      draw(v, t) {
        const Fw = v.f3 - v.f1 - v.f2, dx = clamp(Fw / 300 * 60 * (t / 2) ** 2, -60, 60), c = 178 + dx, k = .5;
        let o = ground(206, 0, 340) + `<path d="M178 214V194" stroke="${INK}" stroke-width="2" stroke-dasharray="4 3"/>` + tx(178, 230, 'środek', 's', 'middle');
        o += `<path d="M${40 + dx} 172H340" stroke="#B5832F" stroke-width="5" stroke-linecap="round"/>`;
        o += put(dummy({ pose: 'pull' }), 52 + dx, 206, .72) + put(dummy({ pose: 'pull', who: ZOSKA }), 112 + dx, 206, .72);
        o += `<path d="M${c} 172l-7 16h14z" fill="${RED}" stroke="${INK}" stroke-width="1.5"/>`;
        o += arrow(c, 34, c - v.f1 * k, 34, MC, 4) + tx(c - 6, 26, `Mietek ${v.f1} N`, 's b', 'end');
        o += arrow(c, 62, c - v.f2 * k, 62, ZC, 4) + tx(c - 6, 54, `Zośka ${v.f2} N`, 's b', 'end');
        o += arrow(c, 90, c + v.f3 * k, 90, INK, 4) + tx(c + 6, 82, `Szef ${v.f3} N`, 's b');
        o += Fw ? arrow(c, 128, c + Fw * k, 128, RED, 6) + tx(c + Fw * k / 2, 150, `F<tspan dy="4" font-size="10">w</tspan><tspan dy="-4"> = ${Math.abs(Fw)} N</tspan>`, 'b red', 'middle') : tx(c, 134, 'F = 0', 'b red', 'middle');
        return o + tx(336, 196, 'Szef poza kadrem', 's', 'end');
      },
      read(v) {
        const L = v.f1 + v.f2, Fw = v.f3 - L;
        return `<span>W lewo ${L} N</span><span>W prawo ${v.f3} N</span><span class="y">${Fw > 0 ? `F<sub>w</sub> = ${Fw} N w prawo. Szef wygrywa. Jak zawsze.` : Fw < 0 ? `F<sub>w</sub> = ${-Fw} N w lewo. Szef mówi, że się poślizgnął.` : 'Remis. Siły się równoważą.'}</span>`;
      } },

    { type: 'task', id: 'S1', topic: 'C', kind: 'num', ans: 50, unit: 'N', title: 'Przeprowadzka',
      q: 'Mietek pcha szafę siłą 30 N. Zośka pomaga i pcha w tę samą stronę siłą 20 N, tyle że pcha Mietka. Ile wynosi siła wypadkowa działająca na szafę?',
      nudge: 'Jak się składają siły, które pchają szafę w tę samą stronę, nawet przez Mietka?',
      hint: 'Siły o tym samym kierunku i zwrocie dodajemy.',
      sol: 'Ten sam zwrot, więc dodajemy: F<sub>w</sub> = 30 N + 20 N = <b>50 N</b>. To, że Zośka pcha przez Mietka, niczego nie zmienia. Mietek tylko trochę na tym traci.',
      miss: [[10, 'Te siły działają w tę samą stronę, więc się dodają.']],
      fig: () => ground(132, 0, 240) + `<rect x="152" y="34" width="66" height="98" rx="4" fill="#C98B4E" stroke="${INK}" stroke-width="2.5"/><path d="M185 38V128M178 84h-4M192 84h4" stroke="${INK}" stroke-width="2"/>` +
        put(dummy({ pose: 'push', who: ZOSKA }), 84, 132, .62) + put(dummy({ pose: 'push', fx: 'sweat' }), 122, 132, .62) +
        arrow(14, 24, 74, 24, MC, 3.5) + tx(80, 29, 'Mietek 30 N', 's b') + arrow(14, 46, 54, 46, ZC, 3.5) + tx(60, 51, 'Zośka 20 N', 's b') + tx(185, 24, 'F<tspan dy="4" font-size="10">w</tspan><tspan dy="-4"> = ?</tspan>', 'b', 'middle') },

    { type: 'task', id: 'S2', topic: 'C', kind: 'num', ans: 50, unit: 'N', title: 'Lina z Szefem',
      q: 'Mietek (40 N) i Zośka (60 N) ciągną linę w lewo. Szef ciągnie w prawo z siłą 150 N. Ile wynosi siła wypadkowa?',
      nudge: 'Która strona liny ciągnie mocniej, kiedy policzysz każdą osobno?',
      hint: 'Dodaj siły skierowane w lewo. Potem odejmij mniejszą sumę od większej, bo zwroty są przeciwne.',
      sol: 'W lewo: 40 N + 60 N = 100 N. W prawo: 150 N. F<sub>w</sub> = 150 N − 100 N = <b>50 N</b> w prawo. Szef wygrywa. Szef zawsze wygrywa.',
      miss: [[250, 'Zwroty są przeciwne, więc siły się odejmuje.'], [100, 'To tylko drużyna Mietka. Porównaj ją z Szefem.'], [150, 'To tylko Szef. Odejmij siły drużyny Mietka.']],
      fig: () => ground(134, 0, 240) + `<path d="M14 100H240" stroke="#B5832F" stroke-width="5" stroke-linecap="round"/>` + put(dummy({ pose: 'pull' }), 28, 134, .55) + put(dummy({ pose: 'pull', who: ZOSKA }), 76, 134, .55) +
        arrow(132, 30, 40, 30, INK, 3) + tx(136, 35, '40 N + 60 N', 's b') + arrow(134, 60, 224, 60, RED, 3) + tx(130, 65, 'Szef 150 N', 's b', 'end') + tx(236, 124, 'Szef poza kadrem', 's', 'end') },

    { type: 'task', id: 'S3', topic: 'C', kind: 'mc', ans: 1, title: 'Telefon na ławce',
      opts: ['Tyle co ciężar, w dół', 'Zero', 'Jakaś siła w górę', 'Zależy od etui'],
      why: ['Gdyby tak było, telefon spadałby przez ławkę.', null, 'Gdyby tak było, telefon by odleciał. Nie odlatuje.', 'Etui zmienia ciężar, ale nie to, że siły się równoważą.'],
      q: 'Telefon leży na ławce i ani drgnie, bo jest lekcja. Działają na niego ciężar Q i siła nacisku ławki R. Ile wynosi ich wypadkowa?',
      nudge: 'Co by się stało z telefonem, gdyby któraś z tych sił była większa?',
      hint: 'Telefon się nie rusza. Co mówi o tym I zasada dynamiki?',
      sol: 'Q i R mają równe wartości i przeciwne zwroty, więc <b>się równoważą: wypadkowa = 0</b>. Dlatego telefon leży. Etui nic tu nie zmienia, nawet to z brokatem.',
      fig: () => `<rect x="30" y="84" width="180" height="10" fill="#B98450" stroke="${INK}" stroke-width="2"/><rect x="44" y="94" width="10" height="46" fill="#B98450" stroke="${INK}" stroke-width="2"/><rect x="186" y="94" width="10" height="46" fill="#B98450" stroke="${INK}" stroke-width="2"/><rect x="94" y="72" width="56" height="12" rx="3" fill="${INK}"/>` +
        arrow(110, 78, 110, 140, RED, 4) + arrow(134, 78, 134, 16, BLUE, 4) + tx(100, 134, 'Q', 'b', 'end') + tx(144, 26, 'R', 'b') },

    { type: 'task', id: 'S4', topic: 'C', kind: 'num', ans: 750, unit: 'N', title: 'Mietek na wadze',
      q: 'Mietek staje na wadze: 75 kg, razem z czujnikami. Jaki jest jego ciężar, czyli z jaką siłą przyciąga go Ziemia?',
      nudge: 'Czym różni się to, co pokazuje waga, od siły, z jaką Ziemia ciągnie Mietka?',
      hint: 'Ciężar: Q = m · g, a g = 10 N/kg.',
      sol: 'Q = m · g = 75 kg · 10 N/kg = <b>750 N</b>. Waga pokazuje masę w kilogramach, a ciężar to siła w niutonach.',
      miss: [[75, '75 kg to masa. Ciężar to siła: pomnóż przez g.'], [7.5, 'Masę trzeba pomnożyć przez g, a nie dzielić.']],
      fig: () => `<rect x="42" y="126" width="100" height="14" rx="5" fill="#ddd" stroke="${INK}" stroke-width="2.5"/><rect x="76" y="129" width="32" height="8" rx="2" fill="#fff" stroke="${INK}"/>` + put(dummy({ fx: 'sweat' }), 92, 126, .72) + tx(156, 58, 'm = 75 kg', 'b') + tx(156, 94, 'Q = ?', 'big') },

    { type: 'task', id: 'S5', topic: 'C', kind: 'mc', ans: 2, title: 'Siła to nie liczba',
      opts: ['Tylko wartość', 'Wartość i jednostkę', 'Wartość, kierunek, zwrot i punkt przyłożenia', 'Tylko kierunek i zwrot'],
      why: ['Sama liczba nie powie, w którą stronę pchasz.', 'Jednostka to wciąż tylko liczba z dopiskiem. A strona?', null, 'A jak mocno? Wartość też się liczy.'],
      q: 'Zośka mówi: „Siła to nie tylko liczba”. Co trzeba podać, żeby opisać siłę w całości?',
      nudge: 'Gdyby trzeba było narysować tę siłę, co musiałby pokazać rysunek?',
      hint: 'Strzałka siły ma długość, leży na jakiejś prostej, wskazuje jedną stronę i gdzieś się zaczyna.',
      sol: 'Siła to wektor. Opisują ją: <b>wartość</b> (długość strzałki), <b>kierunek</b> (prosta, na której leży), <b>zwrot</b> (grot) i <b>punkt przyłożenia</b> (początek strzałki).',
      fig: () => ground(122, 0, 240) + crate(36, 66, 70, 56) + `<circle cx="106" cy="94" r="5.5" fill="${RED}" stroke="${INK}" stroke-width="1.5"/>` + arrow(106, 94, 212, 94, INK, 4) + tx(159, 82, 'F = 20 N', 'b', 'middle') },

    { type: 'task', id: 'S6', topic: 'C', kind: 'num', ans: 400, unit: 'N', title: 'Auto Szefa',
      q: 'Auto Szefa znowu nie odpaliło. Mietek i Zośka pchają je siłami 300 N i 250 N do przodu. Opory ruchu działają do tyłu: 150 N. Ile wynosi siła wypadkowa?',
      nudge: 'Które siły pomagają ruszyć auto, a która mu przeszkadza?',
      hint: 'Dodaj siły skierowane do przodu, potem odejmij tę skierowaną do tyłu.',
      sol: 'Do przodu: 300 N + 250 N = 550 N. Do tyłu: 150 N. F<sub>w</sub> = 550 N − 150 N = <b>400 N</b> do przodu.',
      miss: [[700, 'Opory działają do tyłu, więc trzeba je odjąć.'], [550, 'A opory ruchu? Też się liczą.'], [100, 'Siły do przodu się dodają, nie odejmują.']],
      fig: () => ground(128, 0, 240) + car(172, 128, '#9A9A9A', 1.05) + put(dummy({ pose: 'push' }), 106, 128, .6) + put(dummy({ pose: 'push', who: ZOSKA }), 72, 128, .6) +
        arrow(14, 30, 76, 30, INK, 3.5) + tx(82, 35, '300 N + 250 N', 's b') + arrow(228, 62, 188, 62, RED, 3.5) + tx(228, 52, 'opór 150 N', 's b', 'end') },

    { type: 'swipe', id: 'sw-c', topic: 'C', items: [
      { id: 'C1', t: 'Masa i ciężar to to samo, tylko inaczej nazwane.', v: false, why: 'Masę mierzymy w kg, a ciężar to siła w niutonach: Q = m · g.' },
      { id: 'C2', t: 'Na Księżycu Mietek miałby mniejszy ciężar, ale tę samą masę.', v: true, why: 'Księżyc przyciąga słabiej, a ilość Mietka w Mietku się nie zmienia.' },
      { id: 'C3', t: 'Dwie siły po 5 N mogą dać wypadkową 0 N.', v: true, why: 'Wystarczy, że mają przeciwne zwroty.' },
      { id: 'C4', t: 'Siłę mierzymy siłomierzem, w niutonach.', v: true, why: 'Siłomierz to sprężyna ze skalą w N.' },
      { id: 'C5', t: 'Wypadkowa dwóch sił jest zawsze większa od każdej z nich.', v: false, why: 'Przy przeciwnych zwrotach wychodzi różnica, czyli mniej.' }] },

    /* ===== D: zasady dynamiki ===== */
    { type: 'law', id: 'wzory-d', topic: 'D', title: 'Trzy zasady dynamiki',
      forms: ['a = F<sub>w</sub> / m', 'F<sub>w</sub> = m · a', '1 N = 1 kg · m/s²', 'F<sub>AB</sub> = −F<sub>BA</sub>'],
      law: 'I: gdy wypadkowa jest zerowa, ciało stoi albo jedzie jednostajnie. II: wypadkowa siła daje przyspieszenie a = F / m. III: gdy A działa na B, to B działa na A tak samo mocno, w przeciwną stronę.',
      cap: 'Newton napisał trzy zasady. Ja przetestowałem wszystkie na sobie. Polecam czytać.',
      fig: () => put(dummy({ pose: 'sit', fx: 'dizzy' }), 52, 104, .95) },

    { type: 'sim', id: 'tarcie', topic: 'D', title: 'II zasada i tarcie',
      cap: 'Mietek pcha skrzynię ze sprzętem. Tarcie gra zawsze przeciwko niemu.',
      ctl: [{ k: 'F', label: 'Siła pchania', min: 0, max: 200, step: 10, val: 80, u: 'N' }, { k: 'm', label: 'Masa skrzyni', min: 10, max: 60, step: 5, val: 20, u: 'kg' },
        { k: 'p', type: 'seg', label: 'Podłoże', reset: true, opts: Object.entries(surf).map(([k, s]) => [k, s[0]]), val: 'pan' }],
      go: 'Pchaj!', T: () => 3,
      draw(v, t) {
        const mu = surf[v.p][1], T = mu * v.m * 10, Fw = Math.max(0, v.F - T), a = Fw / v.m, s = a * t * t / 2, k = Math.min(16, 170 / Math.max(a * 4.5, 1)), x = 104 + k * s;
        const fl = { lod: `<rect x="0" y="184" width="340" height="46" fill="#D9F1FF"/><path d="M30 200l30-8M140 214l40-10M250 198l30-8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
          pan: `<rect x="0" y="184" width="340" height="46" fill="#E8C08A"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M${i * 56 - 10} 184v46M${i * 56 + 18} 207v23" stroke="#B07A3A" stroke-width="2"/>`).join('') + `<path d="M0 207H340" stroke="#B07A3A" stroke-width="2"/>`,
          asf: `<rect x="0" y="184" width="340" height="46" fill="#5B5B5B"/>` + Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 47) % 340}" cy="${190 + (i * 13) % 36}" r="1.6" fill="#aaa"/>`).join('') }[v.p];
        let o = fl + `<path d="M0 184H340" stroke="${INK}" stroke-width="3"/>` + crate(x, 120, 64, 64, `${v.m} kg`) + put(dummy({ pose: 'push', fx: v.F > 0 && Fw === 0 ? 'sweat' : '' }), x - 32, 184, .78);
        if (v.F) o += arrow(x + 32, 100, x + 32 + v.F * .45, 100, INK, 4) + tx(x + 34, 90, `F = ${v.F} N`, 's b');
        if (T && (v.F || t)) o += arrow(x + 32, 196, x + 32 - Math.min(T, v.F || T) * .45, 196, RED, 4) + tx(x + 30 - Math.min(T, v.F || T) * .45, 222, `T = ${fmt(Math.min(T, v.F || T), 0)} N`, 's b red');
        return o;
      },
      read(v, t, done) {
        const mu = surf[v.p][1], T = mu * v.m * 10, Fw = v.F - T, a = Fw / v.m;
        if (Fw <= 0) return `<span>T = μ · m · g = ${fmt(T, 0)} N</span><span class="r">Tarcie wygrywa. Skrzynia ani drgnie.</span>`;
        return `<span>T = ${fmt(T, 0)} N</span><span>F<sub>w</sub> = ${fmt(Fw, 0)} N</span><span class="y">a = ${fmt(a, 2)} m/s²</span>${done ? `<span>po 3 s: v = ${fmt(a * 3, 1)} m/s</span>` : ''}`;
      } },

    { type: 'task', id: 'D1', topic: 'D', kind: 'num', ans: 5, unit: 'm/s²', title: 'Pusty wózek',
      q: 'Zośka popycha pusty wózek sklepowy o masie 4 kg. Wypadkowa siła wynosi 20 N. Jakie przyspieszenie dostaje wózek?',
      nudge: 'Które prawo mówi, jak siła i masa decydują o przyspieszeniu?',
      hint: 'II zasada dynamiki: a = F / m.',
      sol: 'a = F / m = 20 N : 4 kg = <b>5 m/s²</b>.',
      miss: [[80, 'Siłę trzeba podzielić przez masę.'], [.2, 'Odwrotnie: siła przez masę.']],
      fig: () => ground(128, 0, 240) + shop(110, 128) + tx(118, 98, '4 kg', 'b', 'middle') + arrow(156, 84, 222, 84, INK, 4) + tx(190, 72, 'F = 20 N', 's b', 'middle') + tx(16, 42, 'a = ?', 'big') },

    { type: 'task', id: 'D2', topic: 'D', kind: 'num', ans: 30, unit: 'N', title: 'Mietek w wózku',
      q: 'Zośka pcha wózek sklepowy, w którym siedzi Mietek. Razem mają 100 kg. Jaka siła wypadkowa nada im przyspieszenie 0,3 m/s²?',
      nudge: 'Jak z drugiej zasady dynamiki dostać siłę, kiedy masz już masę i przyspieszenie?',
      hint: 'Przekształć II zasadę: F = m · a.',
      sol: 'F = m · a = 100 kg · 0,3 m/s² = <b>30 N</b>.',
      miss: [[333.33, 'Masę trzeba pomnożyć przez przyspieszenie, a nie dzielić.'], [.003, 'Mnożymy: F = m · a.']],
      fig: () => ground(130, 0, 240) + shop(142, 130, 1, MIETEK) + put(dummy({ pose: 'push', who: ZOSKA }), 70, 130, .62) + tx(232, 30, 'm = 100 kg', 's b', 'end') + tx(232, 50, 'a = 0,3 m/s²', 's b', 'end') + tx(12, 36, 'F = ?', 'big') },

    { type: 'task', id: 'D3', topic: 'D', kind: 'mc', ans: 1, title: 'Autobus hamuje',
      opts: ['Autobus pcha ich do przodu', 'Bezwładność: ich ciała chcą jechać dalej z tą samą prędkością', 'Działa na nich siła ciężkości', 'Hamulce ciągną ich do przodu'],
      why: ['Autobus zwalnia. Nic nie pcha pasażerów do przodu.', null, 'Ciężar działa w dół, a nie do przodu.', 'Hamulce działają na koła, nie na pasażerów.'],
      q: 'Autobus ostro hamuje i wszyscy lecą do przodu. Mietek leci najdalej, bo nie trzymał się poręczy. Robi to zawodowo. Dlaczego pasażerowie lecą do przodu?',
      nudge: 'Co dzieje się z prędkością autobusu, a co z prędkością pasażerów w chwili hamowania?',
      hint: 'Pomyśl o I zasadzie dynamiki. Co robi ciało, którego nic nie zatrzymuje?',
      sol: 'To <b>bezwładność</b>. Autobus zwalnia, a ciała pasażerów dalej „chcą” jechać z tą samą prędkością, aż zatrzyma je pas, poręcz albo siedzenie z przodu. Żadna siła nie pcha ich do przodu.',
      fig: () => ground(134, 0, 240) + `<rect x="14" y="36" width="204" height="80" rx="14" fill="${YEL}" stroke="${INK}" stroke-width="2.5"/>` + [26, 74, 122].map(x => `<rect x="${x}" y="48" width="40" height="32" rx="4" fill="#CFEFFF" stroke="${INK}" stroke-width="2"/>`).join('') +
        `<rect x="174" y="48" width="30" height="58" rx="4" fill="#CFEFFF" stroke="${INK}" stroke-width="2"/>` + [40, 88, 136].map(x => `<path d="M${x} 80L${x + 9} 64" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="${x + 13}" cy="59" r="7" fill="${MIETEK.c}" stroke="${INK}" stroke-width="2"/>`).join('') +
        wheel(54, 120, 12) + wheel(180, 120, 12) + tx(16, 24, 'Ostre hamowanie', 's b') },

    { type: 'sim', id: 'deski', topic: 'D', title: 'III zasada: deskorolki',
      cap: 'Mietek i Zośka stoją na deskach i odpychają się dłońmi. Kto odjedzie szybciej?',
      ctl: [{ k: 'mm', label: 'Mietek z deską', min: 40, max: 100, step: 5, val: 80, u: 'kg' }, { k: 'mz', label: 'Zośka z deską', min: 30, max: 90, step: 5, val: 50, u: 'kg' }, { k: 'F', label: 'Siła odpychania', min: 50, max: 300, step: 25, val: 200, u: 'N' }],
      go: 'Odepchnijcie się!', T: () => 3,
      draw(v, t) {
        const p = .5, aM = v.F / v.mm, aZ = v.F / v.mz, S = (a, x) => x < p ? a * x * x / 2 : a * p * p / 2 + a * p * (x - p);
        const k = Math.min(40, 132 / Math.max(S(aM, 3), S(aZ, 3), .1)), xm = 136 - k * S(aM, t), xz = 204 + k * S(aZ, t), touch = t < p;
        let o = ground(196, 0, 340) + board(xm, 196, 56) + board(xz, 196, 56);
        o += put(dummy({ pose: touch ? 'push' : 'skate' }), xm, 188, .62) + put(dummy({ pose: touch ? 'push' : 'skate', who: ZOSKA }), xz, 188, .62, 1);
        if (touch) o += arrow(162, 58, 162 - v.F * .25, 58, RED, 4) + tx(158, 46, `F = ${v.F} N`, 's b red', 'end') + arrow(178, 58, 178 + v.F * .25, 58, RED, 4) + tx(182, 46, `F = ${v.F} N`, 's b red');
        else { const vM = aM * p, vZ = aZ * p; o += arrow(xm, 70, xm - vM * 26, 70, MC, 4) + tx(xm, 56, `${fmt(vM, 2)} m/s`, 's b', 'middle') + arrow(xz, 70, xz + vZ * 26, 70, ZC, 4) + tx(xz, 56, `${fmt(vZ, 2)} m/s`, 's b', 'middle'); }
        return o;
      },
      read(v, t, done) {
        const aM = v.F / v.mm, aZ = v.F / v.mz;
        return `<span>a Mietka = ${fmt(aM, 2)} m/s²</span><span>a Zośki = ${fmt(aZ, 2)} m/s²</span>${done ? `<span class="y">Siły równe, przyspieszenia nie. Lżejszy odjeżdża szybciej.</span>` : ''}`;
      } },

    { type: 'task', id: 'D4', topic: 'D', kind: 'mc', ans: 2, title: 'Akcja i reakcja',
      opts: ['Mietek działa większą siłą, bo jest cięższy', 'Zośka działa większą siłą', 'Siły mają równe wartości i przeciwne zwroty', 'Siły się równoważą, więc nikt nie odjedzie'],
      why: ['III zasada nie patrzy na masę. Siły są równe.', 'III zasada mówi: równe wartości.', null, 'Te siły działają na różne ciała, więc się nie równoważą. Oboje odjadą.'],
      q: 'Mietek (75 kg) i Zośka (50 kg) stoją na deskorolkach i odpychają się od siebie. Co wiadomo o siłach, którymi działają na siebie nawzajem?',
      nudge: 'Kto na kogo działa, kiedy dwie osoby odpychają się od siebie?',
      hint: 'III zasada dynamiki: akcja i reakcja. Czy zależy od masy?',
      sol: 'Siły wzajemnego oddziaływania mają <b>równe wartości i przeciwne zwroty</b>. Nie równoważą się, bo działają na różne ciała. Zośka odjedzie szybciej, bo ma mniejszą masę.',
      fig: () => ground(134, 0, 240) + board(90, 134, 56) + put(dummy({ pose: 'push' }), 92, 126, .6) + board(152, 134, 56) + put(dummy({ pose: 'push', who: ZOSKA }), 150, 126, .6, 1) + tx(80, 20, '75 kg', 'b', 'middle') + tx(162, 20, '50 kg', 'b', 'middle') },

    { type: 'task', id: 'D5', topic: 'D', kind: 'num', ans: 3, unit: 'm/s²', title: 'Skuter i sanki',
      q: 'Skuter śnieżny ciągnie sanki z Mietkiem (razem 100 kg) siłą 500 N. Tarcie działa w przeciwną stronę: 200 N. Jakie przyspieszenie mają sanki?',
      nudge: 'Która siła naprawdę rozpędza sanki, skoro tarcie ciągnie w drugą stronę?',
      hint: 'Najpierw siła wypadkowa: F<sub>w</sub> = F − T. Potem a = F<sub>w</sub> / m.',
      sol: 'F<sub>w</sub> = 500 N − 200 N = 300 N. a = F<sub>w</sub> / m = 300 N : 100 kg = <b>3 m/s²</b>.',
      miss: [[5, 'Gdzie tarcie? Do II zasady bierzemy siłę wypadkową.'], [7, 'Tarcie działa przeciwnie do ciągu, więc je odejmujemy.']],
      fig: () => snow(120) + put(dummy({ pose: 'sit', fx: '!' }), 46, 104, .52) + `<rect x="16" y="98" width="64" height="7" rx="3" fill="${RED}" stroke="${INK}" stroke-width="2"/><path d="M12 112H78Q88 112 86 100M22 105v7M72 105v7" fill="none" stroke="${INK}" stroke-width="2.5"/><path d="M86 102L150 96" stroke="${INK}" stroke-width="2"/>` +
        `<path d="M148 104h62l14-10v-16h-30l-12-16h-22z" fill="${BLUE}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M144 118H232" stroke="${INK}" stroke-width="3"/>` +
        arrow(96, 74, 150, 74, INK, 3.5) + tx(96, 64, '500 N', 's b') + arrow(48, 136, 8, 136, RED, 3.5) + tx(54, 141, 'T = 200 N', 's b') + tx(12, 30, 'm = 100 kg', 's b') },

    { type: 'task', id: 'D6', topic: 'D', kind: 'mc', ans: 1, title: 'Spadochron',
      opts: ['Spada coraz szybciej', 'Opada ze stałą prędkością', 'Zatrzymuje się w powietrzu', 'Zaczyna lecieć w górę'],
      why: ['Przyspieszałby, gdyby ciężar był większy od oporu. Tu się równoważą.', null, 'Równowaga sił nie zatrzymuje ruchu. Patrz: I zasada.', 'Do tego opór musiałby być większy od ciężaru.'],
      q: 'Mietek skacze ze spadochronem. Testowo, rzecz jasna. Opór powietrza zrównał się z jego ciężarem. Jak się teraz porusza?',
      nudge: 'Skoro opór i ciężar są równe, co jeszcze może się dziać z prędkością Mietka?',
      hint: 'Siły się równoważą, więc wypadkowa = 0. Co mówi I zasada o ciele, które już się porusza?',
      sol: 'Wypadkowa jest zerowa, więc Mietek <b>opada ruchem jednostajnym</b>, z prędkością, którą już ma. Równowaga sił nie zatrzymuje ciała, tylko nie zmienia jego prędkości.',
      fig: () => `<path d="M60 50Q120 -6 180 50Q150 38 120 50Q90 38 60 50Z" fill="${RED}" stroke="${INK}" stroke-width="2.5"/><path d="M62 50L112 90M178 50L128 90M120 50V88" stroke="${INK}" stroke-width="1.5"/>` + put(dummy({ pose: 'fly' }), 120, 144, .5) +
        arrow(204, 90, 204, 40, BLUE, 4) + tx(212, 54, 'opór', 'b') + arrow(204, 90, 204, 140, RED, 4) + tx(212, 134, 'Q', 'b') },

    { type: 'swipe', id: 'sw-d', topic: 'D', items: [
      { id: 'D1s', t: 'Gdy wypadkowa siła jest zerowa, ciało musi stać.', v: false, why: 'Może też jechać ze stałą prędkością. To I zasada.' },
      { id: 'D2s', t: 'Ta sama siła da pustemu wózkowi większe przyspieszenie niż pełnemu.', v: true, why: 'a = F / m. Mniejsza masa, większe przyspieszenie.' },
      { id: 'D3s', t: 'Kiedy skaczesz z łódki na pomost, łódka odpływa do tyłu.', v: true, why: 'Odpychasz łódkę, a ona odpycha ciebie. III zasada.' },
      { id: 'D4s', t: 'Najlepiej by było, gdyby tarcia w ogóle nie było.', v: false, why: 'Bez tarcia nie zrobisz kroku, nie zahamujesz i nie zawiążesz butów.' },
      { id: 'D5s', t: '1 N to siła, która masie 1 kg daje przyspieszenie 1 m/s².', v: true, why: 'Z II zasady: F = m · a = 1 kg · 1 m/s².' }] }
  ],
  /* Sprawdzian: jeden wariant na zadanie (of = id zadania), ta sama fizyka, inne liczby, inne słowa */
  variants: [
    { of: 'R1', ans: 6, unit: 'm/s', calc: () => 360 / 60,
      q: 'Rowerzystka jedzie równym tempem ścieżką nad rzeką. Odcinek 360 m pokonuje w 60 s. Ile wynosi jej prędkość?',
      sol: 'v = s / t = 360 m : 60 s = <b>6 m/s</b>. Mietek próbował biec obok. Wytrzymał do pierwszej ławki.' },
    { of: 'R2', ans: 30, unit: 'm/s', calc: () => 108 * 1000 / 3600,
      q: 'Pociąg z wycieczką szkolną jedzie przez pola. Wyświetlacz w wagonie pokazuje 108 km/h. Mietek jedzie w wagonie bagażowym, bo tak wyszło taniej. Podaj tę prędkość w m/s.',
      sol: '108 km/h = 108 000 m : 3600 s = <b>30 m/s</b>. Na skróty: 108 : 3,6 = 30. Trzydzieści metrów co sekundę. Mietek w bagażowym nic z tego nie widzi.' },
    { of: 'R3', ans: 360, unit: 'm', calc: () => 1.5 * (4 * 60),
      q: 'Mietek wraca z serwisu na piechotę. Idzie równym tempem 1,5 m/s i dociera do labu po 4 minutach. Jak długa jest ta trasa?',
      sol: 't = 4 min = 240 s. s = v · t = 1,5 m/s · 240 s = <b>360 m</b>. Serwis jest blisko. To dobrze, bo Mietek bywa tam co tydzień.' },
    { of: 'R4', ans: 1, opts: ['Czerwony', 'Niebieski', 'Równie szybko, bo oba startują z zera', 'Z wykresu drogi tego nie wiadomo'],
      q: 'Dwa identyczne wózki, czerwony i niebieski, jadą ruchem jednostajnym. Na wykresie s(t) obie proste wychodzą z zera, ale prosta niebieskiego wznosi się bardziej stromo. Który wózek jest szybszy?',
      sol: 'Bardziej stroma prosta na s(t) to większa prędkość: w tym samym czasie wózek robi dłuższą drogę. Szybszy jest <b>niebieski</b>. Wspólny start nic nie mówi o tempie.' },
    { of: 'R5', ans: 4, unit: 'm/s', calc: () => (600 + 600) / (200 + 100),
      q: 'Trener wjeżdża rowerem na wzgórze drogą o długości 600 m i zajmuje mu to 200 s. Zjazd tą samą drogą trwa 100 s. Oblicz średnią prędkość dla całej przejażdżki, w górę i w dół.',
      sol: 'Droga: 600 m + 600 m = 1200 m. Czas: 200 s + 100 s = 300 s. v<sub>śr</sub> = 1200 m : 300 s = <b>4 m/s</b>. Nie 4,5 m/s: pod górę trener jedzie dłużej, więc ten odcinek waży więcej.' },
    { of: 'R6', ans: 3, opts: ['Względem witryn, które nagrywa', 'Względem podłogi galerii', 'Względem Mietka czekającego na dole', 'Względem stopnia, na którym stoi'],
      q: 'Zośka jedzie ruchomymi schodami w galerii handlowej. Stoi na jednym stopniu i nagrywa telefonem witryny sklepów. Względem czego Zośka pozostaje w spoczynku?',
      sol: 'Zośka jedzie razem ze stopniem, więc <b>względem stopnia</b> nie zmienia położenia. Witryny, podłoga i Mietek stoją w miejscu, a względem nich Zośka jedzie.' },
    { of: 'R7', ans: 2.5, unit: 's', calc: () => (2.6 + 2.4 + 2.7 + 2.5 + 2.3) / 5,
      q: 'Zośka mierzy telefonem, ile trwa zjazd wózka z Mietkiem po rampie. Wyniki pięciu prób, w sekundach: 2,6; 2,4; 2,7; 2,5; 2,3. Podaj średni czas zjazdu.',
      sol: '(2,6 + 2,4 + 2,7 + 2,5 + 2,3) s : 5 = 12,5 s : 5 = <b>2,5 s</b>. Każda próba wychodzi trochę inaczej, więc liczy się średnia. Mietek zjechał pięć razy. Dla nauki.' },
    { of: 'Z1', ans: 1.5, unit: 'm/s²', calc: () => (6 - 0) / 4,
      q: 'Zośka czeka z rowerem na starcie wyścigu. Gdy pada sygnał, rusza z miejsca i 4 s później jedzie już 6 m/s. Ile wynosi jej przyspieszenie?',
      sol: 'a = Δv / Δt = (6 m/s − 0) : 4 s = <b>1,5 m/s²</b>. Każda sekunda dokłada jej 1,5 m/s. Mietek startował obok. Nadal startuje.' },
    { of: 'Z2', ans: 9, unit: 'm/s', calc: () => 1.5 * 6,
      q: 'Ktoś nie zaciągnął hamulca w wózku testowym. Wózek z Mietkiem stał, a teraz toczy się po pochylni z przyspieszeniem 1,5 m/s². Jaka będzie jego prędkość po 6 s?',
      sol: 'v = a · t = 1,5 m/s² · 6 s = <b>9 m/s</b>. To ponad 32 km/h. Mietek przyjął to ze spokojem. Innego nie ma.' },
    { of: 'Z3', ans: 36, unit: 'm', calc: () => 6 * 12 / 2,
      q: 'Auto rusza spod świateł. Jego wykres v(t) to prosta: zaczyna się w zerze, a po 6 s dochodzi do 12 m/s. Ile metrów auto przejechało przez te 6 s?',
      sol: 'Droga to pole pod wykresem v(t), tu pole trójkąta: 6 s · 12 m/s : 2 = <b>36 m</b>. Wzór s = a · t² / 2 z a = 2 m/s² daje to samo.' },
    { of: 'Z4', ans: 2, opts: ['Przejazd A', 'Przejazd B', 'Przejazd C', 'Żaden z nich'],
      q: 'Zośka nagrywa trzy przejazdy wózka i co 1 s zaznacza, gdzie jest. Drogi między kolejnymi znacznikami: A: 9 m, 6 m, 3 m; B: 5 m, 5 m, 5 m; C: 2 m, 6 m, 10 m. Który przejazd to ruch jednostajnie przyspieszony?',
      sol: 'W przejeździe C wózek co sekundę robi dłuższą drogę, i to o tyle samo więcej: 2, 6, 10 m, czyli jak 1 : 3 : 5. To <b>przejazd C</b>. B to ruch jednostajny, A to hamowanie.' },
    { of: 'Z5', ans: 2.5, unit: 'm/s', calc: () => (10 - 0) / 4,
      q: 'Samochód ma prędkość 10 m/s, gdy na jezdnię wychodzi Mietek (to część testu). Kierowca hamuje równomiernie i auto zatrzymuje się po 4 s. Ile m/s traci co sekundę?',
      sol: '10 m/s : 4 s = <b>2,5 m/s co sekundę</b>. To ruch jednostajnie opóźniony z opóźnieniem 2,5 m/s². Mietek nawet nie drgnął. Zawodowiec.' },
    { of: 'Z6', ans: 2, opts: ['3 m', '9 m', '5 m', '1 m'],
      q: 'Sanki z Mietkiem ruszają z miejsca i zjeżdżają z górki ze stałym przyspieszeniem. W 1. sekundzie przejeżdżają 1 m. Ile przejadą w samej 3. sekundzie?',
      sol: 'Od startu drogi w kolejnych sekundach rosną jak liczby nieparzyste: 1 : 3 : 5. W 3. sekundzie: 5 · 1 m = <b>5 m</b>. 9 m to droga od startu do końca 3. sekundy.' },
    { of: 'S1', ans: 80, unit: 'N', calc: () => 35 + 45,
      q: 'Zośka i sąsiad ciągną sanki z Mietkiem po płaskim śniegu. Oboje ciągną do przodu: Zośka siłą 35 N, sąsiad siłą 45 N. Jaka jest wypadkowa tych dwóch sił?',
      sol: 'Obie siły mają ten sam zwrot, więc się dodają: F<sub>w</sub> = 35 N + 45 N = <b>80 N</b>. Mietek jedzie i nic nie robi. Wreszcie praca marzeń.' },
    { of: 'S2', ans: 40, unit: 'N', calc: () => 200 - (70 + 90),
      q: 'Przeciąganie liny na WF-ie. Z lewej ciągną Zośka (70 N) i ktoś z klasy (90 N). Z prawej sam Mietek: 200 N, bo w serwisie wzmocnili mu ramiona. Ile wynosi wypadkowa?',
      sol: 'W lewo: 70 N + 90 N = 160 N. W prawo: 200 N. F<sub>w</sub> = 200 N − 160 N = <b>40 N</b> w prawo. Pierwsza wygrana Mietka. Szef akurat był na urlopie.' },
    { of: 'S3', ans: 3, opts: ['Równa ciężarowi kubka, skierowana w dół', 'Skierowana w górę, bo blat podpiera kubek', 'Zależy, ile herbaty jest w kubku', 'Równa zeru'],
      q: 'Kubek z herbatą Szefa stoi na biurku i ani drgnie. Ziemia przyciąga go w dół, a blat pcha go w górę. Ile wynosi wypadkowa tych dwóch sił?',
      sol: 'Kubek stoi, więc ciężar i nacisk blatu mają równe wartości i przeciwne zwroty. <b>Wypadkowa = 0</b>. Więcej herbaty to większy ciężar, ale blat pcha wtedy mocniej.' },
    { of: 'S4', ans: 70, unit: 'N', calc: () => 7 * 10,
      q: 'W poniedziałek plecak Zośki ma masę 7 kg: matma, fizyka i strój na WF. Jaki jest ciężar plecaka? Przyjmij g = 10 N/kg.',
      sol: 'Q = m · g = 7 kg · 10 N/kg = <b>70 N</b>. Masę plecaka podajemy w kilogramach, ciężar w niutonach. Plecy czują jedno i drugie.' },
    { of: 'S5', ans: 1, opts: ['Niczego, wartość z jednostką wystarczy', 'Kierunku, zwrotu i punktu przyłożenia', 'Masy skrzyni i czasu pchania', 'Tylko strony, w którą pchał'],
      q: 'Mietek melduje: „Pchnąłem skrzynię siłą 40 N”. Zośka mówi, że to niepełny opis siły. Czego w nim brakuje?',
      sol: 'Siła to wektor, a 40 N to tylko jej wartość. Brakuje <b>kierunku, zwrotu i punktu przyłożenia</b>: na jakiej prostej działa, w którą stronę i gdzie Mietek przyłożył ręce.' },
    { of: 'S6', ans: 100, unit: 'N', calc: () => (90 + 60) - 50,
      q: 'Mietek i Zośka płyną kajakiem. Oboje wiosłują do przodu: Mietek z siłą 90 N, Zośka 60 N. Woda hamuje kajak siłą oporu 50 N. Ile wynosi wypadkowa siła?',
      sol: 'Do przodu: 90 N + 60 N = 150 N. Do tyłu: 50 N. F<sub>w</sub> = 150 N − 50 N = <b>100 N</b> do przodu. Mietek wiosłuje dzielnie. Kapok dostał dopiero wczoraj.' },
    { of: 'D1', ans: 3, unit: 'm/s²', calc: () => 15 / 5,
      q: 'Sąsiad ciągnie po lodzie puste sanki. Sanki mają masę 5 kg, a wypadkowa wszystkich działających na nie sił to 15 N w przód. Ile wynosi przyspieszenie sanek?',
      sol: 'a = F / m = 15 N : 5 kg = <b>3 m/s²</b>. Puste sanki ruszają chętnie. Z Mietkiem na pokładzie byłoby gorzej.' },
    { of: 'D2', ans: 56, unit: 'N', calc: () => 70 * 0.8,
      q: 'Zośka rusza rowerem z koszykiem pełnym zakupów. Zośka, rower i zakupy to razem 70 kg. Ile musi wynosić siła wypadkowa, żeby nadać im przyspieszenie 0,8 m/s²?',
      sol: 'F = m · a = 70 kg · 0,8 m/s² = <b>56 N</b>. Zakupy ruszają razem z Zośką. Jajka też, na razie.' },
    { of: 'D3', ans: 3, opts: ['Tramwaj odpycha ich do tyłu', 'Ciężar ściąga ich do tyłu', 'Silnik ciągnie ich w tył', 'Bezwładność: ciała chcą pozostać w spoczynku'],
      q: 'Tramwaj gwałtownie rusza z przystanku. Stojący pasażerowie przechylają się do tyłu, a Mietek, który niczego się nie trzymał, siada na podłodze. Dlaczego pasażerów odchyla do tyłu?',
      sol: 'To <b>bezwładność</b>. Tramwaj rusza, a ciała pasażerów „chcą” dalej stać w miejscu, więc zostają w tyle, aż pociągnie je podłoga, poręcz albo uchwyt. Nic nie pcha ich do tyłu.' },
    { of: 'D4', ans: 0, opts: ['Żadna, obie mają tę samą wartość', 'Siła Szefa, bo ma większą masę', 'Siła Zośki, bo to ona się rozpędziła', 'Nie da się tego ocenić bez prędkości'],
      q: 'Zośka (50 kg) jedzie na łyżwach i wpada na Szefa (90 kg), który stoi z herbatą. Która siła jest większa: ta, którą Zośka działa na Szefa, czy ta, którą Szef działa na Zośkę?',
      sol: 'III zasada dynamiki: <b>obie siły mają równe wartości</b> i przeciwne zwroty. Masa decyduje o skutkach, nie o sile: Zośka odbije się mocniej. Szef nie wylał herbaty. Oczywiście.' },
    { of: 'D5', ans: 1, unit: 'm/s²', calc: () => (1500 - 300) / 1200,
      q: 'Auto Szefa znów nie odpaliło i jedzie na holu. Razem z Szefem ma masę 1200 kg. Lina ciągnie je do przodu siłą 1500 N, a opory ruchu działają do tyłu: 300 N. Jakie przyspieszenie ma auto?',
      sol: 'F<sub>w</sub> = 1500 N − 300 N = 1200 N. a = F<sub>w</sub> / m = 1200 N : 1200 kg = <b>1 m/s²</b>. Szef twierdzi, że tak było zaplanowane.' },
    { of: 'D6', ans: 2, opts: ['Przyspiesza, bo Zośka ciągle pedałuje', 'Zwalnia, aż w końcu stanie', 'Jedzie ze stałą prędkością', 'Od razu staje, bo wypadkowa jest zerowa'],
      q: 'Zośka jedzie rowerem po płaskiej ścieżce. Pedałuje tak, że siła napędu jest dokładnie tak duża jak opory ruchu. Jak porusza się rower?',
      sol: 'Siły się równoważą, więc wypadkowa jest zerowa i z I zasady <b>rower jedzie ze stałą prędkością</b>. Pedałowanie go nie rozpędza, tylko nadrabia opory. Bez pedałowania by zwalniał.' }
  ]
});
}

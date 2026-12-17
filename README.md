# Fizyka? Umiem sam.

Fizyka 7 klasy w kartach, przewijana jak TikTok. Pięć działów, 29 eksperymentów do klikania, 95 zadań z podpowiedziami i punktami, a na koniec każdego tematu rundy „prawda czy ściema” do przesuwania palcem i sprawdzian bez podpowiedzi.

**Zagraj:** https://umiemsam.fun/fizyka/ (fizyka to pierwszy przedmiot serwisu https://umiemsam.fun/, kolejne są w drodze)

Działa w przeglądarce na telefonie i komputerze. Bez logowania. Wyniki zapisują się tylko w tej przeglądarce (localStorage).

## Działy

| # | Dział | Eksperymenty | Zadania |
|---|---|---|---|
| 1 | Ruch i siły | 6 | 25 |
| 2 | Praca, moc i energia | 4 | 12 |
| 3 | Zjawiska cieplne | 8 | 19 |
| 4 | Właściwości materii | 7 | 19 |
| 5 | Ciśnienie i wypór | 4 | 20 |

## Uruchomienie lokalnie

To statyczna strona bez kroku budowania. Wystarczy dowolny serwer plików w katalogu repo, np.:

```bash
python3 -m http.server 8765
```

i otwórz http://localhost:8765/.

## Jak to jest zbudowane

- `index.html`: strona główna serwisu: kafle przedmiotów (fizyka gotowa, reszta „Wkrótce”) i postęp z fizyki. Stare linki do kart (`/#materia-p4`) przekierowuje do `/fizyka/`.
- `fizyka/index.html`: ekran główny fizyki i szkielet feedu.
- `assets/core.js`: silnik: routing po `#hash`, feed kart, symulacje, zadania, rundy swipe, sprawdziany, punkty.
- `assets/app.css`: cały wygląd.
- `assets/units/*.js`: treść działów. Każdy plik woła `F7.unit(id, { topics, cover, cards, variants })`. Typy kart to `law`, `sim`, `task` i `swipe`. Zadanie (`task`) ma polecenie `q`, rozwiązanie `sol` i dwa kroki Pomocy: `nudge` to darmowe naprowadzenie (jedno pytanie zakończone „?”, bez cyfr, najwyżej 140 znaków), a `hint` to pełna podpowiedź za 1 punkt. Odpowiedź to `ans` z `unit` i `miss` (`kind: 'num'`) albo `opts`, `ans` i `why` (`kind: 'mc'`).
- `variants` w pliku działu: po jednym wariancie każdego zadania do sprawdzianu na koniec tematu. `of` to id zadania źródłowego, `q` i `sol` to nowe polecenie i rozwiązanie (ta sama fizyka, inne liczby i słowa), `ans` to odpowiedź. Wariant zadania liczbowego ma `unit`, opcjonalnie `tol` i `calc: () => …`, czyli rachunek z liczb w `q`, który musi dać `ans`. Wariant zadania z wyborem ma `opts` (2–4) i indeks `ans`. Bez `nudge`, `hint`, `miss` i `why`: na sprawdzianie jest jedno podejście bez pomocy. Silnik sam dokleja kartę sprawdzianu po ostatniej karcie tematu i losuje do 5 wariantów, najpierw z zadań zrobionych ze Ściągą albo z dwoma pudłami, potem z pełną podpowiedzią. Wynik pierwszego podejścia zapisuje się osobno (`x` w localStorage) i nie zmienia punktów, serii ani rangi.

## Narzędzia

- `node tools/check-unit.js <dział>` sprawdza plik działu: pola kart (w tym `nudge` w każdym zadaniu), poprawność SVG w każdym stanie symulacji, odpowiedzi i ich tolerancje, polską typografię. Dla `variants`: dokładnie jeden wariant na zadanie, komplet pól, `calc()` zgodne z `ans`, `ans` w zakresie `opts`, inne liczby i inne sformułowania niż w źródle (podobieństwo par słów i najdłuższy wspólny ciąg słów). Id zaczynające się od `sprawdzian-` są zarezerwowane. Kończy się kodem 1 przy błędach.
- `node tools/render-unit.js <dział> [katalog]` rysuje wszystkie ilustracje działu do PNG (macOS: `qlmanage` + ImageMagick), żeby obejrzeć je bez przeglądarki.
- `tools/build-images.sh` odświeża kartę do udostępniania (`assets/og.png`) i ikony. Potrzebuje lokalnego serwera na porcie 8765, Google Chrome i ImageMagick.

## Statystyki

Prosta, anonimowa analityka bez ciasteczek w GoatCounter: https://umiemsam.goatcounter.com/ (po zalogowaniu). Liczy odsłony razem z `#hashem` działu oraz zdarzenia: `wkrotce/…` (kliknięcia kafli „Wkrótce”), `zadanie/…` (wynik zadania albo pudło) i `sprawdzian/…` (start i wynik pierwszego podejścia). Skrypt jest w obu plikach `index.html`, a zdarzenia z fizyki wysyła `track()` w `assets/core.js`. Własne wizyty wyłącza raz w każdej przeglądarce adres https://umiemsam.fun/fizyka/#toggle-goatcounter.

## Skąd treść

Układ działów, lista eksperymentów i zadania (polecenia, podpowiedzi, rozwiązania) pochodzą ze [Świata fizyki](https://pmaciolek.github.io/fizyka/) autorstwa pmaciolek ([pmaciolek/pmaciolek.github.io](https://github.com/pmaciolek/pmaciolek.github.io), licencja Unlicense, czyli domena publiczna) i zostały przeredagowane. Interfejs, postacie, żarty, ilustracje i warianty zadań do sprawdzianów są nowe.

# Fizyka bez ściemy

Fizyka 7 klasy w kartach, przewijana jak TikTok. Pięć działów, 29 eksperymentów do klikania, 95 zadań z podpowiedziami i punktami, a na koniec każdego tematu rundy „prawda czy ściema” do przesuwania palcem.

**Zagraj:** https://tkowalczyk.github.io/fizyka-bez-sciemy/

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

- `index.html`: ekran główny i szkielet feedu.
- `assets/core.js`: silnik: routing po `#hash`, feed kart, symulacje, zadania, rundy swipe, punkty.
- `assets/app.css`: cały wygląd.
- `assets/units/*.js`: treść działów. Każdy plik woła `F7.unit(id, { topics, cover, cards })`. Typy kart to `law`, `sim`, `task` i `swipe`. Zadanie (`task`) ma polecenie `q`, rozwiązanie `sol` i dwa kroki Pomocy: `nudge` to darmowe naprowadzenie (jedno pytanie zakończone „?”, bez cyfr, najwyżej 140 znaków), a `hint` to pełna podpowiedź za 1 punkt. Odpowiedź to `ans` z `unit` i `miss` (`kind: 'num'`) albo `opts`, `ans` i `why` (`kind: 'mc'`).

## Narzędzia

- `node tools/check-unit.js <dział>` sprawdza plik działu: pola kart (w tym `nudge` w każdym zadaniu), poprawność SVG w każdym stanie symulacji, odpowiedzi i ich tolerancje, polską typografię. Kończy się kodem 1 przy błędach.
- `node tools/render-unit.js <dział> [katalog]` rysuje wszystkie ilustracje działu do PNG (macOS: `qlmanage` + ImageMagick), żeby obejrzeć je bez przeglądarki.
- `tools/build-images.sh` odświeża kartę do udostępniania (`assets/og.png`) i ikony. Potrzebuje lokalnego serwera na porcie 8765, Google Chrome i ImageMagick.

## Skąd treść

Układ działów, lista eksperymentów i zadania (polecenia, podpowiedzi, rozwiązania) pochodzą ze [Świata fizyki](https://pmaciolek.github.io/fizyka/) autorstwa pmaciolek ([pmaciolek/pmaciolek.github.io](https://github.com/pmaciolek/pmaciolek.github.io), licencja Unlicense, czyli domena publiczna) i zostały przeredagowane. Interfejs, postacie, żarty i ilustracje są nowe.

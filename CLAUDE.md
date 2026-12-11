# Umiem sam (umiemsam.fun)

Rozmawiaj ze mną po polsku. Krótko i konkretnie, pełnymi zdaniami. Kod, nazwy plików i komendy zostają w oryginale.

## Co to jest
Serwis do nauki dla 7 klasy (13–14 lat), używany głównie na telefonach. Pierwszy przedmiot to fizyka: 5 działów, 15 tematów, 29 eksperymentów, 95 zadań. Matematyka, chemia, biologia i geografia mają na stronie głównej kafle „Wkrótce”.
- Strona główna: https://umiemsam.fun/ , fizyka: https://umiemsam.fun/fizyka/
- Repo: tkowalczyk/fizyka-bez-sciemy (publiczne). GitHub Pages z gałęzi main, katalog główny, plik CNAME.
- Domena w Cloudflare (rejestrator i DNS). Rekordy są DNS-only, bez proxy, żeby GitHub wystawiał certyfikat HTTPS.
- Zadania z fizyki na podstawie „Świata fizyki” pmaciolek (Unlicense). Interfejs, postacie, żarty i ilustracje są nowe. Podziękowanie zostaje w stopce i README.

## Wygląd i ton
- Pionowy feed kart jak TikTok: jedna karta na ekran. Rundy „prawda czy ściema” przesuwane palcem jak Tinder. Zadania za punkty.
- Styl laboratorium testów zderzeniowych:
  - żółty #FFD60A, tusz #111, białe panele z twardym cieniem, czerwony #FF3B30 na błędy;
  - każdy dział ma swój kolor;
  - fonty: Fira Sans Extra Condensed (tytuły, wzory) i Fira Sans (tekst).
- Postacie: Mietek (manekin testowy @mietek.m7, obrywa za ucznia), Zośka, Szef.
- Humor suchy, dla nastolatków. Nigdy słodki ani moralizujący, żadnych sucharów, żadnych kotków i piesków.

## Teksty dla uczniów
- Druga osoba bez rodzaju. Nigdy formy -łeś/-łaś („zrobiłeś”); zamiast tego „zrobione”, „masz”, „umiesz”. Wyjątek: nazwa marki „Umiem sam”.
- Przecinek dziesiętny (2,5), mnożenie „·”, liczba ze spacją przed jednostką (20 N).
- Tekst wyświetlany przez silnik przechodzi przez nb() w core.js. Wstawia twarde spacje po liczbach, jednoliterowych słowach i znakach · ×.
- Fizyka i rachunki muszą się zgadzać. Przy każdej zmianie zadania przelicz wynik.

## Struktura kodu
Statyczny HTML/CSS/JS: bez budowania, bez backendu, bez service workera.
- index.html: strona główna serwisu. Kafle przedmiotów, postęp z fizyki, przekierowanie starych linków /#karta → /fizyka/#karta.
- fizyka/index.html: ekran główny fizyki i szkielet feedu (ścieżki ../assets/).
- assets/core.js: silnik. Routing po #hash, feed, symulacje, zadania, swipe, sprawdziany, punkty.
- assets/app.css: cały wygląd.
- assets/units/{ruch,energia,cieplo,materia,cisnienie}.js: treść działów przez F7.unit(id, { topics, cover, cards, variants }). Typy kart: law, sim, task, swipe.
  - task ma pola:
    - q: polecenie;
    - nudge: darmowe naprowadzenie, jedno pytanie zakończone „?”, bez cyfr, do 140 znaków;
    - hint: pełna podpowiedź;
    - sol: rozwiązanie;
    - ans/unit/tol/miss (kind 'num') albo opts/ans/why (kind 'mc').
  - variants: po jednym na zadanie, do Sprawdzianu. Pola: of (id zadania źródłowego), q, sol, ans, a dla liczbowych unit/tol i calc(). Ta sama fizyka, inne liczby i sytuacja.
- tools/check-unit.js <dział>: walidator treści. Musi przechodzić dla wszystkich 5 działów.
- tools/og.html i tools/build-images.sh: obrazek do udostępniania (assets/og.png) i ikony.
- Nowy przedmiot to nowy katalog (np. /matematyka/index.html) na wspólnym assets/. Jego kafel na stronie głównej zmienia się z „Wkrótce” w link.

## Czego nie wolno zepsuć
- Klucz localStorage 'fizyka-bez-sciemy-v1' zostaje, bo jego zmiana skasuje postęp uczniów. Stare zapisy muszą się wczytywać; nowe pola uzupełniaj przy wczytaniu.
- Stare linki do kart muszą działać (github.io → umiemsam.fun → /fizyka/#karta).
- Zasady punktacji wynikają z badania Bastani i in. 2025 (PNAS): pomoc bez ograniczeń podnosi wyniki ćwiczeń, ale obniża wyniki samodzielne. Nie dodawaj skrótów, które je omijają:
  - Pomoc ma dwa kroki: naprowadzenie gratis, pełna podpowiedź za 1 pkt.
  - Ściąga otwiera się dopiero po błędnej próbie i pełnej podpowiedzi.
  - Zadania liczbowe: 3 pkt minus błędy i pełna podpowiedź, minimum 1.
  - Zadania z wyborem: 3 pkt (2 z podpowiedzią), za drugim razem 1 pkt, dwa pudła to 0 („Dwa pudła”).
  - Powtórki rund i sprawdzianów nie zmieniają wyniku; liczy się pierwsze podejście.
  - Ranga liczy tylko pracę samodzielną.
  - Sprawdzian na koniec tematu: 5 wariantów, jedna próba, bez Pomocy i Ściągi, osobny wynik.

## Jak pracujemy
- Commity i push prosto na main, bez gałęzi, chyba że poproszę. Krótkie opisy commitów po polsku.
- Błąd: najpierw go odtwórz (test albo skrypt w przeglądarce), potem napraw, potem sprawdź ponownie.
- Przed „gotowe”:
  - node --check;
  - check-unit dla 5 działów;
  - przeglądarka przy 375×812 i 375×667 (karty nie nachodzą na siebie i się nie przewijają) oraz na desktopie;
  - brak błędów w konsoli.
- Po pushu poczekaj, aż GitHub Pages zbuduje commit, i porównaj pliki na żywo z repo. Pages trzyma pliki w cache do 10 minut.
- Na koniec wypisz, co sprawdzone, a czego nie (np. prawdziwy telefon).

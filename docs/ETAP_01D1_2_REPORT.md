# Raport etapu 01D.1.2 — kalendarz i kamienie milowe Wyzwania TJM

Data: **2026-12-12**. Gałąź: **feature/stage-01d**, HEAD **6bb174d**. Status: **gotowe do ręcznej akceptacji**. Zakres ograniczony do zlecenia 01D.1.2, bez rozpoczęcia kolejnych etapów.

## 1. Podsumowanie

Uproszczono publiczną legendę do czterech oznaczeń, zachowując osiem stanów domenowych, wszystkie dane i nawigację kalendarza. Dodano jeden centralny katalog **28 kamieni milowych**, niezależne postępy trzech kategorii i zwiniętą pełną ścieżkę. Osiągnięcia i daty uwzględniają niepewność historyczną, koniec wyzwania oraz istniejące audytowane korekty.

Nie zmieniono zasad cyklu życia, progresji +1 co 14 dni, Warszawy, synchronizacji, rankingu, PS, profili, backendu, bazy, czterech palet, solar i grafik. Brak nowych zależności. Nie wykonano commit, push, merge, reset, clean ani deploy.

## 2. Stan początkowy i zachowanie wcześniejszych zmian

Zastano gałąź feature/stage-01d i niezacommitowane etapy 01D.1/01D.1.1. Przeczytano AGENTS, README, wymagania, roadmapę, architekturę, dokumentację domeny, poprzedni raport i zlecenie. Aktualne zlecenie autoryzuje tę ograniczoną poprawkę; starszy zakres w AGENTS zaktualizowano.

Przed zmianami aplikacji zapisano SHA-256 **596 plików** oraz rzeczywiste zrzuty/metryki kalendarza, legendy i ścieżki przy 390 i 1440 px. Porównanie końcowe: **20 istniejących plików zmienionych w zakresie zadania, 576 bez zmian**, zero usuniętych. Historyczne raporty i screenshoty zachowano. Różnice względem HEAD obejmują także wcześniejsze niezacommitowane zadania — nie należy ich traktować jako listy zmian wyłącznie tego etapu.

Bazowe check w sandboxie przeszło typy/lint/format, ale testy lokalnych bindingów zablokował `listen EPERM`: 217 testów zaliczonych, 2 niewykonane przez nieudany setup. Powtórzenie bazowej komendy zatrzymało formatowanie dopiero dodanego skryptu pomiarowego; poprawiono je. Nie deklarujemy kompletnego bazowego PASS. Końcowy pełny check poza ograniczeniem sandboxa przeszedł wszystkie **333** testy, w tym rzeczywiste lokalne D1/R2.

Środowisko: Node **22.23.4**, npm **10.9.9**, Chromium Playwright **159.0.8154.6**, Ubuntu. Zależności i globalne narzędzia bez zmian.

## 3. Zmienione i nowe pliki

Istniejące pliki zmienione względem początku zadania:

- `docs/COMMUNITY_CHALLENGE.md`
- `frontend/src/community/challenge.ts`
- `frontend/src/community/community.test.ts`
- `frontend/src/components/community/ChallengeCalendar.vue`
- `frontend/src/components/community/ChallengeMilestones.vue`
- `frontend/src/components/community/CommunityPreviewControls.vue`
- `frontend/src/components/community/TrainingDayDetails.vue`
- `frontend/src/stores/community.ts`
- `frontend/src/styles/community.scss`
- `tests/e2e/community-refinement.spec.ts`
- `tests/e2e/community.spec.ts`
- `AGENTS.md`
- `README.md`
- `docs/ARCHITECTURE.md`
- `docs/CHANGELOG.md`
- `docs/DECISIONS.md`
- `docs/DESIGN_SYSTEM.md`
- `docs/REQUIREMENTS.md`
- `docs/ROADMAP.md`
- `playwright.config.ts`

Nowe pliki kodu/narzędzi:

- `frontend/src/community/calendar-presentation.ts` — cztery publiczne oznaczenia, bez zmiany domeny.
- `frontend/src/community/milestones.ts` — katalog, statusy, daty, postęp i grupy.
- `frontend/src/community/milestones.test.ts` — 114 testów granic, matematyki, niepewności, korekt i mapowania.
- `tests/e2e/challenge-path.spec.ts` — 7 scenariuszy przeglądarkowych.
- `scripts/capture-challenge-path.mjs` — chroniony pomiar przed/po w działającej aplikacji.
- `scripts/compose-challenge-path.mjs` — plansze z rzeczywistych screenshotów.
- Ten raport oraz materiały `docs/assets/screenshots/etap-01d1-2/`.

`challenge.ts` zachowuje eksport `milestones` i projekcję `milestoneThresholds`, ale definicje progów znajdują się wyłącznie w nowym katalogu. Zależność do Challenge jest typem. Nie powstał nowy store, API ani licznik osiągnięć.

## 4. Mapowanie kalendarza

| Stan źródłowy / sytuacja                                   | Publiczne oznaczenie                |
| ---------------------------------------------------------- | ----------------------------------- |
| completed, pełny cel obu ćwiczeń w aktywnym okresie        | ✓ Zaliczony                         |
| unknown, historyczny wynik niepotwierdzony                 | ? Oczekuje na potwierdzenie         |
| progress, dzisiejszy dzień bez pełnego potwierdzonego celu | ? Oczekuje na potwierdzenie         |
| partial / missed w rzeczywistym dniu końca                 | × Koniec wyzwania                   |
| before / upcoming / outside                                | Bez symbolu — Poza aktywnym okresem |

Numer daty pozostaje. Tylko `lifecycle.endDay` otrzymuje ×; wcześniejsza potwierdzona porażka przenosi symbol, a dawny koniec staje się neutralny. Luki przed końcem pozostają ?. Kolor błędu i × są niezależne od zaznaczenia. Dzisiejszy dzień zachowuje podwójne obramowanie, wybrany — obrys; bieżący status nie używa zegara także w szczegółach.

Zachowano wybór miesiąca/roku, strzałki miesięcy, „Bieżący miesiąc”, Tab/Enter, strzałki i Home/End. Szczegóły nadal pokazują datę, odpowiedni numer, cel, rzeczywiste wyniki (nieznane = „Brak danych”), materiały, publiczną notatkę i informację o potwierdzeniu. Dzień końca ma liczbowy powód niespełnienia celu. Daty przed startem, przyszłe i po końcu mają osobne opisy. Brak prywatnego audytu/autora/powodu korekty w publicznych szczegółach.

## 5. Pełny katalog 28 kamieni milowych

| Stabilne ID     | Kategoria     | Próg                | Nazwa prezentacyjna     |
| --------------- | ------------- | ------------------- | ----------------------- |
| days-1          | Czas          | 1 dni               | Początek przygody       |
| days-30         | Czas          | 30 dni              | Pierwszy miesiąc        |
| days-100        | Czas          | 100 dni             | Sto dni konsekwencji    |
| days-365        | Czas          | 365 dni             | Pierwszy rok            |
| days-500        | Czas          | 500 dni             | Pół tysiąca dni         |
| days-1000       | Czas          | 1 000 dni           | Tysiąc dni na szlaku    |
| days-2000       | Czas          | 2 000 dni           | Dwa tysiące dni         |
| days-3650       | Czas          | 3 650 dni           | Dekada systematyczności |
| days-5000       | Czas          | 5 000 dni           | Pięć tysięcy dni        |
| days-10000      | Czas          | 10 000 dni          | Dziesięć tysięcy dni    |
| pushups-1000    | Pompki        | 1 000 powtórzeń     | —                       |
| pushups-5000    | Pompki        | 5 000 powtórzeń     | —                       |
| pushups-10000   | Pompki        | 10 000 powtórzeń    | —                       |
| pushups-25000   | Pompki        | 25 000 powtórzeń    | —                       |
| pushups-50000   | Pompki        | 50 000 powtórzeń    | —                       |
| pushups-100000  | Pompki        | 100 000 powtórzeń   | —                       |
| pushups-250000  | Pompki        | 250 000 powtórzeń   | —                       |
| pushups-500000  | Pompki        | 500 000 powtórzeń   | —                       |
| pushups-1000000 | Pompki        | 1 000 000 powtórzeń | —                       |
| pullups-1000    | Podciągnięcia | 1 000 powtórzeń     | —                       |
| pullups-5000    | Podciągnięcia | 5 000 powtórzeń     | —                       |
| pullups-10000   | Podciągnięcia | 10 000 powtórzeń    | —                       |
| pullups-25000   | Podciągnięcia | 25 000 powtórzeń    | —                       |
| pullups-50000   | Podciągnięcia | 50 000 powtórzeń    | —                       |
| pullups-100000  | Podciągnięcia | 100 000 powtórzeń   | —                       |
| pullups-250000  | Podciągnięcia | 250 000 powtórzeń   | —                       |
| pullups-500000  | Podciągnięcia | 500 000 powtórzeń   | —                       |
| pullups-1000000 | Podciągnięcia | 1 000 000 powtórzeń | —                       |

Czas: 10, pompki: 9, podciągnięcia: 9. Stare identyfikatory zachowane. Nazwy odnoszą się do liczby dni, nie dokładnych rocznic; 3650 dni nie musi być dziesiątą rocznicą. Nie powstają kolejne automatyczne progi, PS, nagrody, trofea rankingowe ani odznaki użytkowników.

## 6. Obliczanie i prezentacja postępu

- Czas: istniejący `confirmedRun`, czyli pełny nieprzerwany potwierdzony ciąg od startu. Dzisiejszy dzień dołącza dopiero po wykonaniu pełnego celu obu ćwiczeń.
- Ćwiczenia: niezależne sumy rzeczywiście zapisanych wartości do końca włącznie, z nadwyżkami. Bez planu, sumowania obu ćwiczeń i powtórnego naliczania importu.
- Ostatni etap: ostatni potwierdzony próg; brak dodatkowego pustego wiersza, gdy go nie ma.
- Następny: pierwszy niepotwierdzony próg, niezależnie dla każdej kategorii.
- Pasek: wartość / próg × 100, wizualnie 0–100%. Liczby i różnica dostępne poza paskiem; aria-valuenow i aria-valuetext. Polskie grupowanie liczb.
- Koniec katalogu: komunikat ukończenia kategorii, 100% szerokości, rzeczywiste liczby pozostają nieograniczone.

Domyślna fixture: **84 / 100 potwierdzonych dni**, do progu 16; **631 / 1000 pompek (63,1%)**, brakuje 369; **623 / 1000 podciągnięć (62,3%)**, brakuje 377. Wcześniejsza luka dnia 85 oznacza niepewność historii. Przy kompletnej historii i wyniku 1000 pompek następnym progiem jest 5000; przy 5000 — 10 000. Kategorie ćwiczeń nie muszą mieć tego samego celu.

Pełna ścieżka używa natywnego details, domyślnie zwiniętego, z dokładnym tytułem „Zobacz pełną ścieżkę · 28 kamieni milowych”. Trzy grupy niewielkich elementów pokazują próg, opcjonalną nazwę, stan i pewną datę. Zdobyte kamienie i najbliższy próg są wyróżnione. Po zwinięciu pozostają trzy kompaktowe sekcje.

## 7. Niepełna historia, koniec i korekty

Rozdzielono **znane sumy** od **pewności osiągnięcia i daty**. Próg za wcześniejszą luką może być jedynie oczekujący, nawet gdy zapisane późniejsze liczby przekraczają próg: uzupełnienie może ujawnić wcześniejszy koniec albo przesunąć datę osiągnięcia. Nie przypisujemy wtedy ostatecznej daty. Osiągnięcia sprzed późniejszej luki pozostają potwierdzone.

Po końcu zachowane osiągnięcia są pamiątką. Paski pokazują wyniki historyczne, bez zapowiedzi nowej edycji. Nieosiągnięcie uznajemy za ostateczne tylko przy wystarczających danych: próg czasu od dnia porażki wzwyż nie może być pełnym ciągiem; dla ćwiczenia znana zbyt mała suma przy komplecie jego wartości oznacza nieosiągnięcie. Brak historycznej wartości danego ćwiczenia pozostawia niepewność. Nie wyprowadzamy z nieznanego wyniku zera.

Przed startem wszystko pozostaje niezdobyte, postęp 0, cele 1/1000/1000, brak dat. Brak pełnego bieżącego dnia nie przyznaje progu czasu i nie kończy wyzwania. Wszystkie wartości po końcu są wykluczone. Korekty ponownie obliczają statusy/daty bez obejścia potwierdzania zmiany końca i istniejącego audytu.

Decyzje: DW-028 zapisuje zatwierdzony zakres; DW-029 dokumentuje techniczne odwzorowanie wymaganej niepewności. Jest to doprecyzowanie prezentacji osiągnięć, nie zmiana cyklu życia lub zasad synchronizacji.

## 8. Scenariusze demonstracyjne

Zachowano dotychczasowe: przed startem, aktywne, niepotwierdzone dziś, historyczna luka, częściowe dane, koniec i koniec z luką. Dodano:

| Scenariusz DEV      | Dane                                                    |
| ------------------- | ------------------------------------------------------- |
| ended-zero          | Dzień 120, wynik 0/0; jeden ×                           |
| milestone-first     | Dokładnie 1000 pompek, niezależnie od podciągnięć       |
| milestone-different | 5000 pompek / 1000 podciągnięć                          |
| milestone-high      | 5000 pełnych dni, rzeczywista kumulacja fixture         |
| milestone-final     | 10 020 pełnych dni; dziś 10 021, po 3 590 740 powtórzeń |

To wyłącznie deterministyczne dane testowe, wyraźnie oznaczone przez narzędzia DEV i opis strony. Nie są wynikami TJM ani zaleceniem treningowym. Standardowa fixture pozostaje identyczna. Korekty progu i daty końca wykonywane są przez istniejący warsztat; reset scenariusza nie jest funkcją restartowania wyzwania.

## 9. Testy matematyczne

Wszystkie podane przez właściciela wartości potwierdzone istniejącą funkcją `plannedTotal` i progresją `1 + floor((day - 1) / 14)`. Dla każdego progu sprawdzono również dzień poprzedni oraz datę przekroczenia na kompletnych zapisach dokładnego planu.

| Próg każdego ćwiczenia | Pierwszy dzień | Wynik |
| ---------------------: | -------------: | ----- |
|                   1000 |            161 | PASS  |
|                   5000 |            368 | PASS  |
|                 10 000 |            523 | PASS  |
|                 25 000 |            830 | PASS  |
|                 50 000 |           1177 | PASS  |
|                100 000 |           1667 | PASS  |
|                250 000 |           2639 | PASS  |
|                500 000 |           3735 | PASS  |
|              1 000 000 |           5285 | PASS  |

Nie stwierdzono rozbieżności matematycznej. Są to projekcje; funkcja przyznawania statusów nie używa planowanych sum.

## 10. Wyniki weryfikacji

| Polecenie / kontrola                 | Wynik   | Liczba / zakres                                                     |
| ------------------------------------ | ------- | ------------------------------------------------------------------- |
| npm run check                        | PASS    | typecheck, lint, format:check, testy, build                         |
| npm run test (również w check)       | PASS    | **333/333**; 326 frontend + 5 API + 2 lokalne D1/R2; 11 plików      |
| Nowe testy domenowe                  | PASS    | **114**; 84 granice progów, 9 projekcji i 21 pozostałych przypadków |
| npm run test:e2e                     | PASS    | **84/84**; 77 dotychczasowych + 7 nowych, zero pominiętych          |
| node scripts/verify-portal-build.mjs | PASS    | Rzeczywisty build, 8 tras, izolacja DEV, 4 wyglądy                  |
| npm audit --json                     | PASS    | **0 podatności** we wszystkich poziomach                            |
| Integralność SHA-256                 | PASS    | 576 istniejących plików bez zmian; 20 oczekiwanych zmian            |
| git diff --check                     | PASS    | Bez błędów whitespace                                               |
| Firefox/Safari/urządzenia fizyczne   | NOT RUN | Nie deklarujemy tej weryfikacji                                     |

Jedna istniejąca asercja daty progu za 79 nieznanymi dniami została zastąpiona sprawdzeniem stanu pending i braku pewnej daty — zgodnie z wymaganiem 01D.1.2. Nie usunięto żadnego starego scenariusza. Przeniesiono tylko docelowy katalog screenshotów dwóch starych zestawów E2E do test-results, aby nie nadpisywać historii.

Nowe testy sprawdzają każdy z 28 progów poniżej/na/powyżej granicy, unikalne ID/kategorie, niezależność ćwiczeń, nadwyżki, kolejny i ostatni cel, format liczb, daty, luki, koniec, korekty, zachowanie audytu, duplikaty oraz mapowanie ośmiu stanów do czterech kategorii. Dotychczasowe regresje synchronizacji/konfliktów pozostały.

E2E obejmuje: wybór daty/miesiąca, ? dziś i historycznie, jedno × i jego przeniesienie, koniec częściowy/0/0, trzy postępy, wszystkie 28 wpisów, otwarcie/zamknięcie klawiaturą i dotykiem, wysokie wartości, gościa/użytkownika, cztery palety, szerokości **320/360/390/430/768/1024/1280/1440/1920**, brak overflow, tekst 200%, fokus, reduced motion i brak zasłaniania ostatnich wpisów. Pełna regresja sprawdza też home, ranking, profile, solar, kontrast i API.

## 11. Produkcja, audyt i napotkane problemy

Lokalny podgląd rzeczywistego buildu pozostał gościem na ośmiu trasach, ignorował parametry DEV, miał 404 warsztatu i brak mutacji/demonstracyjnych kont. Zachowano uczciwe puste dane, niezależny symulator, preferencje wyglądu i cztery krajobrazy. Brak błędów konsoli w kontrolowanych scenariuszach. Nie jest to wdrożenie.

npm audit zwrócił 0 podatności. Pierwszą próbę blokował DNS sandboxa (`EAI_AGAIN`); ponowienie z dostępem do publicznego rejestru zakończyło się poprawnie. Nie użyto audit fix ani aktualizacji zależności.

W trakcie pracy naprawiono:

- Formatowanie nowego skryptu zrzutów i typ elementu obrazu w teście Playwright.
- Niepotrzebny import DEMO_START po zmianie jednej asercji.
- Nowy test oczekiwał 10/10 dnia 126; poprawiono oczekiwanie na **9/9**, zgodne z niezmienioną progresją. Pierwszy przebieg nowych E2E miał 5 PASS/1 FAIL; końcowa regresja 84 PASS.
- Sandbox blokował lokalny emulator oraz uruchomienie Chromium; narzędzia wykonano ponownie poza tym ograniczeniem, bez instalowania pakietów lub zmian globalnej konfiguracji.

Nie stwierdzono pozostającego błędu blokującego w testowanym Chromium. Stan, przykłady i audyt nadal są pamięciowe; przeładowanie resetuje demonstrację. Backend i prawdziwe uprawnienia pozostają poza zakresem.

## 12. Zrzuty, plansze i rzeczywiste wysokości

Katalog: [assets/screenshots/etap-01d1-2](assets/screenshots/etap-01d1-2/). To rzeczywista aplikacja, bez nowych ilustracji. Plansze tylko zestawiają/skalują zrzuty, pełne obrazy pozostają osobno. Historycznych plików nie zmieniono.

- [Legenda przed/po](assets/screenshots/etap-01d1-2/comparison-legend.png).
- [Kamienie milowe przed/po](assets/screenshots/etap-01d1-2/comparison-milestones.png).
- [Cztery warianty](assets/screenshots/etap-01d1-2/comparison-appearances.png).
- [Stany kalendarza](assets/screenshots/etap-01d1-2/comparison-calendar.png).
- [Wysokie progi i koniec katalogu](assets/screenshots/etap-01d1-2/comparison-high-thresholds.png).
- [Pełna ścieżka desktop/mobile](assets/screenshots/etap-01d1-2/comparison-full-path.png).

Porównanie przy identycznym standardowym scenariuszu, adventure dark, viewport wysokości 1000 px; fonty/ilustracje załadowane. Domyślna fixture i dane nie zmieniły się.

| Element            | Szerokość |     Przed |        Po |
| ------------------ | --------: | --------: | --------: |
| Legenda            |    390 px | 101,05 px |  67,17 px |
| Kalendarz          |    390 px | 768,02 px | 716,09 px |
| Kamienie, zwinięte |    390 px | 769,22 px | 731,67 px |
| Legenda            |   1440 px |  47,33 px |  43,17 px |
| Kalendarz          |   1440 px | 618,59 px | 596,39 px |
| Kamienie, zwinięte |   1440 px | 729,22 px | 685,08 px |

Legenda na telefonie krótsza o **33,5%**. Kalendarz i domyślne kamienie nie zwiększyły wysokości. Dane źródłowe w before/after-measurements.json. Zrzuty pełnych stron obejmują także istniejącą nawigację; element fixed na full-page screenshot jest odniesiony do początkowego viewportu.

## 13. Ręczna akceptacja

```bash
cd /home/user/Projekty/dobre-wariaty
export PATH="$HOME/.nvm/versions/node/v22.23.4/bin:$PATH"
npm run dev
```

Frontend: http://127.0.0.1:5173. API: http://127.0.0.1:8787/api/v1/health. Jeśli podgląd pozostawiony przez agenta działa, wystarczy otworzyć adres.

1. Otwórz `/wyzwanie?podglad=uzytkownik`. Sprawdź cztery kategorie, obramowanie dnia 10 grudnia i jego ?. Wybierz 9 grudnia (9/9), przyszły dzień, przedstartowy 5 sierpnia i lukę 29 października.
2. Sprawdź postępy 84/100, 631/1000 i 623/1000. Rozwiń „Zobacz pełną ścieżkę · 28 kamieni milowych”, zobacz 10/9/9, stany i daty; zwiń Enterem lub dotykiem.
3. W `/ustawienia` wybieraj „Przykład wyzwania”, następnie wracaj linkiem nawigacji (odświeżenie resetuje stan). Obejrzyj aktywne, przed startem, koniec 9/8, koniec 0/0 i koniec z luką.
4. Scenariusze „Test progów” pokazują 1000 pompek oraz 5000/1000, a „Test wysokich progów” — duże wartości. „Test końca katalogu” pokazuje 10 020 potwierdzonych dni i 3 590 740 powtórzeń każdego ćwiczenia, z ukończonymi trzema ścieżkami.
5. W scenariuszu 1000 pompek otwórz warsztat, włącz osobną demonstrację administratora i zmień dzisiejsze pompki z 362 na 361. Po powrocie próg ponownie wynosi 1000, suma 999. To zastąpienie wyniku, nie dodatkowe naliczenie.
6. Przy zakończeniu z luką zapisz 0/0 dla 29 października w warsztacie. Sprawdź potwierdzenie z przyczyną. Po zatwierdzeniu × jest w październiku; 3 grudnia jest neutralny. Audyt pozostaje prywatny dla warsztatu.
7. Sprawdź cztery wyglądy, telefon, klawiaturę, powiększenie, reduced motion oraz pozostałe podstrony. Górska noc i solar pozostają zachowane.

Weryfikacja odtwarzalna: `npm run check`, `npm run test:e2e`, po buildzie `node scripts/verify-portal-build.mjs`, `npm audit`. Chromium wymaga lokalnych bibliotek i PLAYWRIGHT_BROWSERS_PATH zgodnie z README. E2E zarządza własnym serwerem — przed nim zatrzymaj ręczny dev.

## 14. Ograniczenia i stan końcowy

Brak produkcyjnych danych, uprawnień, operacji na chmurze i API platform; to nadal demonstracja frontendu. Nie wykonywano Firefox/Safari, fizycznych telefonów ani pełnego audytu czytnikami ekranu. Nie zmieniano manifestów, lockfile, globalnej konfiguracji, istniejących grafik ani mechanik innych modułów.

Nie wprowadzono odstępstwa wymagającego decyzji biznesowej. Robocze decyzje techniczne opisuje DW-029. Wizualna akceptacja należy do właściciela. Wszystkie 77 wcześniejszych scenariuszy E2E i wcześniejsze reguły domenowe zachowano; jedna asercja pewności daty została dostosowana do nowego wymagania.

Zmiany pozostają niezacommitowane na **feature/stage-01d**, HEAD **6bb174d**, razem z zachowanymi poprzednimi etapami. Nie wykonano commit, push, merge ani deploy. Nie rozpoczęto 01D.2–01F.

**Etap 01D.1.2 jest gotowy do ręcznej akceptacji.**

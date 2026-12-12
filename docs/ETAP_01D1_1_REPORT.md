# Raport etapu 01D.1.1 — dopracowanie rankingu i Wyzwania TJM

Data: **2026-12-12**. Gałąź: **feature/stage-01d**. Status: **zaimplementowano i zweryfikowano, gotowe do ręcznej akceptacji**. Nie rozpoczęto 01D.2–01F. Bez commit, push, merge, reset, clean i deploy.

## 1. Stan początkowy i zakres

Zastano gałąź `feature/stage-01d`, HEAD `6bb174d`, z niezatwierdzonymi plikami 01D.1. Zachowano wszystkie istniejące zmiany. Przeczytano zlecenie 01D.1.1, AGENTS, README, wymagania, roadmapę, decyzje, architekturę, design system, zasady domeny i raport 01D.1. Nowe zlecenie właściciela stanowi autoryzację dopracowania i zastępuje starsze ograniczenie etapu w przekazanej kopii AGENTS.

Bazowe `npm run check` przeszło wszystkie kroki: **184 testy**, typecheck, lint, formatowanie i build. Przed zmianami zapisano rzeczywiste screenshoty i wysokości stron w nowym katalogu. Zapis SHA-256 obejmował 506 istniejących plików projektu. Historyczny raport 01D.1 pozostał niezmieniony.

Środowisko: Ubuntu, **Node 22.23.4**, **npm 10.9.9**, Chromium Playwright **159.0.8154.6**. Nie instalowano zależności ani nie zmieniano globalnych narzędzi. Wersje stacku i główny lockfile pozostają takie jak w 01D.1 / TOOLCHAIN.md.

## 2. Paleta „Górska noc”

Zmiany dotyczą wyłącznie dwóch istniejących bloków adventure dark w `frontend/src/styles/tokens.css`:

| Rola                     | Wartość                     |
| ------------------------ | --------------------------- |
| Tło                      | #12161C                     |
| Powierzchnia             | #20262F                     |
| Powierzchnia podniesiona | #343E4B                     |
| Akcent/złoto             | #CFAB65                     |
| Tekst podstawowy         | #E8EBEF                     |
| Tekst pomocniczy / muted | #C4CBD5 / #B4BECB           |
| Primary / hover / active | #AAC4DD / #C5D8E9 / #98B3CF |
| Tekst na primary         | #121C29                     |
| Obramowania / mocniejsze | #63748A / #94A6BB           |
| Fokus                    | #E4BF79                     |

Dostosowano także gradienty, relief przycisków, złote krawędzie, materiałowe refleksy, cienie i oświetlenie nagród. Aliasami korzystają z nich menu, nagłówek, nawigacja mobilna, formularze, listy, dialogi i kontrolki. Zieleń pozostała w semantycznym sukcesie oraz niezmienionych ilustracjach.

Porównanie pliku po wyłączeniu wyłącznie bloków adventure dark potwierdziło identyczność pozostałych tokenów. Nie zmieniono adventure light, gaming light/dark, preferencji ani mechanizmu solar. Testy automatycznego przełączania i kontrastu przeszły.

## 3. Podium

Zawsze trzy główne elementy w kolejności **2 | 1 | 3**, także na telefonie. Wykorzystano istniejące złote/srebrne/brązowe puchary. Pierwsze miejsce jest nieznacznie podniesione; ilustracje mają responsywny rozmiar 40–72 px.

Jeden puchar grupuje wszystkich remisujących. Pokazywane są maksymalnie dwie nazwy, a przycisk otwiera pełną listę w istniejącym dostępnym BaseModal. Podium nie rośnie podczas rozwijania; Escape i powrót fokusu działają. Przy miejscach 1/2/2/4 brązowy puchar pozostaje przygaszony i nieobsadzony. Zweryfikowano osiem osób na pierwszym miejscu oraz długie nazwy.

Ranking ogólny/miesięczny, archiwum, trofea, prywatność, publiczne profile i zasady remisu nie zmieniły się.

## 4. Tabela i „Znajdź mnie”

Natywna tabela zawiera pozycję, awatar-inicjały, nazwę/link i zdobyte PS. Ma własny przewijany region, sticky nagłówki, widoczny fokus, wyróżniony własny wiersz oraz techniczne strony po 25 wpisów. Wyszukiwanie, licznik i paginacja pozostają na zewnątrz.

Wysokość regionu: desktop 20–36 rem zależnie od wysokości viewportu; telefon 25 rem. Przy zwykłym tekście daje około 9 wierszy na desktopie i 6–7 na telefonie. Długie nazwy i tekst 200% mogą zmniejszyć liczbę widocznych wierszy bez utraty treści.

„Znajdź mnie” usuwa filtr, wybiera stronę, przewija tylko kontener, wyróżnia i ustawia fokus z `preventScroll`. Parametr `wiersz` odtwarza pozycję po powrocie z profilu. Zmiana query na tej samej trasie nie przewija dokumentu. Klawiaturą można przejść z tabeli do paginacji; gest dotykowy na jej końcu przewija stronę. Nie ma scroll trap ani overscroll containment.

## 5. Nowy układ Wyzwania TJM

1. Kompaktowy hero: nazwa, hasło, duży dzień, start i stan; linie szlaku CSS.
2. Dzisiejszy trening: dwie karty ćwiczeń z symbolami SVG inline, wykonaniem, celem i paskiem. Następny krok obliczany z numeru dnia: 127 → 141, za 14 dni, cel 11/11.
3. Droga od początku: dokładnie trzy główne statystyki — dni/czas trwania, pompki, podciągnięcia.
4. Kalendarz i ścieżka kamieni milowych; obok siebie od 1100 px, pionowo na telefonie.
5. Domyślnie zwinięte „Jak daleko mogę zajść?”.
6. Domyślnie zwinięte zasady.

Nie powstała nowa bitmapa ani biblioteka animacji. Trofeum i odznaka dyscypliny pochodzą z istniejącego katalogu. Layout/nawigacja portalu pozostają zachowane.

## 6. Świadomie usunięte elementy publicznego UI

Usunięto sekcję czterech wykresów „Wykonanie i plan”, osobną listę 25 treningów i jej paginację oraz kafelki sumy obu ćwiczeń, zaliczeń/częściowych/zerowych dni, serii TJM, skuteczności i pokrycia. Nie dodano zastępczego rozbudowanego panelu.

Nie usunięto rekordów, audytu, funkcji statystycznych ani komponentu wykresu używanego przez symulator. Kalendarz zachowuje odczyt daty/numeru, celu, faktycznego wykonania, statusu, notatki i filmów. Szczegóły są bezpośrednio pod miesiącem. Serie PS zwykłych użytkowników są nietknięte.

## 7. Nadrzędne zasady zakończenia

Jedno przedsięwzięcie, bez przerw, zamrożeń, nadrabiania, restartu, wznowienia i kolejnych edycji. Cel pozostaje `1 + floor((dayNumber - 1) / 14)` dla obu ćwiczeń. Najwcześniejszy **zakończony** dzień z potwierdzonym wynikiem któregokolwiek ćwiczenia poniżej celu kończy wyzwanie.

Stan jest wyprowadzany z historii i deterministycznego dnia Europe/Warsaw: przed rozpoczęciem, w trakcie, oczekuje na potwierdzenie, zakończone. Bieżące 5/5 przy celu 10/10 nie kończy wyzwania. Nadwyżka jednego ćwiczenia nie zastępuje drugiego i nie przechodzi na następne dni. Nie ma produkcyjnego mechanizmu zamykania dnia.

## 8. Brak danych i niekompletna historia

Brak publikacji/importu/wyniku nie jest zerem. Znane ćwiczenie spełniające cel przy nieznanym drugim oznacza oczekiwanie. Znane ćwiczenie poniżej celu w zakończonym dniu wystarcza do niezaliczenia, bez fabrykowania drugiej wartości.

Wcześniejsza luka nie zamraża kalendarzowego planu, ale uniemożliwia deklarowanie bezwarunkowej kontynuacji. Zakończenie z wcześniejszą luką ma informację o niekompletności: późniejsze ustalenie wcześniejszej porażki może skorygować datę końca. Sumy obejmują tylko znane wartości.

Domyślna fixture została świadomie dostosowana do nowych zasad: znane pełne dni 1–126 z luką 85, dziś 127 bez wyniku. Stan oczekuje, sumy **631 / 623**. Dawne niepełne dni w domyślnym przykładzie kończyłyby wyzwanie już dnia 19. Oddzielne fixture pokazują wszystkie stany; nie są nowymi edycjami wyzwania.

## 9. Stan zakończenia

Pamiątkowy hero z istniejącym trofeum i hasłem „To była wielka przygoda”, daty startu/końca, dzień końca, ostatni cel, potwierdzony ciąg od startu oraz trzy sumy. Nie ma aktywnego dzisiejszego treningu ani zapowiedzi następnego zwiększenia celu.

Przykład zakończony: dzień **120**, 3 grudnia 2026, cel **9/9**, wynik **9/8**, **119** potwierdzonych kolejnych dni, **582** pompki i **575** podciągnięć. To liczbowy powód niespełnienia celu, bez przypisywania przyczyn osobistych/medycznych.

Czas/cel/sumy zatrzymują się na końcu włącznie. Późniejsze daty są neutralne. Zachowane późniejsze rekordy są wyłączone ze statystyk; warsztat informuje o ich liczbie/numerach i pozwala je odczytać po dacie. Historia, filmy i audyt nie są kasowane.

## 10. Kamienie milowe i symulator

Zachowano progi czasu 1/30/100/365/1000 dni i powtórzeń 1000/10 000 każdego ćwiczenia. Krótka ścieżka pokazuje ostatni osiągnięty i najbliższy próg z każdej grupy, a rozwinięcie udostępnia wszystkie dziewięć. Dla powtórzeń są kompaktowe paski. Nieosiągnięte progi po końcu są opisane jako nieosiągnięte w zakończonym wyzwaniu, nie aktywne cele.

Progi czasu za wcześniejszą luką oczekują potwierdzenia; progi powtórzeń wynikają wyłącznie ze znanych zapisów do końca. Żaden próg nie przyznaje PS/odznak użytkownikom.

Symulator zachował dzień, datę, skróty lat, planowane sumy i SVG z tabelą; do miliona dni, suma O(1), do 120 próbek. Po końcu ma jawny opis hipotetycznego przebiegu pierwotnego planu. Nie zmienia historii ani nie jest zaleceniem treningowym.

## 11. Korekty i potwierdzanie

Błędny wynik można skorygować w tej samej historii. Każda ręczna operacja zmieniająca numer/datę końca — również ustanawiająca lub usuwająca koniec — wymaga oddzielnego okna z opisem przed/po i niepustej przyczyny. Anulowanie nie zapisuje danych.

Audyt zachowuje kopie wyniku przed/po, źródło, autora, czas, powód i snapshot cyklu życia z flagą potwierdzenia. Korekta błędnego końca nie jest restartem; nie dodano operacji „Wznów”. Produkcyjny proces wymaga osobnego zatwierdzenia. Warsztat pozostaje DEV i wymaga osobnego włączenia administratora.

## 12. Synchronizacja

Zachowano parser, ID zaufanych kanałów, sumę dnia zamiast przyrostu, idempotencję, ochronę korekt, drugą platformę, materiały i konflikty. Import po końcu zachowuje publikację ze statusem poza okresem bez aktualizacji statystyk. Import proponujący zmianę zakończenia trafia do konfliktu wymagającego decyzji.

Naprawiono rzeczywisty błąd komunikatu 01D.1: przyjęcie innego wyniku nie ma już etykiety „Powiązano bez zmiany wyniku”. Statusy rozróżniają powiązanie, przyjęcie nowego wyniku, zachowanie starego i konflikt oczekujący. Odrzucenie propozycji nie przepisuje źródła zapisanego treningu ani nie tworzy zera przy wcześniejszym braku wyniku.

## 13. Kontrola sumowania i wcześniejszych screenshotów

Raport i testy 01D.1 potwierdzały wcześniejszą kontrolę importów, idempotencji i korekt, ale nie zawierały dokładnie nazwanej pełnej sekwencji z nowego zlecenia. Dodano ją teraz jako izolowane testy domenowe i E2E.

| Stan dnia 127       | Sumy pompki/podciągnięcia w domyślnej fixture |
| ------------------- | --------------------------------------------- |
| Brak wyniku         | 631 / 623                                     |
| Zapis 10/10         | 641 / 633                                     |
| Korekta 15/12       | 646 / 635                                     |
| Ponowny zapis 15/12 | 646 / 635                                     |

Przyrost wynosi dokładnie **15/12**. Osobne testy zaczynają również od zera i od 4/4; wynik zastępuje poprzedni, więc przyrost z 4/4 wynosi 11/8. Sprawdzono stan, home, publiczne sumy, dzień kalendarza, progi i kopie audytu.

Dawne screenshoty **573/559 → 598/581** są zgodne z sekwencją: dzisiejsze 15/12 oraz import/korekta dnia 85 z nieznanego przez 7/7 do 10/10. Łączna różnica to **25/22**, a nie dowód podwójnego naliczenia. Nie stwierdzono błędu arytmetycznego w zastępowaniu wyniku. Różnice względem obecnych sum wynikają także z jawnej zmiany fixture wymaganej nowym cyklem życia.

## 14. Kontrola konfliktu dnia 85

Sekwencja `#TJM_D85` → identyczny film → zgodny TikTok → `#TJM_D85_P10_U10` → przyjęcie:

- Po pierwszym imporcie wynik 7/7; duplikat nie dodaje zdarzeń ani powtórzeń.
- Druga platforma dodaje relację, bez zmiany sum.
- Konflikt zachowuje 7/7 do decyzji.
- Przyjęcie daje dokładnie 10/10 i **+3/+3** względem 7/7.
- Odrzucenie zachowuje 7/7 i wcześniejsze sumy.

W domyślnej fixture sumy po 7/7 to 638/630, po 10/10 — 641/633. Komunikat przyjęcia jest zgodny z rzeczywistą zmianą. Zakończenie i korekty końca mają osobne regresje importu oraz audytu.

## 15. Integracja z home

Home odczytuje ten sam lifecycle i wyniki. Pokazuje stan przed startem, trening, oczekiwanie lub zakończenie z ostatnim dniem/celem i datą. Nie pokazuje zakończonego wyzwania jako aktywnego. Nie przebudowano layoutu 01C ani pozostałych sekcji, nie zmieniono nagród/serii użytkowników, salda, archiwów i profili.

## 16. Rzeczywiste wysokości przed i po

Chromium, adventure dark, podgląd użytkownika, te same trasy i standardowy scenariusz, viewport wysokości **1000 px**, załadowane ilustracje/fonty, domyślne stany kontrolek. W nowej wersji zgodnie ze zleceniem symulator i zasady są zwinięte; w starej były rozwinięte. Fixture wyników dostosowano do nowej reguły, co opisano wyżej.

| Strona   | Szerokość | Dokument przed | Dokument po | Skrócenie | main przed → po       |
| -------- | --------: | -------------: | ----------: | --------: | --------------------- |
| Ranking  |    390 px |        4591 px |     2076 px |     54,8% | 4135,30 → 1620,83 px  |
| Ranking  |   1440 px |        3563 px |     2158 px |     39,4% | 3082,89 → 1677,86 px  |
| Wyzwanie |    390 px |       13502 px |     3933 px |     70,9% | 13046,48 → 3477,16 px |
| Wyzwanie |   1440 px |       10488 px |     2809 px |     73,2% | 10008,00 → 2328,95 px |

Źródła: [before-measurements.json](assets/screenshots/etap-01d1-1/before-measurements.json), [after-measurements.json](assets/screenshots/etap-01d1-1/after-measurements.json). `height` to `documentElement.scrollHeight`, `main` to wysokość jego prostokąta. Wszystkie pomiary mają poziomy overflow **0 px**.

Home (bez przebudowy) zmienił wysokość 3748→3774 px przy 390 oraz 2082→2124 px przy 1440 przez dłuższy opis oczekiwania/niekompletności wyzwania. Nie ukrywano niezbędnych informacji, aby skrócić strony.

## 17. Wyniki weryfikacji

| Polecenie / kontrola                                       | Wynik   |           Liczba | Uwagi                                                   |
| ---------------------------------------------------------- | ------- | ---------------: | ------------------------------------------------------- |
| Bazowy `npm run check`                                     | PASS    |        184 testy | Istniejąca implementacja przed zmianami                 |
| `npm run typecheck`                                        | PASS    |                — | Frontend/backend/shared/narzędzia                       |
| `npm run lint`                                             | PASS    |                — | Bez wyłączania reguł                                    |
| `npm run format:check`                                     | PASS    |                — | Prettier                                                |
| `npm run test`                                             | PASS    |          **219** | 212 frontend + 5 API + 2 lokalne D1/R2; 10 plików       |
| `npm run build`                                            | PASS    |        2 pakiety | Vite i lokalny esbuild Workera                          |
| `npm run check`                                            | PASS    |          **219** | Pełny łańcuch wymaganych kontroli                       |
| `npm run test:e2e`                                         | PASS    |           **77** | 70 dotychczasowych + 7 nowych; zero pominiętych         |
| `node scripts/verify-portal-build.mjs`                     | PASS    |           8 tras | Rzeczywisty build na lokalnym 4173                      |
| `npm audit --json`                                         | PASS    | **0 podatności** | Brak aktualizacji zależności                            |
| Integralność chronionych plików                            | PASS    |          **354** | Zero różnic SHA-256                                     |
| Pozostałe trzy palety                                      | PASS    |                3 | Pozostałe bloki tokenów identyczne; test przeglądarkowy |
| `git diff --check`                                         | PASS    |                — | Bez błędów whitespace                                   |
| Firefox, Safari, fizyczne telefony, pełny audyt czytnikiem | NOT RUN |                — | Nie deklarujemy ich weryfikacji                         |

Typecheck/lint/format/test/build wykonano w pełnym `check`; typecheck i część kontroli wykonywano również oddzielnie podczas implementacji. Dodatkowe 35 testów jednostkowych sprawdza zamknięte/bieżące dni, luki, częściową wiedzę, północ Warszawy, najwcześniejszy koniec, brak progresji, zachowanie rekordów, audyt/zgodę, import po końcu, konflikty, sumy i progi.

## 18. Dostosowanie wcześniejszych testów

Nie usunięto wcześniejszych scenariuszy. Zmieniono wyłącznie oczekiwania zastąpione zleceniem:

- Podium: stałe trzy puchary zamiast tylko obsadzonych; osiem nazw w dialogu zamiast ośmiu w rozwijającym się podium.
- Lista: selektory natywnej tabeli zamiast `ol`; nadal 25 wpisów i te same miejsca/wyszukiwanie/profile.
- Historia: zamiast paginacji usuniętej listy sprawdzamy brak listy, ograniczony miesiąc kalendarza i przejście do starego miesiąca przy historii 5001 dni.
- Symulator: trzeba najpierw otworzyć wymagane domyślnie zamknięte details, również w weryfikacji produkcji.
- Przed startem: status w hero, bez aktywnego treningu.
- Statusy/statystyki: wyniki po najwcześniejszej porażce wyłączone; progi czasu za luką nie są potwierdzone; poprawa końca wymaga zgody; dzisiejszy sukces nie usuwa wcześniejszej luki.

Nie zmniejszano wymagań kontrastu, overflow, klawiatury, ochrony danych ani idempotencji. Nowe screenshoty trafiają wyłącznie do katalogu 01D.1.1; stare materiały zostały zachowane.

## 19. Znalezione problemy i rozwiązania

- **Błędny status konfliktu** w 01D.1: naprawiono rozróżnienie przyjęcia wyniku i powiązania bez zmiany.
- **Źródło treningu przy odrzuceniu propozycji**: zachowujemy zapis bez niepotrzebnego przepisywania na manual; rejestrujemy decyzję.
- **Pusta przestrzeń pod przewijaną tabelą**: absolutne etykiety dostępności wychodziły poza kontener. Lokalny `position: relative` ograniczył ich obszar; końcowe pomiary i screenshoty nie zawierają problemu.
- **Cztery stare asercje jednostkowe** nie odpowiadały nowym regułom; zmieniono je z podanym wyżej uzasadnieniem i dodano regresje.
- **Nowy test dotyku** początkowo zaczynał na końcu dokumentu, a wysokopoziomowy syntetyczny gest nie wykazywał przewijania. Użyto rzeczywistych zdarzeń touchStart/Move/End, miejsca z dostępnym scrollem oraz oczekiwania na gotowość Vue. Końcowy test i pełna regresja przeszły; nie osłabiono wymagania opuszczenia kontenera.
- **Lint skryptu pomiarowego** wykrył niezadeklarowane globalne nazwy Node i przeglądarki. Dodano jawny import `argv` i odwołania przez `globalThis` w kodzie wykonywanym przez stronę; ponowne lint i format:check przeszły bez wyłączania reguł.
- Istniejący serwer z poprzedniego etapu blokował drugi Vite. Rozpoznano proces tego projektu i zakończono go łagodnie, aby Playwright mógł zarządzać portami.
- Ostrzeżenie narzędziowe NO_COLOR/FORCE_COLOR nie jest błędem aplikacji.

Nie stwierdzono pozostającego błędu blokującego akceptację w zweryfikowanym Chromium.

## 20. Izolacja produkcyjna i integralność

Rzeczywisty build: osiem tras, próby parametrów demo, brak administratora (404), brak fixture kont/rankingów/profili i mutacji, zachowany niezależny symulator. Test obejmuje również 11 obszarów home, osiem pustych sekcji publicznych, preferencje wyglądu i wszystkie cztery krajobrazy. Nie wykonano deploy.

Porównanie 354 chronionych plików: zero zmian. Obejmuje backend/shared, manifesty i lockfile, źródła theme/solar, istniejące zasoby graficzne oraz wcześniejsze screenshoty/raporty. Nie tworzono zasobów Cloudflare, nie logowano do chmury i nie zmieniano bindingów.

## 21. Materiały wizualne

Katalog [assets/screenshots/etap-01d1-1](assets/screenshots/etap-01d1-1/): **71 screenshotów + 6 plansz = 77 PNG**, dwa pliki pomiarów JSON i README. Zrzuty są z rzeczywiście działającego Chromium, bez wygenerowanych ilustracji. Plansze tylko skalują/zestawiają górne fragmenty; pełne strony pozostają osobno.

- [Kolorystyka przed i po](assets/screenshots/etap-01d1-1/comparison-palette.png).
- [Ranking przed i po](assets/screenshots/etap-01d1-1/comparison-ranking.png).
- [Wyzwanie przed i po](assets/screenshots/etap-01d1-1/comparison-challenge.png).
- [Cztery warianty](assets/screenshots/etap-01d1-1/comparison-appearances.png).
- [Telefon](assets/screenshots/etap-01d1-1/comparison-mobile.png).
- [Stany cyklu życia i konflikt](assets/screenshots/etap-01d1-1/comparison-lifecycle.png).
- [Osiem remisujących](assets/screenshots/etap-01d1-1/ranking-eight-ties-dialog.png).
- [Przyjęty konflikt w warsztacie](assets/screenshots/etap-01d1-1/admin-conflict-accepted.png).

Ranking i wyzwanie mają po osiem zrzutów czterech wyglądów × desktop/mobile. Są również stany przed startem, aktywny, oczekujący, zakończony i zakończony z luką, rozwinięty symulator, kalendarz/dzień, profile, archiwa i panel. Pełnostronicowy screenshot zachowuje pozycję stałej nawigacji względem początkowego viewportu; nie jest to jedna widoczna naraz powierzchnia ekranu telefonu.

## 22. Zmienione pliki i odpowiedzialności

| Obszar        | Najważniejsze pliki                                                                                                                                 |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Reguły        | Nowe community/lifecycle.ts i progression.ts; challenge.ts, sync.ts, fixtures.ts                                                                    |
| Stan i home   | stores/community.ts, demo-preview.ts, home/types.ts, TjmChallengeCard.vue                                                                           |
| Ranking       | RankingView.vue, nowy RankingPodium.vue, PublicProfileView.vue, router/index.ts                                                                     |
| Wyzwanie      | ChallengeView.vue, ChallengeAdminView.vue, nowe ExerciseTile.vue i ChallengeMilestones.vue                                                          |
| Kalendarz/DEV | ChallengeCalendar.vue, TrainingDayDetails.vue, CommunityPreviewControls.vue                                                                         |
| Wygląd        | styles/tokens.css, community.scss                                                                                                                   |
| Testy         | Nowy lifecycle.test.ts i community-refinement.spec.ts; community.test.ts, community.spec.ts, playwright.config.ts                                   |
| Narzędzia     | verify-portal-build.mjs; nowe measure-refinement-pages.mjs i compose-refinement-screenshots.mjs                                                     |
| Dokumentacja  | AGENTS, README, REQUIREMENTS, ROADMAP, DECISIONS, ARCHITECTURE, DESIGN_SYSTEM, COMMUNITY_CHALLENGE, BACKEND_INTEGRATION_01D1, CHANGELOG, ten raport |

Stan początkowy zawierał pliki niezatwierdzone w Git, dlatego sam diff względem HEAD obejmuje także wcześniejszy etap. Bieżące zmiany porównywano dodatkowo ze snapshotem początku tego zadania.

## 23. Decyzje techniczne i ograniczenia

DW-025/026 zapisują zatwierdzone przez właściciela paletę, układ i nowe reguły. DW-027 oddziela robocze decyzje techniczne: stan wyprowadzany zamiast drugiego mutowalnego licznika, porównanie końca przed/po, ostrożne potwierdzanie progów czasu, konfigurowalna fixture z luką oraz deterministyczny audyt.

Stan i audyt są w pamięci, znikają po resecie/odświeżeniu. Demo używa 10 grudnia 2026, a nie rzeczywistego dnia systemu. Testowano Chromium na desktopie, emulacji Pixel 5 i dotyku, szerokościach **320, 360, 390, 430, 768, 1024, 1280, 1440, 1920 px**, także 200% tekstu, klawiaturę i reduced motion. Nie badano fizycznych urządzeń, Firefox/Safari ani całego portalu czytnikiem ekranu.

Dane przykładowe są małe i lokalne; produkcyjne zapytania/paginacja, uprawnienia, transakcje, dowody korekt, retencja audytu i zamykanie dni wymagają backendu oraz osobnych uzgodnień. Frontend i boolean potwierdzenia nie stanowią produkcyjnego zabezpieczenia. Brak prawdziwych materiałów oznacza brak zmyślonych linków do filmów.

Nie ma istotnego odstępstwa od zakresu. Nie wykonano generalnego redesignu, nowych grafik bitmapowych, ekonomii, integracji API, migracji ani kolejnych etapów. Akceptacja wyglądu należy do właściciela.

## 24. Ręczna weryfikacja

```bash
cd /home/user/Projekty/dobre-wariaty
export PATH="$HOME/.nvm/versions/node/v22.23.4/bin:$PATH"
npm run dev
```

Frontend: http://127.0.0.1:5173. Health: http://127.0.0.1:8787/api/v1/health. Jeżeli pozostawiony serwer już działa, otwórz adres bez uruchamiania drugiego procesu.

1. `/ustawienia?podglad=uzytkownik`: adventure + ciemny; obejrzyj Górską noc, menu mobilne i panele. Porównaj pozostałe trzy warianty oraz solar.
2. `/ranking?podglad=uzytkownik`: trzy puchary 2/1/3, pusty brąz przy 1/2/2/4. Przewiń tabelę, sprawdź sticky header i paginację.
3. Wyszukaj nieistniejącą nazwę, kliknij „Znajdź mnie”, otwórz własny profil i wróć. W Ustawieniach wybierz osiem remisów, sprawdź dialog wszystkich nazw i Escape.
4. `/wyzwanie`: domyślnie oczekuje na dzień 85, dziś 127 i cel 10/10, następny krok 141. Sprawdź trzy sumy, kalendarz, ścieżkę i zwinięte sekcje.
5. Ustawienia → „Przykład wyzwania”: aktywne, przed startem, oczekujące, zakończone oraz zakończone z wcześniejszą luką. Nawiguj linkami portalu, bez resetującego odświeżenia. Sprawdź zgodność home.
6. W zakończonym przykładzie zobacz datę/dzień 120, ostatni cel, brak aktywnego treningu i neutralne daty późniejsze. Otwórz symulator — ma opis hipotetycznego planu.
7. `/dev/wyzwanie?podglad=uzytkownik`: włącz administratora, zalicz dziś 10/10, skoryguj 15/12, ponów zapis. Sumy nie rosną przy ponowieniu.
8. Importuj pełny dzień 85, duplikat, TikTok i konflikt 10/10. Przyjmij nowy wynik albo zachowaj wcześniejszy; porównaj komunikat i audyt.
9. W warsztacie ustaw 28 listopada 2026 (dzień 115), zapisz 0/0. Najpierw anuluj, potem potwierdź z przyczyną. Sprawdź koniec i wykluczone zapisy. „Zalicz pełny cel” wymaga ponownego potwierdzenia korekty pomyłki; nie ma restartu.
10. Sprawdź telefon, powiększenie, klawiaturę i oba schematy. Produkcję lokalnie: `npm run build`, następnie `PLAYWRIGHT_BROWSERS_PATH=/tmp/dobre-wariaty-playwright node scripts/verify-portal-build.mjs` (wolny port 4173).

## 25. Stan końcowy

Gałąź i HEAD zachowane: **feature/stage-01d / 6bb174d**. Zmiany pozostają niezatwierdzone i gotowe do przeglądu, razem z zachowanym 01D.1. Nie wykonano commit, push, merge, reset, clean lub deploy. Etap **01D.1.1 jest gotowy do ręcznej akceptacji**; praca nad 01D.2 nie została rozpoczęta.

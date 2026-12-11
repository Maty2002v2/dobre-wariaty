# Raport etapu 01C — modułowa strona główna

Data: 2026-12-10. Gałąź: `feature/stage-01c`. Status: **gotowe do ręcznej akceptacji etapu 01C**. Akceptacja wizualna należy do właściciela.

## 1. Cel etapu

Zastąpiono stronę demonstracyjną 01B właściwą strukturą strony głównej: 11 obszarów, wspólne dane, jawne stany i lokalna demonstracja odbioru PS. Zachowano zaakceptowany layout, routing, nawigację, skórki, otoczenie i cykl dnia/nocy. Priorytetem jest działający interfejs przygotowany do późniejszego podłączenia źródła danych.

## 2. Stan projektu przed implementacją

Sprawdzono gałąź, stan Git i historię. Bieżąca gałąź to `feature/stage-01c`; historia zawiera zaakceptowane 01B: `a5b8ead` — „Complete stage 01B portal layout and responsive navigation”. Przeczytano AGENTS, README, wymagania, roadmapę, architekturę, design system, decyzje i raporty poprzednich etapów. Przeanalizowano layout, store, routing, galerię, rejestr zasobów i testy.

Zastano niezacommitowane uzupełnienia `docs/CHANGELOG.md` i `docs/ETAP_01B_REPORT.md` oraz dwa oczekiwane PNG w katalogu wejściowym. Zachowano te zmiany. Raport 01B pozostaje identyczny z początkiem tego zadania. Bazowe `npm run check` przeszło: **79/79 testów**, typy, lint, formatowanie i oba buildy. Istniejący serwer dev wykorzystano do pierwszego podglądu; przed E2E zatrzymano wyłącznie proces tego projektu.

## 3. Rzeczywiście wykonany zakres

Modułowa strona `/`, scenariusze developerskie, niezależne stany danych, synchronizacja osobistych wartości, bezpieczne linki wideo, dwa nowe krajobrazy, aktualizacja galerii, testy jednostkowe/E2E i rzeczywistego buildu, screenshoty i plansze. Nie zmieniono backendu, shared, bazy, bindingów, zależności ani lockfile. Nie dodano produkcyjnych mechanik, integracji lub podstron 01D.

## 4. Architektura komponentów

`HomeView.vue` odpowiada za kompozycję i kolejność. Katalog `components/home/` zawiera 13 komponentów: `HomeHero`, `DailyActivityModule`, `DailyRewardCard`, `StreakSummary`, `CommunityRankingCard`, `TjmChallengeCard`, `CharityCard`, `LatestVideoCard`, `CommunityActivityCard`, `PortalNewsCard`, `MarketplacePreviewCard`, `CommunityIdeasCard`, `HomeSection`.

`HomeSection` współdzieli nagłówek, stan pusty/ładowanie/błąd, retry i odnośnik. Komponenty publiczne otrzymują jawne dane; nagroda i seria czytają jeden store. Użyto istniejących BaseCard, BaseButton, BaseProgressBar, komponentów grafik i nawigacji. Nie powstał dodatkowy system wtyczek lub motywów.

## 5. Struktura i źródła danych

- `home/types.ts`: modele prezentacyjne, stabilne identyfikatory, opcjonalne pola, `SectionData<T>` z ready/empty/loading/error, status nagrody i tygodnia. To nie końcowe kontrakty API.
- `home/presentation.ts`: formatowanie, wybór przekazanych wierszy rankingu, prezentacja procentu, walidacja adresu filmu.
- `demo/fixtures.ts`: bazowy użytkownik i dotychczasowe wartości galerii.
- `demo/home.ts`: fabryki niezależnych danych i 12 deterministycznych scenariuszy.
- `stores/demo-preview.ts`: jeden aktualny stan wszystkich sekcji i użytkownika; mutacje dostępne tylko w DEV.

Daty wydarzeń i tygodnia są stałymi przykładami z 7–13 grudnia 2026. „Dzisiaj” wskazuje jawny dzień scenariusza, nie zegar produkcyjnej serii. Astronomiczny zegar wyglądu działa niezależnie.

## 6. Wszystkie 11 sekcji

| Obszar             | Działanie                                                                                             |
| ------------------ | ----------------------------------------------------------------------------------------------------- |
| Powitanie          | Kompaktowy hero, osobiste powitanie lub idea społeczności, centralne hasło marki i właściwy krajobraz |
| Codzienna nagroda  | Moneta, +1/+2 PS wyłącznie jako przykłady, dostępna/odebrana/loading/error, działające ponowienie     |
| Seria              | Wspólna liczba dni, status dnia, siedmiodniowy podgląd ze znakami i etykietami, link do szczegółów    |
| Wyzwanie TJM       | Dzień 127, cel 42/12, faktyczne wykonanie 0/0 przed treningiem, sumy 3810/1010; dane twórcy           |
| Ranking            | Dostarczony TOP 3 lub mniej osób, trofeum, inicjały, pozycje i PS; własny wiersz bez duplikacji       |
| Razem pomagamy     | Fikcyjna inicjatywa 3100/5000 zł, 62%, 42 osoby, ilustracja kapucynki; bez wpłat i PS                 |
| Najnowszy film     | Tytuł, platforma, data, opis, przykładowa ilustracja lub fallback; link wyłącznie przy dozwolonym URL |
| Życie społeczności | Pięć ważnych wydarzeń z datami i stabilnymi ID; bez codziennych odbiorów PS i prywatnych danych       |
| Aktualności        | Dwa przykładowe komunikaty, daty/kategorie, odnośnik do istniejącej podstrony                         |
| Targowisko         | Zatwierdzona tarcza i mikstura, opisy demonstracyjne; brak cen, zakupów i używania                    |
| Pomysły            | Dwa przykłady, przekazane głosy i opcjonalny autor; brak formularza i głosowania                      |

## 7. Układ desktopowy

Od 1280 px hero zajmuje pełną szerokość. Moduł nagrody/serii zajmuje cztery jednostki siatki, wyzwanie dwie. Kolejne rzędy: ranking/pomaganie, film/życie społeczności, aktualności/targowisko/pomysły. Karty nie otrzymują sztucznie identycznej wysokości. Przy 768–1279 px używane są dwie kolumny, a wspólny moduł pozostaje szeroki. Menu zachowuje 240/72 px i automatyczne zwijanie 768–1099 px.

## 8. Kolejność mobilna

Hero → nagroda PS → seria → **ranking** → wyzwanie TJM → pomaganie → film → życie społeczności → aktualności → targowisko → pomysły.

To także kolejność DOM i klawiatury. Lista ze stabilnymi kluczami przenosi te same komponenty przy zmianie szerokości; nie istnieją dwie strony lub ukryte kopie. Przy 390×844 przycisk nagrody jest nad dolnym paskiem we wszystkich czterech wariantach. W roboczym pomiarze adventure/light zajmował y≈480–530 px; pierwszy ekran jest zapisany osobno.

## 9. Obsługiwane stany

Nagroda: dostępna, odebrana, nowy użytkownik 0 dni, przerwana seria, ochrona, gość, ładowanie i błąd z retry. Tydzień rozróżnia zaliczone, oczekujące, opuszczone, ochronione, przyszłe i dni przed dołączeniem — ikoną, tekstem i obramowaniem.

Wszystkie osiem sekcji publicznych obsługuje ready/empty/loading/error. Ranking dodatkowo 0/1/2/3 osoby, własny TOP 3, poza TOP 3 i brak pozycji. Wyzwanie: przed rozpoczęciem, przed treningiem, częściowe/pełne wykonanie i wykonanie nieznane. Pomaganie: aktywne, zakończone z celem/bez celu, cel nieznany i przekroczony. Film: brak materiału, brak miniatury, błąd obrazu, brak dozwolonego adresu oraz dostępny link. Pola opcjonalne nie są zastępowane fikcyjnym zerem.

## 10. Gość

Publiczne sekcje są dostępne bez konta. Nie pokazujemy osobistego salda, serii ani pozycji. Nie otwieramy zaproszenia automatycznie. „Dołącz po swoje PS” wywołuje istniejące kontekstowe zaproszenie; zamknięcie przywraca fokus. W DEV publiczne przykłady są jawnie oznaczone. W buildzie produkcyjnym sekcje czekają na rzeczywiste dane.

## 11. Użytkownik demonstracyjny

W DEV można wybrać podgląd w Ustawieniach/galerii lub wejść z `?podglad=uzytkownik`. Standard: Wariat01, 1420 PS, 126 dni, własna pozycja 12. Bieżące wartości czytają nagłówek, strona główna, portfel, panel serii, profil, historia PS, szczegóły serii i własny wiersz rankingu. Historyczne przykłady galerii zachowują swoje niezależne, wyraźnie demonstracyjne liczby.

## 12. Demonstracyjny odbiór PS

Kliknięcie stosuje przekazany snapshot 1422 PS / 127 dni, oznacza nagrodę jako odebraną i dzisiejszy dzień jako zaliczony. Store ignoruje kolejne wywołania, również dwa synchroniczne kliknięcia. Kontrolka zostaje w DOM jako nieaktywna; wynik jest ogłaszany w `aria-live=polite`. W scenariuszu błędu pierwsze kliknięcie nie zmienia salda/serii, a retry stosuje snapshot raz.

Zmiana skórki i nawigacja SPA zachowują stan. Reset scenariusza albo odświeżenie odtwarza dane początkowe. Nie ustalono progów, czasu resetu, zasad ochrony ani algorytmu nagród. Ranking aktualizuje własne PS, ale nie przelicza pozycji.

## 13. Izolacja od backendu

Brak nowych endpointów, migracji, tabel, operacji D1/R2, JWT, kont i requestów mutujących. Demonstracja nie zapisuje punktów do localStorage. Warunek DEV obejmuje zarówno inicjalizację z URL, jak i metody zmiany danych. Produkcyjny build wymusza gościa i puste sekcje. To zabezpieczenie prototypu przed mylącą prezentacją; docelowa autoryzacja nadal musi powstać po stronie backendu.

## 14. Zmiany w grafikach

Dwa dostarczone PNG przeniesiono do `frontend/src/assets/backgrounds/`. Porównanie SHA-256 potwierdziło przeniesienie przed usunięciem duplikatów wejściowych. Jasny: 1404×440, ciemny: 1404×442. Warianty 768/1280/1404 są generowane istniejącym Sharp bez powiększania. Nie zmieniono żadnej wcześniejszej ilustracji. Zaktualizowano manifest, katalog, audyt i dodano sekcję 13 galerii.

Opcjonalny `future-visual-direction.webp` nie został dostarczony. Brak nie blokuje implementacji; opis inspiracji pozostaje w dokumentacji, bez nowej grafiki zastępczej.

## 15. Liczba zasobów i integralność

**39 oryginalnych PNG (41 037 156 B), 112 WebP (5 542 390 B).** Wcześniejsze 37 PNG i 106 WebP są identyczne bajtowo. Kontrola SHA-256 objęła 243 zachowywane pliki, w tym backend/shared, stare zasoby, 77 historycznych screenshotów, solar, store motywu, package/lockfile i zastany raport 01B — bez różnic. Szczegóły: [ASSET_AUDIT](ASSET_AUDIT.md), [audit.json](assets/audit.json).

## 16. Skórki i motywy

Zachowano adventure/gaming × light/dark, tryb ręczny, systemowy i solar Warszawy. `landscapePair` wybiera starą parę dla adventure, nową dla gaming; bierze pod uwagę faktycznie rozwiązany motyw. Nie zmieniono obliczeń astronomicznych, CET/CEST ani zapisu preferencji. Gaming nadal nie ma leśnych narożników. Zmiana grafiki nie resetuje layoutu i danych.

## 17. Przyszłe zmiany prezentacji

Palety, ramki, gradienty i powierzchnie są w `styles/tokens.css`; tło/dekoracje w `PortalEnvironment`; menu w `DesktopSidebar` i tokenach sidebar; hero w `landscapePair`/`LandscapeBanner`. Modele wyzwania i pomagania przyjmują opcjonalne `illustration: AssetId`, film `thumbnail`, przedmioty `image`. Układ jest oddzielony w `HomeView`. Pełna mapa punktów podmiany: [DESIGN_SYSTEM](DESIGN_SYSTEM.md).

## 18. Istotne pliki i narzędzia

Nowe: `components/home/*.vue`, `components/layout/HomePreviewControls.vue`, `home/types.ts`, `home/presentation.ts`, `home/home.test.ts`, `demo/home.ts`, `tests/e2e/home.spec.ts`, `scripts/compose-home-screenshots.mjs`, dwa PNG/sześć WebP i ten raport.

Zmienione: HomeView, demo-preview, fixtures, LandscapeBanner, PairedArtwork (sygnał błędu), BaseProgressBar (opcjonalny `valueText` i aria-valuetext), DemoPreviewControls, PortalPanels (opis demo), PortalExampleCard (zachowanie historycznej serii galerii), DesignSystemView, rejestr/manifest i optymalizacja, testy regresji, Playwright config, test produkcyjnego buildu oraz dokumentacja.

Narzędzia bez zmian: Node **22.23.4**, npm **10.9.9**, Vue 3.5.47, Router 5.6.1, Pinia 4.1.0, Vite 8.4.1, TypeScript 5.9.3, Tailwind 4.3.5, Sass 1.108.2, Lucide 1.89.0, Vitest 5.1.2, Playwright 1.65.2, Sharp 0.35.5. Backend pozostaje Hono 5.0.0, Wrangler 4.171.1, Zod 4.6.7. Pełne wersje: [TOOLCHAIN](TOOLCHAIN.md). Nie instalowano dodatkowych bibliotek.

## 19–23. Wyniki weryfikacji

| Kontrola                                                  | Wynik   | Testy / uwagi                                                             |
| --------------------------------------------------------- | ------- | ------------------------------------------------------------------------- |
| Bazowe `npm run check` przed zmianami                     | PASS    | 79/79, oba buildy                                                         |
| `npm run assets:optimize`                                 | PASS    | 39 oryginałów, 112 wariantów                                              |
| `npm run typecheck`                                       | PASS    | Frontend/backend/shared, testy i narzędzia; potwierdzono w końcowym check |
| `npm run lint`                                            | PASS    | ESLint: zero błędów i ostrzeżeń w końcowym check                          |
| `npm run format:check`                                    | PASS    | Wszystkie pliki zgodne z Prettier; ponowione po uzupełnieniu raportu      |
| `npm run test`                                            | PASS    | **120/120**: 113 frontend, 5 API, 2 lokalne bindingi                      |
| `npm run build`                                           | PASS    | Vite i lokalny bundle Workera; bez deploy                                 |
| Końcowe `npm run check`                                   | PASS    | Typecheck, lint, format, 120/120 testów, oba buildy; exit 0               |
| `npm run test:e2e`                                        | PASS    | **57/57**: zachowane 38 + 19 nowych scenariuszy                           |
| `node scripts/verify-portal-build.mjs`                    | PASS    | Rzeczywisty build na 4173; cztery trasy i cztery warianty hero            |
| `npm audit --json --cache /tmp/dobre-wariaty-npm-cache`   | PASS    | **0 podatności**; bez aktualizacji pakietów                               |
| Integralność 243 zachowywanych plików                     | PASS    | Brak zmian SHA-256                                                        |
| Firefox, Safari/WebKit, fizyczne telefony, czytnik ekranu | NOT RUN | Poza faktycznie wykonanym zakresem środowiska                             |

**19. Jednostkowe:** 41 nowych przypadków obejmuje fabryki danych, odbiór/duplikaty/błąd/reset, wspólne UI, nowe/przerwane/ochronione serie, ranking 0–3/własny/nieznany, cele i wykonanie wyzwania, procenty bez celu/powyżej celu, brak miniatury, dozwolone i wrogie URL, cztery krajobrazy/fallback oraz niezależne sekcje. Pozostałe 72 testy frontendu zachowano.

**20. Integracyjne:** 5 dotychczasowych testów API i 2 lokalne bindingów D1/R2. Początkowa próba uruchomienia w sandboxie zakończyła się EPERM nasłuchu 127.0.0.1 (118 PASS, 2 niewykonane wskutek błędu inicjalizacji). Ponowienie poza sandboxem dało 120/120. Nie pomijano testów ani nie używano zdalnych zasobów.

**21. Playwright:** 19 nowych scenariuszy sprawdza wszystkie sekcje, DOM, desktop 2/3+1/3, cztery skórki, krajobrazy, pierwszy ekran telefonu, gościa, kontekstowe zaproszenie, podwójny odbiór, synchronizację całego portalu, zmianę skórki/nawigację/reset, stany danych, retry, link filmu z przechwyconym lokalnie celem, dziewięć szerokości/długie dane, klawiaturę, reduced motion i rzeczywistą zmianę solar. Matryce nie zgłosiły błędów konsoli, uszkodzonych zasobów, obcych requestów ani mutacji API.

Pierwszy przebieg nowych E2E miał 47 PASS / 10 FAIL z powodu literówki selektora `daily-activity` zamiast `daily-activity-module`. Poprawiono selektor, zachowując asercje. Następny pełny przebieg: 57/57. Po końcowym dopracowaniu procentu i zachowaniu przycisku w DOM pełny zestaw ponownie zakończył się wynikiem **57/57** (1,4 min).

Celowe aktualizacje regresji: biblioteka 37→39 i dekodowanie nowych obrazów; początkowa seria użytkownika 127→126 zgodnie ze scenariuszem odbioru; nowa etykieta gościa „Dołącz po swoje PS”; screenshoty regresji 01B trafiają do `test-results/stage-01b-regression`, aby nie nadpisywać historii. Nie usunięto żadnego wcześniejszego scenariusza.

**22. Narzędzia:** końcowy check przeszedł. W trakcie kontroli poprawiono wymagany domyślny parametr `valueText` zgłoszony przez ESLint i format trzech plików wskazanych przez Prettier; żadnej reguły nie wyłączono. Audyt nie wykazał podatności. Ostrzeżenie terminalowe `NO_COLOR` ignorowane z powodu `FORCE_COLOR` pochodzi z uruchamiania Playwright; nie jest błędem aplikacji. Nie wyciszano błędów ani nie stosowano `audit fix --force`.

**23. Build produkcyjny:** lokalny Vite preview sprawdził `/`, `/ustawienia`, `/profil`, `/design-system`, parametry `podglad=uzytkownik&scenariusz=claimed`, brak przełączników i fikcyjnego konta, brak odbioru demo, 11 obszarów/8 pustych sekcji, brak osobistych PS, działające zaproszenie, zachowanie motywu po odświeżeniu i dekodowanie krajobrazów w czterech wariantach. Bez publikacji.

## 24. Przeglądarki i rozmiary

Ubuntu 24.04.2, Chromium **159.0.8154.6** dostarczony przez Playwright. Projekt `desktop-chromium`, projekt `mobile-chromium` z emulacją Pixel 5 (390×844) dla zachowanych testów fundamentu, dodatkowy kontekst dotykowy i zmienne viewporty portalu. Nowa matryca home zmienia viewport desktopowego Chromium; nie jest testem fizycznego telefonu.

Szerokości: **320, 360, 390, 430, 768, 1024, 1280, 1440, 1920 px**. Ponadto 844×390 i 390×360, font-size 200% przy 720×500, dotychczasowa kontrola reflow odpowiadającego 200% zoom przy 720 CSS px, długie nazwy/tytuły, 999 999 999 PS i 100 000 dni. To test reflow i powiększenia tekstu, nie sterowanie natywnym menu zoom przeglądarki. Sprawdzono safe-area w kodzie; fizycznego notcha nie testowano. Nie deklarujemy automatycznej zgodności z Safari i Firefox.

## 25. Screenshoty i plansze

Katalog: [assets/screenshots/etap-01c](assets/screenshots/etap-01c/). **36 rzeczywistych zrzutów: 25 pełnych stron, 4 pierwsze ekrany mobilne, 7 zrzutów modułu; dodatkowo 6 plansz — razem 42 PNG.** Screenshoty czekają na `img.decode`, fonty i zakończenie skończonych przejść. Nie są makietami; plansze jedynie skalują i zestawiają zrzuty, z podpisami poza aplikacją.

| Widok                                        | Pliki                                                                                                                                                   |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cztery pełne desktopowe strony z menu 240 px | `desktop-adventure-light.png`, `desktop-adventure-dark.png`, `desktop-gaming-light.png`, `desktop-gaming-dark.png`                                      |
| Cztery pełne mobilne strony                  | `mobile-adventure-light.png`, `mobile-adventure-dark.png`, `mobile-gaming-light.png`, `mobile-gaming-dark.png`                                          |
| Pierwszy ekran 390×844                       | Te same cztery nazwy mobilne z przyrostkiem `-first.png`                                                                                                |
| Menu 72 px, tablet, mały/duży ekran          | `desktop-collapsed.png`, `width-768.png`, `width-320.png`, `width-1920.png`                                                                             |
| Gość                                         | `guest-desktop.png`, `guest-mobile.png`                                                                                                                 |
| Przed/po odbiorze                            | `reward-before.png`, `reward-after.png`, `module-before.png`, `module-after.png`                                                                        |
| Nowy/przerwana/ochrona/błąd nagrody          | `state-new.png`, `state-broken.png`, `state-protected.png`, `state-claim-error.png` i odpowiadające `module-*.png`                                      |
| Puste/częściowe dane, błąd/ładowanie         | `state-empty.png`, `state-partial.png`, `state-section-error.png`, `state-section-loading.png`, `state-reward-loading.png`, `module-reward-loading.png` |

Plansze do szybkiej oceny:

- [Desktop — cztery warianty](assets/screenshots/etap-01c/comparison-desktop.png).
- [Telefon — cztery pierwsze ekrany](assets/screenshots/etap-01c/comparison-mobile.png).
- [Gość i użytkownik](assets/screenshots/etap-01c/comparison-guest-member.png).
- [Nagroda przed i po odbiorze](assets/screenshots/etap-01c/comparison-reward.png).
- [Sześć stanów codziennej aktywności](assets/screenshots/etap-01c/comparison-daily-states.png).
- [Dane i pusta społeczność](assets/screenshots/etap-01c/comparison-data-empty.png).

Historyczne 77 screenshotów 01A/01A.1/01B pozostają nietknięte. [Widok 01B przed zmianą](assets/screenshots/etap-01b/desktop-adventure-light-expanded.png) umożliwia porównanie poprzedniej strony z [pełnym widokiem 01C](assets/screenshots/etap-01c/desktop-adventure-light.png).

## 26. Ograniczenia i znane problemy

Brak backendu funkcjonalnego strony, rzeczywistych kont, nagród, rankingu i aktualności; to zatwierdzony zakres demonstracyjny. Brak dostarczonego URL filmu — domyślnie nie ma przycisku udającego film. Miniatura jest wyraźnie opisana jako przykładowa ilustracja, nie kadr z materiału. Stałe daty demo nie przesuwają się automatycznie. Brak danych produkcyjnych skutkuje uczciwymi pustymi sekcjami.

Na bardzo szerokim lub wysokim ekranie długości kart mogą się różnić; nie rozciągano krótszych kart do sztucznej wspólnej wysokości. Miniatury i krajobrazy korzystają z `object-fit: cover`, więc ich kadr zależy od proporcji ekranu. Nie ujawniono blokującego błędu wizualnego w sprawdzonych widokach. Kontrole klawiatury i kontrastu tokenów nie zastępują pełnego audytu czytnikiem ekranu. Ograniczenia przeglądarek podano powyżej.

## 27. Samodzielne decyzje techniczne

DW-019 i DW-020: modele prezentacyjne po stronie frontendu zamiast przedwczesnego shared/API, gotowe snapshoty zamiast wzorów ekonomii, pamięć store bez persistence, jawny tydzień demo, matchMedia 1280 px dla zgodnej kolejności DOM, rozszerzenie BaseProgressBar o opcjonalny tekst rzeczywistego procentu, ścisły wybór hostów i ścieżek filmów, wariant 1404 px bez sztucznego powiększania. Wszystko mieści się w zatwierdzonym zakresie. Nie podjęto nowych decyzji biznesowych.

## 28. Odstępstwa od specyfikacji

Brak odstępstw zmieniających zatwierdzony zakres. Przykładowe nazewnictwo HomePage dostosowano do istniejącego HomeView. Trzeci przedmiot nie został dodany — zgodnie z poleceniem użyto dwóch zatwierdzonych. Opcjonalna referencja przyszłego wyglądu nie była dostępna. Rzeczywisty test Firefox/Safari i fizycznych urządzeń nie został wykonany; raport nie przypisuje mu PASS.

## 29. Elementy odłożone

01D — właściwe podstrony. 01E — animacje kapucynki, kompasu/latarenki i odbioru PS. 01F lub po premierze — własne ikony, przebudowa menu, graficzne awatary, pełnoekranowy krajobraz, przezroczysty sidebar/nagłówek, indywidualne ilustracje kart, twórca na drążku, podium rankingu, dłonie z sercem, dopracowanie roślinności/narożników. Mapa świata nadal odłożona. Produkcyjne mechaniki, autoryzacja, integracje i ekonomia wymagają osobnego zatwierdzenia. Żaden z tych punktów nie jest automatycznym zobowiązaniem do wdrożenia.

## 30. Ręczne sprawdzenie

```bash
cd /home/user/Projekty/dobre-wariaty
export PATH="$HOME/.nvm/versions/node/v22.23.4/bin:$PATH"
npm run dev
```

Jeżeli serwer już działa, otwórz istniejący zamiast uruchamiać drugi. Na świeżej kopii najpierw `npm ci`; zależności w obecnym katalogu są zainstalowane. Frontend: http://127.0.0.1:5173, Worker: http://127.0.0.1:8787/api/v1/health.

1. Otwórz `/` jako gość. Sprawdź publiczne sekcje i zaproszenie po kliknięciu „Dołącz po swoje PS”.
2. Otwórz `/?podglad=uzytkownik`. Odbierz nagrodę raz; porównaj nagłówek, portfel, serię, własny ranking i profil.
3. Przejdź linkiem do Ustawień, zmień skórkę/motyw i wróć na Start. Wynik pozostaje; nie odświeżaj aplikacji w tym kroku.
4. W Ustawieniach rozwiń narzędzia scenariuszy. Wybierz nowego użytkownika, przerwaną/ochronioną serię, puste/częściowe dane, błąd lub loading. Reset odtwarza początek. `claim-error` zgłasza błąd po pierwszym kliknięciu, drugie działa.
5. Ustaw niezależny stan dowolnej sekcji, wariant TOP 3, nieznane wykonanie treningu lub pomaganie 125%. Wróć na Start i użyj retry.
6. Porównaj cztery wyglądy przy 390×844 i 1440 px, menu 240/72 px, kolejność telefonu i widoczność przycisku bez scrolla.
7. Otwórz `/design-system#home-landscapes` i sprawdź oba nowe krajobrazy.

Lista parametrów scenariuszy jest w [README](../README.md). Pełna weryfikacja (najpierw zatrzymaj dev, bo E2E uruchamia własny serwer):

```bash
npm run check
PLAYWRIGHT_BROWSERS_PATH=/tmp/dobre-wariaty-playwright npm run test:e2e
PLAYWRIGHT_BROWSERS_PATH=/tmp/dobre-wariaty-playwright node scripts/verify-portal-build.mjs
node scripts/compose-home-screenshots.mjs
npm audit
```

Niestandardowa ścieżka Chromium odpowiada temu środowisku. W nowym środowisku zainstaluj Chromium przez `npx playwright install chromium` i użyj właściwego katalogu.

## 31. Stan Git

`feature/stage-01c`, niezacommitowane zmiany implementacyjne i dokumentacyjne oraz nowe pliki/screenshoty. Zachowano początkowe zmiany właściciela, w tym raport 01B. Nie wykonano commit, push, merge, rebase, reset, clean ani deploy. Nie utworzono zasobów w chmurze. Gałąź i diff pozostają do oceny właściciela.

## 32. Rekomendacja

**Gotowe do ręcznej akceptacji etapu 01C.** Wszystkie kryteria techniczne wskazane w zleceniu zostały spełnione w zweryfikowanym środowisku Chromium. Ostateczna ocena wyglądu i akceptacja należą do właściciela. Ograniczenia środowiska oraz brak opcjonalnej referencji są jawnie opisane. Nie rozpoczęto 01D ani następnych etapów.

# Raport etapu 01A.1 — dopracowanie stylistyki

Data: 2026-12-09. Gałąź: `feature/stage-01a`. Status: **zaimplementowany, gotowy do weryfikacji wizualnej właściciela**. Etap 01B nie został rozpoczęty.

## 1. Zakres wykonania

Rozwinięto istniejący system, zachowując architekturę Vue, dwie skórki, cztery kombinacje, wszystkie dotychczasowe sekcje galerii i testy. Zmieniono charakter komponentów przez geometrię, materiały CSS, relief, gradienty, ramki i oświetlenie. Efekty mają hierarchię: informacje pozostają spokojne; główne działania, serie i nagrody są mocniej wyróżnione.

Zachowano 37 oryginalnych grafik, 106 wariantów WebP, centralny katalog, astronomię SunCalc/Warszawa, store i zapis preferencji, warstwy otoczenia oraz backend/shared. Nie dodano zależności, nowych grafik, tabel, mechanik punktowych lub infrastruktury.

## 2. Zmienione komponenty

| Komponent / plik            | Zmiana                                                                                                                                                                                                                                          |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BaseButton                  | Primary/gold: gradient, górny refleks, podstawa i cień, podniesienie przy hover/fokusie oraz wciśnięcie active. Secondary/ghost spokojne. Disabled/loading bez reliefu, refleksu i transformacji; zachowane native disabled, aria-busy i fokus. |
| BaseCard                    | Papierowa lub geometryczna faktura CSS. Default spokojny; elevated ma głębię; highlighted obramowanie skórki; reward podwójną złotą ramkę, narożniki i światło.                                                                                 |
| BaseProgressBar             | Zagłębiony tor, zaokrąglone wypełnienie gradientowe i nieruchomy refleks. Zachowane ograniczenie 0–100 i ARIA.                                                                                                                                  |
| BaseModal / BaseTooltip     | Akcentowana górna krawędź, wewnętrzna ramka i cień. Zachowane otwieranie, Escape, fokus, zamykanie poza tooltipem i dotyk.                                                                                                                      |
| CoinDemo                    | Rant CSS 12 px z 48 segmentów, rowkowanie i złote refleksy. Zachowane ręczny start/stop, strony, orientacja TJM i reduced motion.                                                                                                               |
| PortalExamples              | Zachowane sześć przykładów oraz nowa aktywna seria; większe grafiki, czytelniejsze dane i odmienna intensywność dekoracji.                                                                                                                      |
| PortalExampleCard — nowy    | Wspólna prezentacja wyzwania, serii i nagrody używana przez galerię oraz porównanie.                                                                                                                                                            |
| AppearanceComparison — nowy | Cztery lokalne kombinacje tego samego zestawu komponentów, bez store, API lub zapisu preferencji.                                                                                                                                               |
| DesignSystemView            | Jedenasta sekcja porównania, aktualne opisy, kontekstowe cienie i poświaty grafik.                                                                                                                                                              |
| global.scss / tokens.css    | Materiały i geometria skórek, natywne kontrolki w kolorach motywu, suwak, checkbox/select i lokalny color-scheme.                                                                                                                               |

Kontrakty komponentów bazowych nie zmieniły się. Przykłady z nowymi propsami są komponentami galerii, nie modelem biznesowym portalu.

## 3. Tokeny i różnice skórek

Zachowano bazowe kolory tekstów i powierzchni. Zmieniono gradienty primary, promienie, wybrane cienie/poświaty i czas reakcji gamingowej skórki. Dodano:

- Przyciski: `button-depth`, `button-relief`, `button-edge`, `button-gloss`, `gradient-gold`, `gold-edge`, `gold-relief`.
- Materiały i ramki: `material-light`, `card-light`, `card-inset`, `reward-border`, `reward-light`, `texture-size`, `ornament-size/angle/border-width/radius`.
- Statystyki i grafiki: `stat-border/radius/shadow`, `art-shadow`, `art-halo`, `streak-light`.
- Kontrolki: `progress-track`, `progress-gradient`, `control-inset`.
- Moneta: `coin-edge`, `coin-edge-light`, `coin-edge-shadow`.

| Obszar       | Przygodowa                              | Gamingowa                                                    |
| ------------ | --------------------------------------- | ------------------------------------------------------------ |
| Kształt      | Miękkie, szerokie zaokrąglenia          | Asymetryczne narożniki, geometryczne romby                   |
| Materiał     | Drobna faktura papieru, ciepłe ramki    | Ukośne linie CSS, chłodne refleksy                           |
| Przyciski    | Zielony relief 4 px, łagodna reakcja    | Fioletowy relief 5 px, szybsza reakcja i mocniejszy gradient |
| Statystyki   | Zagłębione, obłe pola                   | Kontrastowe bloki z cyjanowym paskiem                        |
| Jasny motyw  | Krem, oliwka i słoneczne światło        | Jasne lawendowe powierzchnie i kolorowe refleksy             |
| Ciemny motyw | Leśna zieleń i ciepły blask latarni     | Głęboki granat/fiolet, neonowe akcenty i głębszy cień        |
| Nagrody      | Ciepły złoty przedmiot w ozdobnej ramce | Złota ramka, fioletowa poświata i chłodne światło            |

Refleks przycisku trwa 520 ms i występuje wyłącznie po interakcji. Został ograniczony do górnych 6 px, aby nie rozjaśniać tła pod tekstem. Karty informacyjne mają słabszą fakturę niż nagrody. Nie dodano ciągłego połysku, unoszących się dekoracji ani efektów hover sugerujących kliknięcie statycznej grafiki.

## 4. Przykłady i porównanie

Siedem przykładów: Wyzwanie TJM (duży dzień 127, 42 pompki, 12 podciągnięć), codzienna aktywność (+2 PS i duża moneta), aktywna seria (127 dni i płomień), tarcza serii, pomaganie z kapucynką z sercem i 62% postępu, wpis rankingu (przykładowe miejsce 01, nazwa i 1420 PS) oraz spokojna aktualność.

Wartości są wyłącznie demonstracyjne. Przycisk „Odbierz — demonstracja” pokazuje komunikat, że punkty nie zostały przyznane. Nie zmienia wartości PS, nie zapisuje danych i nie wysyła żądania do API. Nie ustalono cen, warunków zdobywania ani harmonogramu wyzwania.

Porównanie przedstawia te same trzy karty, primary, gold i pasek 64% w czterech wrapperach data-skin/data-theme. Cztery kolumny od 1200 px, dwie od 700 px, jedna na telefonie. Bez czterech kopii implementacji i bez ingerencji w globalne preferencje. Wszystkie akcje pozostają lokalnymi komunikatami demonstracji.

## 5. Moneta

Awers i rewers nadal pochodzą z zatwierdzonych bitmap. Ich płaszczyzny leżą po obu stronach rantu, w odległości ±6 px od środka. 48 krótkich powierzchni tworzy stylizowany walec o promieniu 87 px; nakładanie krawędzi ogranicza szczeliny. Gradienty oraz powtarzalne drobne pasy imitują metal i rowkowanie.

Przy 90° pozostaje widoczny złoty pasek grubości około 12 px, zamiast zanikania monety. Przy obrocie ukośnym widać ilustrację i rant jednocześnie. Rewers ma własne rotateY(180deg), więc obrót rodzica o 180° pokazuje TJM bez lustrzanego odbicia. Testy zatrzymują rzeczywistą animację na 90° i 72° do wykonania powtarzalnych zrzutów; nie zastępują obrazu makietą.

To przybliżenie CSS, bez Three.js, GLB i fizycznej symulacji oświetlenia. Refleksy są związane z segmentami i zmieniają widoczność podczas obrotu. Niewielkie różnice obrysu stron wynikają z oryginalnych marginesów; nie retuszowano ilustracji. Ruch rozpoczyna wyłącznie użytkownik. Reduced motion blokuje obrót, pozostawiając ręczny wybór strony.

## 6. Weryfikacja

Środowisko: Ubuntu 24.04, Node **22.23.4**, npm **10.9.9**, Chromium Playwright **159.0.8154.6**. Brak zmian pakietów lub lockfile; wersje stacku w [TOOLCHAIN](TOOLCHAIN.md). Kontrole składowe uruchomiono także w rzeczywistym łańcuchu `npm run check`.

| Polecenie / kontrola                                  | Wynik   | Liczba / szczegóły                                                                                                                         |
| ----------------------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| npm run typecheck                                     | PASS    | Frontend, backend, shared, narzędzia i testy                                                                                               |
| npm run lint                                          | PASS    | 0 błędów i ostrzeżeń ESLint                                                                                                                |
| npm run format:check                                  | PASS    | Prettier                                                                                                                                   |
| npm run test                                          | PASS    | **58/58** — zachowane 51 frontendowych, 5 API i 2 lokalne D1/R2                                                                            |
| npm run build                                         | PASS    | Vite i lokalny bundle Workera; bez wdrożenia                                                                                               |
| npm run check                                         | PASS    | Pełny łańcuch typów, lint, formatowania, testów i buildu                                                                                   |
| npm run test:e2e                                      | PASS    | **28/28**, bez pominiętych; końcowy przebieg 41,5 s; zachowane wcześniejsze 26 scenariuszy i dwa nowe                                      |
| npm audit --json --cache /tmp/dobre-wariaty-npm-cache | PASS    | **0 podatności**; bez audit fix i zmian zależności                                                                                         |
| Responsywność czterech kombinacji                     | PASS    | 320, 390, 768, 1024, 1440 px; brak poziomego przewijania i przecięcia kart z dekoracjami                                                   |
| Przyciski i siedem kart                               | PASS    | Każdy wariant przy 1440 i 390 px; klawiatura, focus/active, disabled/loading, natywny suwak                                                |
| Izolacja porównania                                   | PASS    | Cztery kombinacje, 1440 i 390 px; root i preferencje bez zmian; komunikaty lokalne                                                         |
| Moneta i reduced motion                               | PASS    | Start/stop, poprawny rewers, widoczny rant, ograniczenie ruchu                                                                             |
| Kontrast semantyczny                                  | PASS    | Pary tekst/powierzchnia oraz końce gradientów primary, gold i panelu akcentowego ≥4,5:1                                                    |
| Grafiki w przeglądarce                                | PASS    | 37/37 dekoduje się; brak błędów HTTP grafik i błędów runtime galerii                                                                       |
| Zachowanie plików chronionego zakresu                 | PASS    | 178 plików porównanych SHA-256, 0 zmian: oryginały, WebP, wcześniejsze zrzuty, backend/shared, solar/store, główny package.json i lockfile |
| Firefox, WebKit, fizyczne telefony, czytniki ekranu   | NOT RUN | Obecna macierz obejmuje Chromium i emulację viewportu/dotyku                                                                               |
| Benchmark GPU, Lighthouse                             | NOT RUN | Nie wykonano laboratoryjnego pomiaru wydajności                                                                                            |

Końcowy build: główny JS 204,66 kB (gzip 72,32 kB), leniwy chunk galerii 81,70 kB (gzip 33,19 kB), główny CSS 30,61 kB (gzip 7,68 kB), CSS galerii 13,69 kB (gzip 3,36 kB). To rozmiary plików, nie pomiar czasu ładowania.

Nowe E2E sprawdzają w praktyce interakcje i stan dostępności przycisków, obsługę suwaka klawiaturą, siedem kart, lokalne komunikaty bez zapisu/API, cztery odizolowane podglądy oraz brak overflow. Zachowane testy obejmują m.in. astronomię, migrację preferencji, bootstrap, modal/fokus, tooltip/dotyk, otoczenie, API i lokalne bindingi. Test monety rozszerzono o rant; test kontrastu o złoty gradient.

Pierwszy start `npm run dev` napotkał wcześniejszy działający serwer tego projektu na 5173. Po sprawdzeniu procesu i zgodzie narzędzia zakończono lokalny Vite; pełne E2E uruchomiło własne dwa serwery. Nie zmieniano konfiguracji portów ani nie włączano reuseExistingServer. Po testach przywrócono wcześniej działający lokalny serwer dev dla wygodnej oceny galerii. Komunikaty NO_COLOR/FORCE_COLOR dotyczą koloru logów Playwright, nie błędów aplikacji.

## 7. Rzeczywiste zrzuty ekranu

Nowe zrzuty znajdują się w `docs/assets/screenshots/etap-01a-1/`. **33 PNG** z działającej aplikacji. Zrzuty sekcji obejmują całą jej wysokość; pliki mobilne są celowo długie. Nie są to wizualizacje wygenerowane.

| Wariant           | Przyciski desktop / telefon                                                                                                                   | Karty desktop / telefon                                                                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Przygodowa jasna  | [1440](assets/screenshots/etap-01a-1/buttons-adventure-light-1440.png) / [390](assets/screenshots/etap-01a-1/buttons-adventure-light-390.png) | [1440](assets/screenshots/etap-01a-1/cards-adventure-light-1440.png) / [390](assets/screenshots/etap-01a-1/cards-adventure-light-390.png) |
| Przygodowa ciemna | [1440](assets/screenshots/etap-01a-1/buttons-adventure-dark-1440.png) / [390](assets/screenshots/etap-01a-1/buttons-adventure-dark-390.png)   | [1440](assets/screenshots/etap-01a-1/cards-adventure-dark-1440.png) / [390](assets/screenshots/etap-01a-1/cards-adventure-dark-390.png)   |
| Gamingowa jasna   | [1440](assets/screenshots/etap-01a-1/buttons-gaming-light-1440.png) / [390](assets/screenshots/etap-01a-1/buttons-gaming-light-390.png)       | [1440](assets/screenshots/etap-01a-1/cards-gaming-light-1440.png) / [390](assets/screenshots/etap-01a-1/cards-gaming-light-390.png)       |
| Gamingowa ciemna  | [1440](assets/screenshots/etap-01a-1/buttons-gaming-dark-1440.png) / [390](assets/screenshots/etap-01a-1/buttons-gaming-dark-390.png)         | [1440](assets/screenshots/etap-01a-1/cards-gaming-dark-1440.png) / [390](assets/screenshots/etap-01a-1/cards-gaming-dark-390.png)         |

Porównanie: [cztery kolumny](assets/screenshots/etap-01a-1/comparison-1440.png), [telefon](assets/screenshots/etap-01a-1/comparison-390.png). Moneta: [rant 90°](assets/screenshots/etap-01a-1/coin-edge.png), [ukośnie 72°](assets/screenshots/etap-01a-1/coin-edge-oblique.png), [awers](assets/screenshots/etap-01a-1/coin-front.png), [rewers](assets/screenshots/etap-01a-1/coin-reverse.png), [obrót](assets/screenshots/etap-01a-1/coin-rotation.png).

Otoczenie: [dzień](assets/screenshots/etap-01a-1/environment-day.png), [noc](assets/screenshots/etap-01a-1/environment-night.png). Osiem pozostałych zrzutów pokazuje początek galerii we wszystkich kombinacjach przy 1440/390 px.

Zachowano **13 wcześniejszych zrzutów 01A**. Można porównać: [otoczenie przed](assets/screenshots/environment-day.png) i [po](assets/screenshots/etap-01a-1/environment-day.png), [monetę przed](assets/screenshots/coin-rotation.png) i [po](assets/screenshots/etap-01a-1/coin-edge-oblique.png), [początek galerii przed](assets/screenshots/gaming-dark-1440.png) i [po](assets/screenshots/etap-01a-1/gaming-dark-1440.png). Dawne zrzuty nie zawierały pełnych sekcji przycisków i kart, a klatki monety mają różne kąty; nie przedstawiamy ich jako identycznie kadrowanego testu różnic pikselowych.

## 8. Dokumentacja i samodzielne decyzje

Zaktualizowano AGENTS, README, DESIGN_SYSTEM, DECISIONS, REQUIREMENTS, ROADMAP, ARCHITECTURE i CHANGELOG. Dodano niniejszy raport. Historyczny raport 01A, audyt materiałów oraz dokumenty ekonomii/bazy pozostają bez zmian.

DW-013 odnotowuje zakres zatwierdzony przez właściciela; DW-014 oddzielnie opisuje robocze wybory techniczne agenta: tokeny i CSS, geometrię rantu, czas refleksu, współdzielone przykłady, progi układu porównania i aktualizację progress bez animacji szerokości. Nie podjęto nowych decyzji biznesowych.

## 9. Ograniczenia i ocena gotowości

- Wygląd, intensywność efektów i proporcje pozostają do oceny właściciela. Nie stwierdzono nachodzenia dekoracji na karty, poziomego przewijania ani lustrzanego rewersu w sprawdzonym Chromium.
- Moneta jest segmentowym przybliżeniem CSS; brak fizycznego modelu światła i pomiaru GPU na słabym urządzeniu. Przezroczyste marginesy oryginałów mogą dawać niewielką różnicę styku z rantem.
- Automatyczny kontrast dotyczy semantycznych par i gradientów, a nie każdego piksela ilustracji. Dekoracje są subtelne, nie stanowią jedynego nośnika informacji; nie deklarujemy pełnego audytu/certyfikatu WCAG.
- Fonty systemowe mogą różnić się między systemami. Nie testowano Firefox/WebKit, fizycznych urządzeń i czytników ekranu.
- Porównanie na telefonie jest długą sekcją jednej kolumny. To narzędzie oceny systemu, nie docelowy layout portalu.
- Nie implementowano produkcji, kont, punktów, logiki serii, cen, integracji ani rzeczywistego rankingu. Aktualny fundament jest gotowy do **akceptacji dopracowanego etapu 01A**; rozpoczęcie 01B wymaga osobnego zlecenia.

## 10. Uruchomienie i Git

```bash
cd /home/user/Projekty/dobre-wariaty
export PATH="$HOME/.nvm/versions/node/v22.23.4/bin:$PATH"
npm run dev
```

Galeria: **http://127.0.0.1:5173/design-system**; porównanie: **http://127.0.0.1:5173/design-system#comparison**. Backend health: http://127.0.0.1:8787/api/v1/health. Instalacja zależności na świeżym checkout: `npm ci`; lokalnie zależności były już zainstalowane. Ctrl+C zatrzymuje oba procesy. Do testów w tym środowisku: `PLAYWRIGHT_BROWSERS_PATH=/tmp/dobre-wariaty-playwright npm run test:e2e`.

Przed zadaniem gałąź `feature/stage-01a` zawierała niezatwierdzone zmiany 01A. Kontynuowano na niej bez resetowania plików i bez zastępowania projektu. Zmiany 01A.1 są lokalne. Nie wykonano **commit, push, merge ani deploy**. Nie utworzono zasobów zdalnych ani nie zmieniono globalnych narzędzi.

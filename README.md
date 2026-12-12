# Dobre Wariaty

Portal społeczności TJM — Dobre Wariaty. Etapy 00–01C są zaakceptowane. Etap 01D.1 rozszerza ranking, profile publiczne i Wyzwanie TJM, wyłącznie z izolowanymi danymi demonstracyjnymi. Zachowuje layout, cztery wyglądy i solar. Produkcyjne konta, PS, administracja i integracje platform nie są wdrożone. Raport: [ETAP_01D1_REPORT](docs/ETAP_01D1_REPORT.md).

## Wymagania

- Ubuntu 24.04 LTS (środowisko weryfikacji: 24.04.2, x86_64).
- Node.js **22.23.4**, npm **10.9.9**, Git.
- Przeglądarka Chromium dostarczana przez Playwright dla E2E.
- Wolne porty 5173 i 8787; środowisko musi pozwalać na uruchamianie lokalnych procesów i nasłuch TCP.

Node 18 z systemowego /usr/bin/node nie jest zgodny. Projekt odrzuca niewłaściwe wersje przez engines i engine-strict. Nie wymaga konta Cloudflare, logowania ani zasobów w chmurze. Dokładne wersje pakietów: [TOOLCHAIN](docs/TOOLCHAIN.md).

## Ubuntu — przygotowanie Node

Jeśli korzystasz z nvm, w katalogu repozytorium wykonaj:

```bash
source "$HOME/.nvm/nvm.sh"
nvm install
nvm use
node --version
npm --version
```

W środowisku właściciela Node jest już zainstalowany. Można wybrać go wyłącznie dla bieżącego terminala:

```bash
export PATH="$HOME/.nvm/versions/node/v22.23.4/bin:$PATH"
node --version
npm --version
```

Na nowym Ubuntu x86_64 bez nvm można pobrać oficjalne archiwum do katalogu użytkownika (wymaga curl, tar, xz-utils i sha256sum):

```bash
mkdir -p "$HOME/.local/share/dobre-wariaty-node"
cd "$HOME/.local/share/dobre-wariaty-node"
curl --fail --remote-name https://nodejs.org/dist/v22.23.4/node-v22.23.4-linux-x64.tar.xz
curl --fail --remote-name https://nodejs.org/dist/v22.23.4/SHASUMS256.txt
sha256sum --check --ignore-missing SHASUMS256.txt
# Kontynuuj wyłącznie po wyniku OK dla pobranego archiwum.
tar -xf node-v22.23.4-linux-x64.tar.xz
export PATH="$HOME/.local/share/dobre-wariaty-node/node-v22.23.4-linux-x64/bin:$PATH"
node --version
npm --version
```

Na ARM64 użyj archiwum linux-arm64. Polecenia export dotyczą tylko bieżącej sesji i nie zmieniają globalnych narzędzi. W nowym terminalu ponownie wybierz Node przez nvm use lub export PATH.

## Instalacja i uruchomienie

W tym środowisku katalog projektu to /home/user/Projekty/dobre-wariaty. Na innym komputerze dostosuj ścieżkę:

```bash
cd /home/user/Projekty/dobre-wariaty
npm ci
npm run dev
```

- Frontend: http://127.0.0.1:5173
- Ustawienia: http://127.0.0.1:5173/ustawienia
- Galeria: http://127.0.0.1:5173/design-system
- Zachowany ekran techniczny i stan API: http://127.0.0.1:5173/design-system/fundament
- Podgląd użytkownika, wyłącznie w dev: http://127.0.0.1:5173/?podglad=uzytkownik
- Backend: http://127.0.0.1:8787/api/v1/health
- API przez proxy: http://127.0.0.1:5173/api/v1/health

Oczekiwana odpowiedź: `{"status":"ok","service":"dobre-wariaty-api"}`. Dev uruchamia oba procesy; Ctrl+C zatrzymuje oba. Frontend używa względnej ścieżki /api, przekazywanej lokalnie przez Vite do Workera na 8787. Osobno można użyć npm run dev:frontend i npm run dev:backend w dwóch terminalach.

Nie trzeba kopiować plików środowiskowych. Opcjonalnie skopiuj backend/.dev.vars.example do backend/.dev.vars, aby zmienić LOG_LEVEL (info, error, silent). Nie zapisuj sekretów w VITE_*, ponieważ trafiają do przeglądarki. Rzeczywiste .env i .dev.vars są ignorowane przez Git.

## Polecenia

| Polecenie               | Znaczenie                                                |
| ----------------------- | -------------------------------------------------------- |
| npm run dev             | Frontend i lokalny Worker jednocześnie                   |
| npm run dev:frontend    | Vite na 5173                                             |
| npm run dev:backend     | Wrangler --local na 8787, bez telemetrii                 |
| npm run build           | Build Vite i lokalne bundlowanie Workera przez esbuild   |
| npm run typecheck       | Typy frontend/backend/shared oraz narzędzi i testów      |
| npm run lint            | ESLint bez dozwolonych ostrzeżeń                         |
| npm run format          | Formatuje pliki Prettierem                               |
| npm run format:check    | Sprawdza formatowanie                                    |
| npm run test            | Vitest: frontend, API, rzeczywiste lokalne D1/R2         |
| npm run test:e2e        | Playwright: desktop i viewport 390 px                    |
| npm run check           | typecheck → lint → format:check → test → build           |
| npm run assets:optimize | Regeneruje WebP, manifest i audyt zachowanych oryginałów |

## Testy

```bash
npm run check
npx playwright install chromium
npm run test:e2e
```

Jeśli brakuje bibliotek systemowych Chromium, administrator może jednorazowo wykonać `npx playwright install-deps chromium` (może wymagać sudo i zmienia pakiety systemowe). Nie jest to część npm install ani skryptów projektu. Następnie ponów testy. W środowisku bez możliwości zapisu do domyślnego cache można ustawić PLAYWRIGHT_BROWSERS_PATH na zapisywalny katalog zarówno podczas instalacji przeglądarki, jak i uruchamiania E2E.

E2E samodzielnie uruchamia npm run dev; wcześniej zatrzymaj własny serwer. Konfiguracja nie używa istniejącego serwera, aby nie pomylić wersji aplikacji. Raport: playwright-report/index.html, ślady i zrzuty: test-results. Playwright nie jest uruchamiany przez check ze względu na wymagania przeglądarkowe. Testy D1/R2 potrzebują lokalnego workerd i możliwości utworzenia lokalnego serwera; nie wymagają internetu ani konta Cloudflare.

## Portal po etapie 01C

Domyślnie portal otwiera się jako gość. Podstrony publiczne są dostępne bez konta; osobiste pokazują zaproszenie. Logowanie i rejestracja są opisowymi szkieletami bez formularzy. Strona główna zawiera 11 zatwierdzonych obszarów. Nagroda i seria tworzą wspólny moduł; na telefonie ranking znajduje się przed wyzwaniem TJM. Produkcyjny build pokazuje gościa i uczciwe stany pustych danych.

Menu komputerowe ma szerokość 240/72 px i zapisuje wybór osobno jako `dw-sidebar-v1`. Przy 768–1099 px zwija się automatycznie, zachowując preferencję. Poniżej 768 px działają wysuwane menu oraz Start / Ranking / Targ / Profil / Więcej. Escape, przycisk zamknięcia i kliknięcie poza panelem zamykają nakładkę; nawigacja przenosi fokus do tytułu podstrony.

W dev wejdź na adres z `?podglad=uzytkownik` lub użyj pola „Podgląd deweloperski — fikcyjne dane” w ustawieniach albo sekcji 12 galerii. Wariat01 zaczyna z 1 420 PS i 126 dniami serii. Jednorazowy odbiór +2 PS zmienia demonstrację na 1 422 PS i 127 dni we wszystkich powiązanych widokach. Podgląd trwa w pamięci podczas nawigacji; odświeżenie adresu bez tego parametru przywraca gościa. Nie powstają konta, tokeny ani operacje API. Produkcyjny build ignoruje parametry podglądu/scenariusza, nie pokazuje przełączników ani fikcyjnych danych społeczności. Saldo, seria, dzwonek i awatar otwierają demonstracyjne panele.

Ustawienia zmieniają niezależnie skórkę i tryb motywu oraz pokazują rzeczywisty wariant dnia/nocy i godziny Warszawy. Nie wymagają konta. Mapa świata jest odłożona; przyszła alternatywa ma korzystać z tych samych tras i centralnego katalogu nawigacji.

Pełna lista tras, decyzje i instrukcja odbioru: [raport 01B](docs/ETAP_01B_REPORT.md). Zrzuty portalu: `docs/assets/screenshots/etap-01b/`. Regresyjne zrzuty galerii i layoutu trafiają do ignorowanych `test-results/stage-01a-regression` oraz `test-results/stage-01b-regression`, zachowując historyczne materiały.

## Galeria etapu 01A

Otwórz `/design-system`. Wybierz niezależnie skórkę przygodową/gamingową i motyw naturalny/jasny/ciemny/urządzenia. Nowy użytkownik otrzymuje adventure + solar. Dawne ręczne ustawienie motywu jest zachowane przy migracji. Preferencje zapisują się lokalnie i są stosowane przed startem Vue.

Pierwsze jedenaście sekcji prezentuje komponenty, zatwierdzone logo i kapucynki, awers/rewers PS, przedmioty, puchary, odznaki, przykładowe karty, solar, otoczenie oraz porównanie czterech wariantów obok siebie. W 01A.1 dodano głębię przycisków, odmienne materiały kart, aktywną serię i złoty rant monety. Wszystkie liczby są demonstracyjne. W sekcji solar wybierz lato/zimę, datę Warszawy lub granicę wschodu/zachodu; zmienia się wyłącznie podgląd. Opuszczenie galerii kończy symulację. Moneta zaczyna obrót dopiero po kliknięciu; ograniczony ruch pozwala nadal ręcznie przełączyć jej stronę. W otoczeniu sprawdź dzień/noc, maskotkę za skałą, wyłączenie dekoracji i modal. Sekcja 12 współdzieli nowe menu, nagłówek, dolny pasek oraz panele z portalem. Galeria zachowuje osobny layout warsztatowy.

Obliczenia SunCalc są lokalne — aplikacja nie pobiera geolokalizacji i nie łączy się z serwisem pogodowym. Ręczny motyw ma pierwszeństwo. Polskie godziny są niezależne od strefy urządzenia; dokładny opis i ograniczenia: [DESIGN_SYSTEM](docs/DESIGN_SYSTEM.md).

Pierwotne 37 oryginałów pozostaje bez zmian; z dwoma krajobrazami 01C biblioteka liczy 39. Warianty WebP są dołączone do repozytorium i zwykłe `npm ci` nie wymaga ich ponownej generacji. Po zatwierdzonej zmianie grafik uruchom `npm run assets:optimize`, sprawdź [audyt](docs/ASSET_AUDIT.md) i wykonaj check. Szczegóły dodawania materiałów i skórek opisuje DESIGN_SYSTEM.

Rozszerzone E2E obejmuje cztery kombinacje w szerokościach 320/390/768/1024/1440, dotyk, klawiaturę, kontrolowany zegar i strefy Los Angeles/Tokio. Zrzuty zaakceptowanego wyglądu są w `docs/assets/screenshots/etap-01a-1/`; testy galerii zapisują teraz osobne artefakty regresji. Dawne zrzuty w katalogu nadrzędnym pozostają zachowane. Raport techniczny i stan akceptacji: [ETAP_01A_1_REPORT](docs/ETAP_01A_1_REPORT.md).

## Struktura

- frontend/src: komponenty bazowe/portalowe/otoczenia, layout, widoki, Router, store wyglądu, moduły theme, katalog i grafiki, serwis health i style.
- scripts/optimize-assets.mjs: powtarzalna optymalizacja grafik i audyt.
- tests/fixtures: niezależne referencje USNO dla testów astronomii.
- backend/src: Worker, trasa health, middleware błędów i logowania, typy bindingów.
- backend/tests: testy API i lokalnych zasobów.
- backend/migrations: zasady przyszłych migracji; brak tabel biznesowych.
- shared/src: kontrakty Zod i typy odpowiedzi, publiczne stałe API.
- tests/e2e: testy całej aplikacji.
- docs: dokumentacja biznesowa i techniczna; zasady agentów w [AGENTS.md](AGENTS.md).

## Cloudflare i ograniczenia

backend/wrangler.jsonc jest **wyłącznie lokalny**. DB → dobre-wariaty-db, STORAGE → dobre-wariaty-storage. LOCAL_ONLY_D1_PLACEHOLDER to jawny placeholder emulatora, nie identyfikator produkcyjny. Bindingi mają remote: false, dev używa --local, testy remoteBindings: false i persist: false. Stan dev pozostaje w backend/.wrangler i nie trafia do Git. Testy R2 usuwają swój obiekt i zwalniają emulator.

Build nie uruchamia Wranglera, nie tworzy zasobów i niczego nie publikuje. Nie istnieje skrypt deploy. Konfiguracja produkcji, hosting SPA i zasady routingu wymagają osobnego etapu oraz zgody. Nie należy wdrażać lokalnego pliku konfiguracji.

Health informuje o dostępności API; nie jest kompletnym monitoringiem D1/R2. Brak kont i autoryzacji jest zamierzonym zakresem etapu 00. E2E obejmuje Chromium; inne silniki i urządzenia fizyczne pozostają do późniejszej weryfikacji.

## Dokumentacja

[VISION](docs/VISION.md), [REQUIREMENTS](docs/REQUIREMENTS.md), [ARCHITECTURE](docs/ARCHITECTURE.md), [DESIGN_SYSTEM](docs/DESIGN_SYSTEM.md), [POINTS_ECONOMY](docs/POINTS_ECONOMY.md), [DATABASE](docs/DATABASE.md), [ROADMAP](docs/ROADMAP.md), [DECISIONS](docs/DECISIONS.md), [CHANGELOG](docs/CHANGELOG.md), [TOOLCHAIN](docs/TOOLCHAIN.md).

Nie rozpoczynaj kolejnego etapu ani nie wykonuj commit, push lub wdrożenia bez wyraźnej zgody właściciela.

Historyczny fundament: [raport etapu 00](docs/ETAP_00_REPORT.md). Historia systemu: [raport etapu 01A](docs/ETAP_01A_REPORT.md). Zaakceptowane dopracowanie: [raport 01A.1](docs/ETAP_01A_1_REPORT.md). Aktualny szkielet portalu: [raport 01B](docs/ETAP_01B_REPORT.md).

## Sprawdzenie strony głównej 01C

Przełączniki znajdują się w Ustawieniach lub sekcji 12 galerii: wybierz użytkownika, rozwiń „Scenariusze strony głównej”, wybierz stan i wróć na Start linkiem portalu. Przełączniki sekcji pozwalają niezależnie odtworzyć loading/error/empty/ready oraz warianty rankingu, wyzwania, pomagania i filmu. Retry odtwarza dane tylko danej sekcji. Reset scenariusza przywraca jego początek; zmiana skórki i nawigacja SPA zachowują odbiór.

Bezpośrednie adresy demonstracji:

```text
/?podglad=uzytkownik
/?podglad=uzytkownik&scenariusz=claimed
/?podglad=uzytkownik&scenariusz=new
/?podglad=uzytkownik&scenariusz=broken
/?podglad=uzytkownik&scenariusz=protected
/?podglad=uzytkownik&scenariusz=claim-error
/?podglad=uzytkownik&scenariusz=reward-loading
/?podglad=uzytkownik&scenariusz=empty
/?podglad=uzytkownik&scenariusz=partial
/?podglad=uzytkownik&scenariusz=section-error
/?podglad=uzytkownik&scenariusz=section-loading
/?podglad=uzytkownik&scenariusz=long
```

Błąd odbioru pojawia się po pierwszym kliknięciu w `claim-error`; drugie kliknięcie odzyskuje demonstrację bez podwójnego przyznania. Daty tygodnia i wydarzeń są stałymi przykładami z 7–13 grudnia 2026, niezależnymi od zegara solar. Warianty nie ustalają ekonomii ani zasad utrzymywania serii.

Galeria ma sekcję 13 z dwoma nowymi krajobrazami gamingowymi. Biblioteka obejmuje 39 oryginałów i 112 wariantów WebP; stare pliki pozostają zachowane. Zrzuty pełnych stron, pierwszych ekranów i plansze: `docs/assets/screenshots/etap-01c/`.

Test rzeczywistego buildu (wolny port 4173; bez wdrożenia):

```bash
npm run build
node scripts/verify-portal-build.mjs
```

Jeżeli Chromium zainstalowano w niestandardowym katalogu, ustaw także `PLAYWRIGHT_BROWSERS_PATH`. Plansze po E2E: `node scripts/compose-home-screenshots.mjs`. Zależności i wersje narzędzi nie zmieniły się w 01C.

## Sprawdzenie etapu 01D.1

Uruchom `npm run dev`, a następnie otwórz:

- `http://127.0.0.1:5173/ranking?podglad=uzytkownik` — ogólny ranking, 76 uczestników, remisy, wyszukiwanie i strony po 25.
- `http://127.0.0.1:5173/ranking?podglad=uzytkownik&typ=miesieczny&miesiac=2026-11` — zakończony miesiąc.
- `http://127.0.0.1:5173/spolecznosc/demo-ania` — publiczny profil z dobrowolnie widocznymi statystykami; `demo-user` ma domyślnie ukryte pola.
- `http://127.0.0.1:5173/ustawienia?podglad=uzytkownik#prywatnosc` — pięć preferencji i ich podgląd.
- `http://127.0.0.1:5173/wyzwanie` — dzień 127, cel 10/10, trzy sumy, kalendarz i kamienie milowe; symulator i zasady rozwijane.
- `http://127.0.0.1:5173/dev/wyzwanie?podglad=uzytkownik` — osobny przycisk aktywacji administratora demonstracyjnego; zapisz wynik lub zasymuluj publikację.

W Ustawieniach i galerii dostępny jest blok „Etap 01D.1”: stany danych, remisy, brak uczestników, długie nazwy, nieznane/częściowe wyniki, wyzwanie przed startem i historia 5001 dni. Kontrolki odtwarzają wybrany przykład. Nawiguj linkami portalu, aby zachować mutacje sesji. Odświeżenie/reset je usuwa; motyw i skórka zachowują dotychczasowe lokalne preferencje.

Demonstracyjny dzień: 10 grudnia 2026. Data startu jest parametrem fixture, a rzeczywisty start pozostaje do ustalenia. Wspólne dane aktualizują ranking i wyzwanie na home. Kwota/seria odbioru z 01C nie zmieniły się; saldo 1420→1422, suma zdobytych PS 1650→1652, grudzień 20→22. Domyślne wykonanie dzisiejszego treningu jest nieznane, nie zerowe.

Testy: `npm run check`, `npm run test:e2e`, `node scripts/verify-portal-build.mjs`, `npm audit`. Wymagany Chromium; przy instalacji z poprzednich etapów: `export PLAYWRIGHT_BROWSERS_PATH=/tmp/dobre-wariaty-playwright`. Build produkcyjny nie udostępnia warsztatu ani fikcyjnych danych, nawet z parametrami URL. Symulator matematyczny działa także bez danych.

Historyczne screenshoty 01D.1: `docs/assets/screenshots/etap-01d1/`; plansze po testach: `node scripts/compose-community-screenshots.mjs`. Zrzuty regresji poprzednich etapów trafiają do ignorowanego `test-results`, bez nadpisywania historycznej dokumentacji.

Zasady: [COMMUNITY_CHALLENGE](docs/COMMUNITY_CHALLENGE.md). Dalsze podłączenie: [BACKEND_INTEGRATION_01D1](docs/BACKEND_INTEGRATION_01D1.md). Bez nowych zależności, migracji i wdrożeń.

## Sprawdzenie dopracowania 01D.1.1

Na tej samej gałęzi `feature/stage-01d` uruchom `npm run dev`. Ranking: `/ranking?podglad=uzytkownik`, Wyzwanie: `/wyzwanie`, warsztat DEV: `/dev/wyzwanie?podglad=uzytkownik`.

Ustawienia → adventure + ciemny: paleta „Górska noc”. W „Przykład rankingu” wybierz osiem remisów; podium zawsze ma trzy puchary, dodatkowe nazwy otwiera okno. „Znajdź mnie” przewija tabelę. „Przykład wyzwania” udostępnia aktywne, oczekujące, zakończone, zakończone z wcześniejszą luką i stan przed startem. Nawiguj linkami portalu, aby zachować stan.

Domyślny przykład oczekuje na potwierdzenie dnia 85 (631/623 łącznie). Synchronizacja `#TJM_D85` w warsztacie potwierdza 7/7 i zmienia stan na aktywny. Niepełny zakończony dzień kończy wyzwanie; korekta zmieniająca zakończenie otwiera osobne potwierdzenie z przyczyną. Nie jest to restart ani nowa edycja. Brak logowania i prawdziwych API.

Kontrole: `npm run check`, `npm run test:e2e`, `node scripts/verify-portal-build.mjs`, `npm audit`, `git diff --check`. Weryfikacja rzeczywistego buildu wymaga uprzedniego `npm run build`. Chromium i lokalne porty jak opisano wyżej. Nowe zrzuty/metryki/plansze: `docs/assets/screenshots/etap-01d1-1/`; zestawienie: `node scripts/compose-refinement-screenshots.mjs`.

[Raport 01D.1.1](docs/ETAP_01D1_1_REPORT.md), [aktualne zasady](docs/COMMUNITY_CHALLENGE.md). Nie rozpoczynaj 01D.2 bez osobnego zlecenia.

## Dopracowanie 01D.1.2 — kalendarz i kamienie milowe

`/wyzwanie?podglad=uzytkownik`: cztery oznaczenia kalendarza, trzy sekcje postępu i domyślnie zwinięta pełna ścieżka 28 progów. Znane sumy i pewność historycznych osiągnięć są rozdzielone; domyślny przykład potwierdza 84 dni przed luką. W Ustawieniach dodatkowe testowe scenariusze pokazują 0/0, niezależne progi ćwiczeń, wysokie wartości i ukończony katalog. Nawiguj linkami portalu, aby zachować pamięciowy stan.

[Raport 01D.1.2](docs/ETAP_01D1_2_REPORT.md), [aktualne reguły](docs/COMMUNITY_CHALLENGE.md). Nowe materiały: `docs/assets/screenshots/etap-01d1-2/`. `node scripts/capture-challenge-path.mjs after` mierzy kalendarz/legendę/ścieżkę na działającym dev; `before` chroni istniejącą bazę przed nadpisaniem. Zestawienie: `node scripts/compose-challenge-path.mjs`. Kontrole i uruchomienie pozostają takie jak wyżej. Bez nowych zależności lub funkcji backendowych.

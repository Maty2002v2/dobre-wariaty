# Dobre Wariaty

Lokalny fundament portalu społeczności TJM — To Ja Mati. Etap 00: demonstracyjna aplikacja Vue, health API Hono/Workers, lokalne D1 i R2, dokumentacja i testy. Funkcje społecznościowe, konta oraz Punkty Stylu nie są jeszcze wdrożone.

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
- Backend: http://127.0.0.1:8787/api/v1/health
- API przez proxy: http://127.0.0.1:5173/api/v1/health

Oczekiwana odpowiedź: `{"status":"ok","service":"dobre-wariaty-api"}`. Dev uruchamia oba procesy; Ctrl+C zatrzymuje oba. Frontend używa względnej ścieżki /api, przekazywanej lokalnie przez Vite do Workera na 8787. Osobno można użyć npm run dev:frontend i npm run dev:backend w dwóch terminalach.

Nie trzeba kopiować plików środowiskowych. Opcjonalnie skopiuj backend/.dev.vars.example do backend/.dev.vars, aby zmienić LOG_LEVEL (info, error, silent). Nie zapisuj sekretów w VITE_*, ponieważ trafiają do przeglądarki. Rzeczywiste .env i .dev.vars są ignorowane przez Git.

## Polecenia

| Polecenie            | Znaczenie                                              |
| -------------------- | ------------------------------------------------------ |
| npm run dev          | Frontend i lokalny Worker jednocześnie                 |
| npm run dev:frontend | Vite na 5173                                           |
| npm run dev:backend  | Wrangler --local na 8787, bez telemetrii               |
| npm run build        | Build Vite i lokalne bundlowanie Workera przez esbuild |
| npm run typecheck    | Typy frontend/backend/shared oraz narzędzi i testów    |
| npm run lint         | ESLint bez dozwolonych ostrzeżeń                       |
| npm run format       | Formatuje pliki Prettierem                             |
| npm run format:check | Sprawdza formatowanie                                  |
| npm run test         | Vitest: frontend, API, rzeczywiste lokalne D1/R2       |
| npm run test:e2e     | Playwright: desktop i viewport 390 px                  |
| npm run check        | typecheck → lint → format:check → test → build         |

## Testy

```bash
npm run check
npx playwright install chromium
npm run test:e2e
```

Jeśli brakuje bibliotek systemowych Chromium, administrator może jednorazowo wykonać `npx playwright install-deps chromium` (może wymagać sudo i zmienia pakiety systemowe). Nie jest to część npm install ani skryptów projektu. Następnie ponów testy. W środowisku bez możliwości zapisu do domyślnego cache można ustawić PLAYWRIGHT_BROWSERS_PATH na zapisywalny katalog zarówno podczas instalacji przeglądarki, jak i uruchamiania E2E.

E2E samodzielnie uruchamia npm run dev; wcześniej zatrzymaj własny serwer. Konfiguracja nie używa istniejącego serwera, aby nie pomylić wersji aplikacji. Raport: playwright-report/index.html, ślady i zrzuty: test-results. Playwright nie jest uruchamiany przez check ze względu na wymagania przeglądarkowe. Testy D1/R2 potrzebują lokalnego workerd i możliwości utworzenia lokalnego serwera; nie wymagają internetu ani konta Cloudflare.

## Struktura

- frontend/src: komponenty bazowe, layout, widoki, Router, magazyn motywu, serwis health i style.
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

Wyniki wykonania i ograniczenia: [raport etapu 00](docs/ETAP_00_REPORT.md).

# Architektura

## Podział odpowiedzialności

Monorepo npm workspaces: frontend, backend, shared. Jeden package-lock.json w katalogu głównym. Pakiety są prywatne. shared eksportuje źródła TypeScript konsumowane przez bundlery; nie wymaga osobnego wydania. Nie zawiera sekretów ani implementacji backendowej.

Frontend: Vue 3 Composition API/SFC, Router dla strony startowej i 404, Pinia dla preferencji motywu. TypeScript strict. Centralna marka w frontend/src/config/brand.ts. API jest odpytywane przez wydzielony serwis, a odpowiedź walidowana kontraktem Zod ze shared.

Backend: Hono w Cloudflare Workers, wersjonowane /api/v1, centralne błędy i logi strukturalne. Health potwierdza dostępność procesu API, nie stan wszystkich zasobów. D1 i R2 są typowanymi bindingami; ich dostępność weryfikują testy lokalne bez publicznych tras diagnostycznych.

Przepływ lokalny: przeglądarka → http://127.0.0.1:5173/api/v1/health → proxy Vite → http://127.0.0.1:8787/api/v1/health → JSON → walidacja → UI. API nie dodaje CORS zezwalającego na dowolne domeny. Przyszłe decyzje o originach i hostingu wymagają uzgodnienia.

## Środowisko i narzędzia

Ubuntu 24.04, Node.js 22.23.4 (Maintenance LTS), npm 10.9.9. .nvmrc wskazuje dokładnie przetestowaną wersję. Nie zmieniamy konfiguracji globalnej. Node 22 jest wspierany do 2027-04-30 według [harmonogramu Node](https://github.com/nodejs/Release#release-schedule); przed tą datą potrzebna będzie aktualizacja LTS.

Wersje zależności przypinamy dokładnie w manifestach, a pełne drzewo w głównym lockfile. Zestaw rzeczywiście zainstalowanych wersji jest w docs/TOOLCHAIN.md. Typecheck obejmuje aplikacje, shared, testy i konfigurację narzędzi.

Vite buduje frontend. esbuild sprawdza bundlowanie Workera do backend/dist bez kontaktu z Cloudflare i bez polecenia deploy. To weryfikacja artefaktu lokalnego, nie gotowości produkcyjnej. Vitest sprawdza UI, API i rzeczywiste lokalne bindingi przez getPlatformProxy Wranglera. Playwright uruchamia cały npm run dev i sprawdza frontend z rzeczywistym proxy/API w Chromium.

## Cloudflare lokalnie

backend/wrangler.jsonc nazywa Worker dobre-wariaty-api-local. DB używa nazwy dobre-wariaty-db, STORAGE dobre-wariaty-storage. Identyfikator D1 LOCAL_ONLY_D1_PLACEHOLDER jest wyłącznie lokalnym identyfikatorem zastępczym, nie UUID zasobu w chmurze. remote: false na bindingach oraz --local w dev wykluczają korzystanie ze zdalnych zasobów w tym przepływie. Dane developerskie są ignorowane w backend/.wrangler. Testy używają persist: false i zwalniają emulator.

Nie ma account_id, sekretów, konfiguracji produkcji ani skryptów wdrożenia. workers_dev i preview_urls są wyłączone. Przyszła produkcja wymaga odrębnej konfiguracji, rzeczywistych bindingów i wyraźnej zgody właściciela.

## Bezpieczeństwo i odpowiedzialność

Frontend nie jest granicą zaufania. Przyszła walidacja, autoryzacja i operacje punktowe będą backendowe. Błędy mają kod, bezpieczną wiadomość i requestId; logi zawierają metodę, kod statusu, czas oraz requestId, bez body, query, nagłówków i sekretów. Brak kont, JWT i modeli punktowych w etapie 00.

Tailwind 4 jest kompilowany z osobnego pliku CSS przez plugin Vite. SCSS komponentów jest odrębnym wejściem, bez @apply i importowania Tailwinda do Sass; wynika to z [ograniczeń integracji Tailwind](https://tailwindcss.com/docs/compatibility).

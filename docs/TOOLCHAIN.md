# Wersje narzędzi

Stan na 2026-12-08. Wersje stabilne, przypięte dokładnie; pełne drzewo w głównym package-lock.json.

- System weryfikacji: Ubuntu 24.04.2 LTS, x86_64.
- Node.js: 22.23.4 (Maintenance LTS).
- npm: 10.9.9.
- Git: 2.43.0.

| Pakiet                    | Wersja       | Miejsce                                     |
| ------------------------- | ------------ | ------------------------------------------- |
| @eslint/js                | 10.0.1       | . (devDependencies)                         |
| @playwright/test          | 1.65.2       | . (devDependencies)                         |
| @types/node               | 22.20.7      | . (devDependencies)                         |
| concurrently              | 10.1.0       | . (devDependencies)                         |
| eslint                    | 10.16.0      | . (devDependencies)                         |
| eslint-config-prettier    | 10.1.9       | . (devDependencies)                         |
| eslint-plugin-vue         | 10.13.0      | . (devDependencies)                         |
| jsdom                     | 31.0.1       | . (devDependencies)                         |
| prettier                  | 3.10.2       | . (devDependencies)                         |
| typescript                | 5.9.3        | . (devDependencies)                         |
| typescript-eslint         | 8.75.0       | . (devDependencies)                         |
| sharp                     | 0.35.5       | . (devDependencies), optymalizacja obrazów  |
| suncalc                   | 2.1.4        | frontend (dependencies), lokalna astronomia |
| vitest                    | 5.1.2        | . (devDependencies)                         |
| @lucide/vue               | 1.89.0       | frontend (dependencies)                     |
| pinia                     | 4.1.0        | frontend (dependencies)                     |
| vue                       | 3.5.47       | frontend (dependencies)                     |
| vue-router                | 5.6.1        | frontend (dependencies)                     |
| @tailwindcss/vite         | 4.3.5        | frontend (devDependencies)                  |
| @vitejs/plugin-vue        | 6.1.1        | frontend (devDependencies)                  |
| sass                      | 1.108.2      | frontend (devDependencies)                  |
| tailwindcss               | 4.3.5        | frontend (devDependencies)                  |
| vite                      | 8.4.1        | frontend (devDependencies)                  |
| vue-tsc                   | 3.4.1        | frontend (devDependencies)                  |
| hono                      | 5.0.0        | backend (dependencies)                      |
| @cloudflare/workers-types | 5.20261207.1 | backend (devDependencies)                   |
| esbuild                   | 0.28.2       | frontend/backend (devDependencies)          |
| wrangler                  | 4.171.1      | backend (devDependencies)                   |
| zod                       | 4.6.7        | shared (dependencies)                       |

## Uzasadnienie

Node 22 jest już dostępny w środowisku i pozostaje wspieranym LTS. Wersja 22.23.4 spełnia także wymagania jsdom. Wybór nie zmienia globalnego Node 18. Vite 8, plugin Vue 6 i Tailwind 4 mają zgodne wymagania peer dependencies. TypeScript 5.9.3 jest stabilny i zgodny z narzędziami typów oraz lintem.

ESLint 10 wybrano zamiast niewspieranej linii 9. Oficjalny pakiet Lucide dla Vue to obecnie @lucide/vue; lucide-vue-next został oznaczony jako deprecated. Weryfikowano metadane oficjalnego rejestru npm podczas implementacji.

Testy komponentów używają publicznego API Vue createApp i jsdom. Nie wymagają @vue/test-utils ani jego zależności formatujących HTML. Pozwala to uniknąć dodatkowego drzewa pakietów zgłaszanego przez npm audit. Testy D1/R2 korzystają z getPlatformProxy z już wymaganego Wranglera, bez osobnego pluginu testowego Cloudflare.

Nie użyto wersji alpha, beta ani RC jako bezpośrednich zależności. Nie zastosowano audit fix --force, niekompatybilnych overrides ani globalnych instalacji.

Źródła: [Node LTS](https://github.com/nodejs/Release#release-schedule), [wymagania Vite](https://vite.dev/guide/), [getPlatformProxy](https://developers.cloudflare.com/workers/wrangler/api/), [Tailwind i preprocessory](https://tailwindcss.com/docs/compatibility).

Etap 01A nie aktualizuje istniejących pakietów. Dodano SunCalc 2.1.4 (BSD-2-Clause, natywne typy, zero runtime dependencies). Sharp 0.35.5 zadeklarowano bezpośrednio do skryptu optymalizacji, a esbuild 0.28.2 również w frontendzie do bootstrapu wyglądu; obie wersje były już w drzewie narzędzi. Sharp i esbuild nie trafiają do runtime przeglądarki. Licencję SunCalc dołączono w frontend/public/licenses/suncalc.txt. Wersje i zależności sprawdzono w oficjalnym rejestrze npm i [repozytorium SunCalc](https://github.com/mourner/suncalc).

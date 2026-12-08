# Rejestr decyzji

## DW-001 — zakres i zasady biznesowe

- Data: 2026-12-08.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA w zleceniu etapu 00.
- Decyzja: implementujemy mały fundament lokalny, bez kont, punktów i funkcji przyszłych etapów.
- Uzasadnienie: rozwój etapami, bez przedwczesnego utrwalania nieuzgodnionych reguł.
- Konsekwencje: demonstracyjny ekran i health API; przyszłe funkcje wyłącznie w dokumentacji.

## DW-002 — stack i monorepo

- Data: 2026-12-08.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA.
- Decyzja: Vue 3/TypeScript, Workers/Hono, D1/R2, npm workspaces, wspólne kontrakty, narzędzia wskazane w wymaganiach.
- Uzasadnienie: spójny stack i kontrola typów na granicach aplikacji.
- Konsekwencje: trzy pakiety, jeden lockfile; kod backendowy i sekrety nie trafiają do shared.

## DW-003 — lokalne zasoby

- Data: 2026-12-08.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA co do lokalności; ROBOCZA TECHNICZNA AGENTA co do nazw i placeholdera.
- Decyzja: dobre-wariaty-db i dobre-wariaty-storage, Worker z sufiksem -local, jawny LOCAL_ONLY_D1_PLACEHOLDER, bindingi remote: false.
- Uzasadnienie: usunięcie literówki oraz czytelne oddzielenie emulatora od chmury.
- Konsekwencje: konfiguracja nie nadaje się do produkcji; brak konta Cloudflare, deploy i zasobów zdalnych.

## DW-004 — środowisko i weryfikacja

- Data: 2026-12-08.
- Status: ROBOCZA TECHNICZNA AGENTA, w ramach zatwierdzonego zakresu.
- Decyzja: dostępny Node 22.23.4 LTS, npm 10.9.9, przypięte stabilne wersje; Vitest + getPlatformProxy do lokalnych D1/R2, Playwright Chromium; backend build przez esbuild.
- Uzasadnienie: bez zmian globalnych narzędzi, bez dodatkowego adaptera testowego i bez użycia wrangler deploy nawet w trybie dry-run.
- Konsekwencje: osobna kontrola typów backendu i testy uruchomienia rzeczywistego Workera przez E2E. Aktualizacja Node przed końcem wsparcia 22.x. Numery pakietów w TOOLCHAIN.md.

## DW-005 — motyw i style

- Data: 2026-12-08.
- Status: ZATWIERDZONY PRZEZ WŁAŚCICIELA kierunek; ROBOCZA TECHNICZNA AGENTA realizacja.
- Decyzja: semantyczne tokeny obu motywów, localStorage, systemowy jako domyślny; oddzielne CSS Tailwinda i SCSS komponentów.
- Uzasadnienie: zmienialna identyfikacja, dostępność i zgodność Tailwind 4 z potokiem Vite.
- Konsekwencje: paleta i komponenty są robocze, bez finalnych grafik; błąd localStorage nie blokuje UI.

## DW-006 — granica API

- Data: 2026-12-08.
- Status: ROBOCZA TECHNICZNA AGENTA.
- Decyzja: /api/v1, schematy Zod odpowiedzi w shared, błędy {error: {code, message, requestId}}, proxy tego samego originu, timeout sprawdzenia health.
- Uzasadnienie: minimalny, sprawdzalny kontrakt i bezpieczna obsługa awarii bez wycieku szczegółów.
- Konsekwencje: health nie jest testem bazy; brak globalnego CORS; przyszła walidacja wejścia i autoryzacja wymagają osobnego etapu.

## DW-007 — minimalne zależności testowe i wspierane narzędzia

- Data: 2026-12-08.
- Status: ROBOCZA TECHNICZNA AGENTA, w ramach doboru zgodnych stabilnych zależności.
- Decyzja: ESLint 10, oficjalny @lucide/vue, testy komponentów przez Vue createApp/jsdom/Vitest bez @vue/test-utils.
- Uzasadnienie: ostrzeżenia o zakończeniu wsparcia ESLint 9 i starej nazwie Lucide oraz podatności w dodatkowym drzewie formatowania HTML narzędzia testowego. Zakres małych testów nie wymaga tego pakietu.
- Konsekwencje: zachowano wszystkie scenariusze testowe, zmniejszono zależności, finalny npm audit zgłasza 0 podatności. Nie wymuszano zmian transytywnych overrides ani audit fix --force.

# Historia zmian

## 2026-12-08 — Etap 00

Przygotowano wizję, statusy wymagań, architekturę, roboczy design system, propozycję ekonomii PS, zasady danych, plan etapów i rejestr decyzji. Utworzono AGENTS.md. Zainicjalizowano lokalne repozytorium Git bez commit i push.

Zaimplementowano prywatne monorepo npm workspaces: frontend, backend i shared, z jednym lockfile, TypeScript strict, ESLint, Prettier, Vitest i Playwright. Przypięto zgodne stabilne wersje opisane w TOOLCHAIN.md. README zawiera instrukcję dla Ubuntu. Dodano reguły ignorowania sekretów, stanu emulatorów i artefaktów.

Frontend zawiera Router, Pinia, layout, nagłówek, demonstracyjną stronę startową, 404, BaseButton, BaseCard, ThemeSwitcher i centralną markę. Motywy jasny/ciemny/systemowy mają osobne tokeny i zapis preferencji, reagują na zmianę systemu oraz działają bez dostępu do localStorage. API ma obsługę ładowania, błędu, timeoutu i ponowienia. Uwzględniono fokus, klawiaturę, region statusu i reduced motion.

Backend Hono udostępnia GET /api/v1/health, centralne bezpieczne błędy i logi z requestId. Współdzielone kontrakty Zod walidują odpowiedzi. Vite przekazuje /api do lokalnego Workera. DB i STORAGE korzystają z lokalnego D1/R2; poprawiono nazwę na dobre-wariaty-db i jawnie oznaczono lokalny placeholder. Nie dodano tabel biznesowych ani tras do operacji testowych.

Weryfikacja: npm ci PASS; npm run check PASS (18 testów: 11 frontend, 5 API, 2 bindingi); npm run test:e2e PASS (14 testów: 7 desktop + 7 mobile 390 px); npm audit PASS (0 podatności). Sprawdzono rzeczywisty npm run dev, health bezpośrednio i przez proxy, zatrzymanie obu procesów, brak poziomego przewijania i zrzuty obu motywów. Kontrast podstawowych par tekst/tło przekracza 4,5:1. Raport: ETAP_00_REPORT.md.

Instalacja i lokalny nasłuch wymagały zgód sandboxa. Nie zmieniono globalnych narzędzi, nie zainstalowano pakietów systemowych i nie utworzono chmury. Nie wykonano deploy, commit ani push. Funkcje etapów 01–11 nie są wdrożone.

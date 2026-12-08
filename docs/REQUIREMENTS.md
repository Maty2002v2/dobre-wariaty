# Wymagania i ich status

Aktualizacja: 2026-12-08. Statusy opisują osobno zatwierdzenie i wykonanie.

## ZATWIERDZONE

- Nazwy robocze: Dobre Wariaty oraz TJM — To Ja Mati; centralna konfiguracja marki.
- Polski interfejs, mobile-first, dostępność, jasny/ciemny/systemowy motyw.
- Kierunek naturalny, przygodowy i gamingowy; kapucynka w przyszłej identyfikacji.
- Vue 3, Composition API, SFC ze script setup i TypeScript strict, Vite, Pinia, Router, Tailwind, SCSS i Lucide.
- Backend Workers/Hono, D1, R2, Zod, Wrangler; monorepo npm workspaces.
- Publiczne podstawowe informacje, konta wymagane dla przyszłych aktywności i nagród.
- Pierwszy etap wizualny korzysta z danych przykładowych.
- Brak produkcji bez zgody; etap 00 wyłącznie lokalny, bez konta Cloudflare i chmury.
- Wyłącznie oficjalne, opcjonalne integracje. Zakaz scrapowania TikToka.
- Portal nie przyjmuje i nie przechowuje pieniędzy ze zbiórek.

## ZATWIERDZONE — zakres etapu 00

Dokumentacja i zasady agentów, Git bez commit/push, jeden lockfile, aplikacja demonstracyjna, motywy, komponenty bazowe, strona 404, API /api/v1/health, spójne błędy, lokalne D1/R2, proxy, narzędzia jakości i rzeczywiste testy. Build jest lokalny i nie wdraża aplikacji.

## PROPOZYCJA — przyszłe funkcjonalności, jeszcze niedziałające

| Obszar                 | Planowane możliwości                                                                                        |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| Konta                  | Rejestracja, logowanie, profile, role i uprawnienia, historia aktywności, możliwe powiązanie TikToka        |
| Punkty Stylu           | Codzienny odbiór, serie, transakcje, wydawanie, przyznawanie administracyjne; dostępne i łącznie zdobyte PS |
| Wyzwanie               | Dzień, pompki, podciągnięcia, sumy, historia treningów i materiały                                          |
| Rankingi i aktualności | Ranking wszech czasów i okresowy, osiągnięcia, automatyczne aktualności                                     |
| Targowisko             | Przywracanie serii, tarcze, personalizacja, tytuły, odznaki, nagrody kanału; możliwe fizyczne               |
| Pomaganie              | Zbiórki, wspólne cele, statystyki, weryfikacja wsparcia                                                     |
| Społeczność            | Pomysły, głosowania, misje, osiągnięcia i sekretne kody z filmów                                            |
| Integracje             | TikTok Login Kit, synchronizacja filmów, możliwe komentarze i API platform charytatywnych                   |

## DO USTALENIA

Ostateczna nazwa i identyfikacja, harmonogram wyzwania, punktacja, reset i odnowienie serii, strefa czasowa dni aktywności, limity, rankingi, ceny i zasady nagród, model antynadużyciowy, metoda kont/autoryzacji, dostępność i uprawnienia oficjalnych API, hosting frontendu oraz konfiguracja produkcyjna. Nie zakładamy dostępności API platform charytatywnych.

Propozycje PS: 1–99 dni → 1 PS/dzień; 100–999 → 2; od 1000 → 3. Nie zatwierdzono zasad granicznych ani algorytmu; patrz POINTS_ECONOMY.md.

## WDROŻONE — ewidencja

- Monorepo frontend/backend/shared, Git na gałęzi main bez commit, jeden lockfile i wszystkie wymagane skrypty.
- Vue Router, Pinia, AppLayout, AppHeader, HomeView, NotFoundView; BaseButton, BaseCard, ThemeSwitcher.
- Centralna marka, semantyczne tokeny jasnego/ciemnego motywu, preferencja systemowa i localStorage.
- Serwis health z walidacją odpowiedzi, timeoutem, stanami ładowania/błędu i ponowieniem.
- Hono GET /api/v1/health, bezpieczne błędy JSON, requestId, logowanie i lokalne proxy Vite.
- Lokalne DB/D1 i STORAGE/R2 bez tabel biznesowych i bez zasobów zdalnych.
- Dokumentacja oraz testy: 11 frontendowych, 5 API, 2 integracyjne D1/R2, 14 E2E.
- Czysta instalacja npm ci, check i Playwright zaliczone; npm audit: 0 podatności.

Szczegóły: [raport etapu 00](ETAP_00_REPORT.md). Pozycje przyszłe z powyższej tabeli nie są wdrożone. Etap jest gotowy do weryfikacji właściciela, nie oznacza zatwierdzenia produkcji ani rozpoczęcia etapu 01.

## Poza etapem 00

Konta, logowanie, administratorzy, PS, serie, rankingi, targowisko, zbiórki, misje, odznaki, TikTok, powiadomienia, PWA/service worker, panel administratora, dashboard, finalne grafiki, płatności i infrastruktura produkcyjna. Nie przygotowujemy ich implementacji ani tabel na zapas.

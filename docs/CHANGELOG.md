# Historia zmian

## 2026-12-12 — etap 01D.1.2

- Cztery oznaczenia kalendarza, kompaktowa legenda i powód zakończenia w szczegółach.
- Centralny katalog 28 progów, niezależne obliczenia ćwiczeń i ciągłości, jawna niepewność historyczna.
- Trzy sekcje postępu i zwinięta pełna ścieżka, daty przeliczane po korektach, brak limitu wyników po końcu katalogu.
- Odizolowane scenariusze wysokich progów, testy granic/matematyki/korekt oraz E2E czterech wyglądów i dziewięciu szerokości.
- Zachowane wcześniejsze pliki, screenshoty i reguły 01D.1.1; nowe materiały oraz raport ETAP_01D1_2_REPORT.md. Bez commit/push/merge/deploy.

## 2026-12-12 — 01D.1.1, do ręcznej akceptacji

- Adventure dark „Górska noc” przez tokeny; pozostałe palety i wszystkie ilustracje zachowane.
- Trzy kompaktowe puchary z grupowaniem remisów, oknem pełnej listy i pustymi miejscami; przewijana tabela/sticky header, paginacja 25 i wewnętrzne „Znajdź mnie”.
- Kompaktowy widok TJM: dwa ćwiczenia, trzy sumy, kalendarz/ścieżka, zwinięty symulator i zasady; usunięcie osobnej historii i czterech wykresów publicznych.
- Nowe zatwierdzone zakończenie na najwcześniejszym potwierdzonym niepełnym dniu; braki wymagają potwierdzenia. Wyłączenie późniejszych wyników bez kasowania źródeł, spójność home, audytowane korekty z osobnym potwierdzeniem.
- Naprawiony status przyjęcia konfliktu; izolowane regresje sumowania i importów. Testy, pomiary przed/po i screenshoty w odrębnym katalogu. Szczegóły: ETAP_01D1_1_REPORT.md.
- Bez zmian backendu, zależności, migracji, commit/push/merge/deploy i kolejnych etapów.

## 2026-12-10 — Etap 01C

Zastąpiono demonstracyjną stronę główną układem 11 obszarów, wspólnym modułem nagrody/serii i komponentami publicznych sekcji. Dodano deterministyczne stany danych, jednokrotny odbiór demonstracyjny 1420/126 → 1422/127 oraz synchronizację nagłówka, paneli, profilu i własnego rankingu. Retry jest lokalne i niezależne; build produkcyjny ignoruje demo, pokazując gościa i puste dane. Nie powstały operacje biznesowe ani nowe API.

Przeniesiono dwa zatwierdzone krajobrazy gamingowe z weryfikacją SHA-256, wygenerowano sześć WebP bez powiększania i rozszerzono bibliotekę do 39 oryginałów/112 wariantów. Dodano sekcję 13 galerii. Zachowano layout 01B, stare grafiki, historię screenshotów, motywy/solar, backend, shared, zależności i lockfile. BaseProgressBar ma opcjonalny opis procentu rzeczywistego powyżej 100%.

Dodano 41 testów jednostkowych i 19 E2E; zachowano wcześniejsze scenariusze. Końcowy check PASS, Vitest 120/120, E2E 57/57, rzeczywisty build lokalny PASS, audit 0 podatności. Zapisano 36 screenshotów i 6 plansz. Raport, końcowe wyniki, ograniczenia i rzeczywiste zrzuty/plansze: [ETAP_01C_REPORT](ETAP_01C_REPORT.md). Właściciel zaakceptował 01B przed zleceniem 01C; obecny etap jest do ręcznej akceptacji. Nie wykonano commit/push/merge/deploy ani prac nad 01D/01E/01F.

## 2026-12-10 — Etap 01B

Dodano wspólny PortalLayout, komputerowy panel A2+A3 240/72 px, mobilny drawer i pięć skrótów M3, centralny katalog tras/ikon, szkielety podstron i ustawienia wyglądu. Strona główna jest demonstracją layoutu. Gość ma publiczny dostęp i kontekstowe zaproszenia; dev-only podgląd użytkownika współdzieli fixtures i panele portfela, serii, powiadomień oraz awatara. Faktyczny build pozostaje gościem niezależnie od parametru podglądu.

Globalne otoczenie wykorzystuje zachowane zasoby i slot postaci; gaming ma otoczenie CSS. Nie zmieniono solar, tokenów, 37 PNG/106 WebP, backendu, shared, bindingów, bazy ani zależności. Galeria zachowuje wcześniejsze demonstracje i dodaje sekcję 12 nawigacji. Ekran health przeniesiono pod /design-system/fundament, zachowując jego testy. Mapa świata została odłożona decyzją właściciela; przyszła alternatywa użyje tych samych tras.

Weryfikacja: końcowy npm run check PASS, 79/79 Vitest, 38/38 E2E, lokalny test produkcyjnego buildu PASS, audit 0 podatności. Zapisano 27 rzeczywistych screenshotów i 4 plansze porównawcze, zachowując historię. Szczegóły kontroli i ograniczenia: [raport 01B](ETAP_01B_REPORT.md). Etap czeka na ocenę właściciela; bez commit/push/merge/deploy i bez rozpoczęcia 01C/01E.

## 2026-12-09 — Etap 01A.1

Dopracowano relief i gradienty przycisków, stany hover/active/focus i wygaszenie disabled/loading; materiały, dekoracyjne obramowania i hierarchię kart; gradientowe paski postępu oraz natywne kontrolki, tooltip i modal. Przygodowa skórka ma papierową fakturę i ciepłe refleksy, gamingowa asymetryczne narożniki, geometryczne akcenty i neonowe wyróżnienia. Refleks przycisku jest uruchamiany wyłącznie interakcją.

Zachowano sześć przykładów portalu i dodano aktywną serię z płomieniem. Wyeksponowano monety, przedmioty, maskotkę pomagania i statystyki. Wspólny PortalExampleCard zasila także nową sekcję porównania czterech wariantów, bez zmiany preferencji. Moneta CSS otrzymała rant 12 px z 48 segmentów; awers i rewers pozostają oryginalne.

Kontrole: check PASS, 58/58 Vitest, 28/28 E2E, audit 0 podatności. Zachowano wszystkie dotychczasowe scenariusze i dodano dwa testy E2E oraz asercje rantu i kontrastu złotego gradientu. Nowe 33 zrzuty zapisano osobno; 13 historycznych zrzutów 01A zachowano. Szczegóły: [raport 01A.1](ETAP_01A_1_REPORT.md). Bez nowych zależności, zmian backendu/bazy, solar, grafik, commit/push/merge/deploy i implementacji 01B.

## 2026-12-08 — Etap 01A

Dodano `/design-system`: dziesięć sekcji, dwie skórki i cztery kombinacje, niezależne motywy solar/light/dark/system, wersjonowane preferencje i migrację ustawień etapu 00. Bootstrap head stosuje wygląd przed Vue. Naturalny cykl oblicza SunCalc dla Warszawy, z CET/CEST, timerem 30 s, obsługą powrotu do karty i fallbackiem. Symulacja działa wyłącznie w podglądzie galerii.

Rozszerzono wspólne komponenty bazowe i dodano prezentacyjne komponenty portalu, dwustronną monetę CSS 3D oraz lokalną scenę otoczenia z dekodowanym crossfade, responsywnymi kotwicami i slotem postaci za skałami. Zachowano stronę startową/health/404 i backend. Brak implementacji ekonomii, kont, realnych aktywności i etapu 01B.

Zaudytowano 37 oryginalnych PNG bez ich modyfikacji. Sharp generuje 106 WebP (4,75 MiB wobec 37,15 MiB oryginałów), typowany katalog korzysta z srcset i lazy loading. Dodano statyczne niezależne referencje USNO, dokumentację systemu i grafiki, rejestr decyzji oraz raport ETAP_01A_REPORT.md. Zaktualizowano zakres AGENTS i roadmapę po akceptacji etapu 00 przez właściciela.

Weryfikacja: czyste npm ci i npm run check PASS, 58/58 testów Vitest (51 frontend, 5 API, 2 D1/R2), 26/26 E2E, 0 podatności npm audit, 13 zrzutów PNG. Regeneracja 108 plików pochodnych jest identyczna bajtowo. Szczegóły i artefakty: [raport etapu 01A](ETAP_01A_REPORT.md). Nie wykonano commit, push, deploy ani operacji na zasobach chmurowych.

## 2026-12-08 — Etap 00

Przygotowano wizję, statusy wymagań, architekturę, roboczy design system, propozycję ekonomii PS, zasady danych, plan etapów i rejestr decyzji. Utworzono AGENTS.md. Zainicjalizowano lokalne repozytorium Git bez commit i push.

Zaimplementowano prywatne monorepo npm workspaces: frontend, backend i shared, z jednym lockfile, TypeScript strict, ESLint, Prettier, Vitest i Playwright. Przypięto zgodne stabilne wersje opisane w TOOLCHAIN.md. README zawiera instrukcję dla Ubuntu. Dodano reguły ignorowania sekretów, stanu emulatorów i artefaktów.

Frontend zawiera Router, Pinia, layout, nagłówek, demonstracyjną stronę startową, 404, BaseButton, BaseCard, ThemeSwitcher i centralną markę. Motywy jasny/ciemny/systemowy mają osobne tokeny i zapis preferencji, reagują na zmianę systemu oraz działają bez dostępu do localStorage. API ma obsługę ładowania, błędu, timeoutu i ponowienia. Uwzględniono fokus, klawiaturę, region statusu i reduced motion.

Backend Hono udostępnia GET /api/v1/health, centralne bezpieczne błędy i logi z requestId. Współdzielone kontrakty Zod walidują odpowiedzi. Vite przekazuje /api do lokalnego Workera. DB i STORAGE korzystają z lokalnego D1/R2; poprawiono nazwę na dobre-wariaty-db i jawnie oznaczono lokalny placeholder. Nie dodano tabel biznesowych ani tras do operacji testowych.

Weryfikacja: npm ci PASS; npm run check PASS (18 testów: 11 frontend, 5 API, 2 bindingi); npm run test:e2e PASS (14 testów: 7 desktop + 7 mobile 390 px); npm audit PASS (0 podatności). Sprawdzono rzeczywisty npm run dev, health bezpośrednio i przez proxy, zatrzymanie obu procesów, brak poziomego przewijania i zrzuty obu motywów. Kontrast podstawowych par tekst/tło przekracza 4,5:1. Raport: ETAP_00_REPORT.md.

Instalacja i lokalny nasłuch wymagały zgód sandboxa. Nie zmieniono globalnych narzędzi, nie zainstalowano pakietów systemowych i nie utworzono chmury. Nie wykonano deploy, commit ani push. Funkcje etapów 01–11 nie są wdrożone.

## 2026-12-11 — etap 01D.1

- Rozwinięto ranking ogólny/miesięczny: competition ranking, wszystkie remisy, wyszukiwanie, strony po 25, własna pozycja, archiwum i trofea zamkniętych miesięcy.
- Dodano publiczne profile i pięć niezależnych ustawień prywatności DEV z allowlistą projekcji.
- Dodano kalendarzowe obliczenia TJM, statystyki rzeczywistych zapisów, statusy, pokrycie danych, serie, SVG/tabele, kalendarz, paginowaną historię, kamienie i symulator.
- Dodano warsztat DEV, ręczne korekty, parser znaczników, lokalną synchronizację, idempotencję, konflikty i audyt. Bez API platform i produkcyjnego administratora.
- Połączono wyniki rankingowe i treningowe z home. Saldo 1420→1422, suma zdobytych 1650→1652, miesiąc 20→22; kwoty i seria 01C zachowane. Cel dnia 127 to 10/10.
- Rozszerzono testy, weryfikację rzeczywistego buildu i dokumentację integracyjną. Nowe zrzuty/raport w osobnym katalogu. Zachowano historię, grafiki, motywy, backend, zależności i lockfile.
- Szczegółowe faktyczne wyniki: ETAP_01D1_REPORT.md. Bez commit/push/merge/deploy i bez rozpoczęcia następnego etapu.

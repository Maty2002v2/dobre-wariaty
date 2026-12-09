# Raport implementacyjny — etap 01A

Data: 2026-12-08. Projekt: Dobre Wariaty, marka twórcy TJM. Gałąź: `feature/stage-01a`.

## A. Podsumowanie

Zaimplementowano system wizualny z dwiema skórkami i czterema kombinacjami kolorystycznymi, niezależne preferencje wyglądu, naturalny cykl słoneczny Warszawy, katalog zatwierdzonych grafik, komponenty bazowe i portalowe, dwustronną monetę oraz lokalną scenę warstwowego otoczenia. Galeria `/design-system` zawiera wszystkie dziesięć wymaganych sekcji.

Zachowano stronę startową z rzeczywistym połączeniem health, 404, proxy, backend i lokalne bindingi Cloudflare. Nie dodano logiki kont, punktów, nagród ani aktywności. Etap 01B nie został rozpoczęty. Oryginały grafik są nienaruszone.

Status końcowy: **etap 01A gotowy do weryfikacji właściciela**. Wszystkie wymagane kryteria techniczne etapu zostały spełnione w sprawdzonej konfiguracji Chromium; brak znanych niespełnionych kryteriów blokujących. Końcowy check i pełne E2E przeszły po czystej instalacji. Ocena estetyczna przez właściciela pozostaje osobnym krokiem.

## B. System wizualny

Jedna implementacja komponentów korzysta z semantycznych tokenów:

| Kombinacja      | Wygląd                                                         |
| --------------- | -------------------------------------------------------------- |
| Adventure light | Krem/piasek, brąz, oliwka, miękkie karty i dzienny krajobraz   |
| Adventure dark  | Głęboka zieleń, kremowy tekst, ciepłe złoto i nocny krajobraz  |
| Gaming light    | Lawenda/biel, fioletowy gradient, turkus, ostrzejsze krawędzie |
| Gaming dark     | Granat/fiolet, biel, neonowe akcenty i mocniejsze poświaty     |

Tokeny obejmują powierzchnie, tekst, statusy, obramowania, gradienty, cienie, poświaty, promienie, odstępy, typografię, ruch, warstwy i rozmiary dekoracji. Źródło: `frontend/src/styles/tokens.css`; charakter komponentów zapisano w SCSS, układ w Tailwind. Fonty pochodzą z lokalnych stosów systemowych, bez CDN. Nazwa i opis marki pozostają w `config/brand.ts`.

Pinia rozdziela `skin`, `preference` i `resolved`. Root ma `data-skin`, wynikowe `data-theme` i `color-scheme`. Nowy użytkownik otrzymuje adventure + solar. LocalStorage `dw-appearance-v1` zawiera walidowany obiekt z wersją 1. Dotychczasowy `dw-theme=light|dark|system` migruje bez utraty jawnego wyboru. Niepoprawny zapis i niedostępny storage mają bezpieczny fallback. Skrypt w head używa tego samego kodu preferencji/astronomii co Vue i ustawia wygląd przed uruchomieniem aplikacji.

## C. Naturalny cykl dnia i nocy

SunCalc **2.1.4** wylicza lokalnie wschód i zachód dla **52.2297, 21.0122**. Biblioteka ma natywne typy i nie ma zależności runtime; licencja BSD-2-Clause została dołączona. Intl z `Europe/Warsaw` wyznacza polską datę i godziny, z uwzględnieniem CET/CEST. Kotwicą obliczeń jest południe UTC wybranej polskiej daty, z jawnym offsetem 0; nie stosujemy godzin zakodowanych na stałe.

Jasny motyw obowiązuje od wschodu włącznie do zachodu wyłącznie. Jeden centralny timer działa co 30 s; focus i powrót widocznej karty wywołują natychmiastową korektę. Dispose usuwa timer i listenery. Ręczne motywy ignorują cykl, systemowy reaguje na urządzenie. Przy błędzie astronomii solar korzysta z motywu urządzenia i ponawia obliczenie przy odświeżeniu. Wstrzymanie timerów w tle może opóźnić zmianę do powrotu użytkownika.

Przykłady obliczeń SunCalc, czas Warszawy:

| Data       | Wschód   | Zachód   | Strefa |
| ---------- | -------- | -------- | ------ |
| 2026-03-29 | 06:17:54 | 19:04:37 | CEST   |
| 2026-06-21 | 04:14:23 | 21:01:09 | CEST   |
| 2026-10-25 | 06:18:33 | 16:20:43 | CET    |
| 2026-12-21 | 07:42:54 | 15:25:04 | CET    |

Interfejs pokazuje godziny z dokładnością do minuty. Test porównuje UTC z niezależnymi danymi [US Naval Observatory](https://aa.usno.navy.mil/data/api), zapisanymi wraz z URL-ami w `tests/fixtures/usno-warsaw.json`. Tolerancja 120 s uwzględnia minutowe zaokrąglenie źródła i różnice modeli; w sprawdzonych przykładach odchylenie wynosi poniżej 30 s. Godziny dotyczą modelowego horyzontu, bez lokalnej pogody i przeszkód terenowych. Dokumentacja metody: [SunCalc](https://github.com/mourner/suncalc).

Testy kontrolują dokładne granice, zimę/lato, północ, Nowy Rok, obie zmiany czasu, uśpienie, skoki zegara, fallback i brak mnożenia timerów. Przeglądarki ze strefami Los Angeles i Tokio zachowują datę Warszawy. Symulacja w galerii jest lokalna, znika po wyjściu, nie zapisuje preferencji i nie wywołuje API. Dla jesiennej powtórzonej godziny wybiera wcześniejszą chwilę, wiosenną lukę odrzuca. Zegar klienta wpływa wyłącznie na wygląd.

## D. Grafiki

Znaleziono i zinwentaryzowano **37 z 37** wymaganych PNG: logo 1, monety 2, kapucynki 6, krajobrazy 2, przedmioty 3, puchary 5, odznaki 12, dekoracje 6. Brakujących plików: **0**. Wszystkie 37 zostały zdekodowane w przeglądarce bez błędów.

35 grafik ma kanał alfa i faktyczne przezroczyste piksele. Dwa pełne krajobrazy celowo nie mają alfa. Przegląd materiałów nie wykazał pełnego niepożądanego prostokątnego tła ani wrysowanej szachownicy w grafikach przezroczystych. Nie usuwano czarnych pikseli ani poświat. Drobne napisy na odznakach są ograniczone czytelnością małych rozmiarów; towarzyszą im niezależne podpisy i większy podgląd.

| Zbiór                   | Liczba |                  Rozmiar |
| ----------------------- | -----: | -----------------------: |
| Oryginały PNG           |     37 | 38 951 661 B / 37,15 MiB |
| Wszystkie warianty WebP |    106 |   4 981 734 B / 4,75 MiB |

Cały zbiór WebP jest o **87,2%** mniejszy mimo wielu rozmiarów na oryginał. To porównanie zbiorów, a nie transferu strony: srcset wybiera rozmiar, większość obrazów ładuje się leniwie. Oryginały nie trafiają do buildu. Warianty od 64 do 2149 px opisano w [ASSET_AUDIT](ASSET_AUDIT.md), razem z pełnym inwentarzem i ograniczeniami. Dane maszynowe: [audit.json](assets/audit.json), podgląd: [contact-sheet.jpg](assets/contact-sheet.jpg).

`npm run assets:optimize` używa Sharp 0.35.5, zachowuje proporcje, alfa i pełne płótna par. Nie kadruje ani nie powiększa oryginałów. Kontrola SHA-256 potwierdziła 37 oryginałów; Git nie wykazuje ich zmian. Powtórzenie generacji dało identyczne 106 WebP, manifest i raport JSON: 108 plików, 0 różnic.

## E. Otoczenie portalu

`EnvironmentDecorations` tworzy izolowaną scenę demonstracyjną. `EnvironmentCorner`, `EnvironmentFoliage` i `PairedArtwork` odpowiadają za niezależne elementy. Krajobraz jest osobną warstwą, nie częścią sklejonych narożników.

Warstwy: krajobraz 0 → bezpieczny obszar treści 1 → lokalna postać 2 → skały/roślinność 3 → miejsce na przyszłe efekty 4 → popovery 5. Modal korzysta z natywnej top layer. Dekoracje mają puste alt, aria-hidden i pointer-events none. Karty oraz kontrolki pozostają poza obszarem narożników i roślinności.

Kotwice: lewy dół (1448×1086), prawy dół (1536×1024), środek góry (2149×366). Mobile zmniejsza narożniki i zachowuje rezerwę pod treścią. Pary mają wspólne wymiary, ale niewielkie różnice rysunku — nie traktujemy ich jako klatek idealnie zgodnej animacji.

Zmiana dnia/nocy dekoduje nowy obraz przed crossfade opacity 480 ms, zachowuje wymiary i pozycje, nie przeładowuje strony. Błąd nowej grafiki pozostawia poprzednią. Pierwsze otwarcie nocy pokazuje bezpośrednio noc. Reduced motion wyłącza przejście. Scena ładuje dekoracje dopiero w pobliżu viewportu; gaming używa efektów CSS i nie pobiera binarnych obrazów leśnych dekoracji.

Slot character-plane pozwala dodać w przyszłości zatwierdzone animowane obiekty za skałami. Obecny ruch kapucynki jest ręczną demonstracją warstw, wyraźnie tak opisaną. Brak animacji wymiany kompasu/latarenki, nowych klatek, sezonów, sekretów i rozbudowanego silnika. Globalne umiejscowienie sceny wymaga etapu 01B.

## F. Komponenty

| Komponent                                                 | Warianty / zastosowanie                                                                    |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| BaseButton                                                | primary, secondary, gold, ghost, danger; disabled/loading; natywny typ button/submit/reset |
| BaseCard                                                  | default, elevated, highlighted, reward                                                     |
| BaseBadge                                                 | neutral, success, warning, error, info, gold                                               |
| BaseProgressBar                                           | standard, gold, reward; ograniczenie 0–100 i ARIA                                          |
| BaseModal                                                 | dialog, Tab/Shift+Tab, Escape, blokada tła i przywrócenie fokusu                           |
| BaseTooltip                                               | hover, fokus, dotyk, Escape, zamknięcie poza kontrolką                                     |
| ThemeSwitcher                                             | dwa niezależne, opisane selecty                                                            |
| BrandLogo                                                 | zatwierdzone logo, rozmiary, centralna marka w alt                                         |
| CurrencyIcon / PointsAmount                               | front/back; rozmiary; 1 420 PS, +2 PS, -12 PS; brak logiki salda                           |
| MascotImage                                               | welcome, coin, heart, sad, shield, flame                                                   |
| StreakIndicator                                           | aktywna/nieaktywna seria, opcjonalna etykieta                                              |
| ItemImage                                                 | shield, potion, flame                                                                      |
| TrophyImage                                               | bronze, silver, gold, diamond, champion                                                    |
| AchievementImage                                          | wszystkie 12 odznak katalogu                                                               |
| LandscapeBanner                                           | responsywny krajobraz dnia/nocy, panel chroniący czytelność, gamingowa warstwa koloru      |
| CoinDemo                                                  | ręczny obrót i wybór strony                                                                |
| EnvironmentDecorations / Corner / Foliage / PairedArtwork | niezależne warstwy i dekodowane przejścia                                                  |

Sześć kart demonstracyjnych: wyzwanie, odbiór PS, nagroda, pomaganie, wiersz rankingu i aktualność. Nie wykonują operacji biznesowych. Test klikania zmienia wyłącznie lokalny licznik demonstracyjny.

## G. Moneta

Awers i rewers mają wspólne kwadratowe płótno 1254×1254. Komponent nakłada dwie płaskie powierzchnie z perspektywą, backface-visibility hidden i rewersem obróconym o 180°. Kolejne 180° obrotu rodzica pokazuje napis TJM we właściwej orientacji. Start/stop jest ręczny; brak autostartu. Reduced motion blokuje obrót, pozostawiając przyciski wyboru strony.

To CSS 3D dwóch bitmap, bez rzeczywistej grubości i modelu 3D. Różnice drobnych detali i marginesów stron pochodzą z dostarczonych materiałów. Kolejna moneta ze zwierzęciem może rozszerzyć typowany katalog i właściwości CurrencyIcon po zatwierdzeniu zakresu; obecnie nie powstała dodatkowa waluta ani ekonomia.

## H. Galeria i uruchomienie

```bash
cd /home/user/Projekty/dobre-wariaty
export PATH="$HOME/.nvm/versions/node/v22.23.4/bin:$PATH"
npm ci
npm run dev
```

Galeria: **http://127.0.0.1:5173/design-system**. Strona startowa: http://127.0.0.1:5173. Health: http://127.0.0.1:8787/api/v1/health. Ctrl+C zatrzymuje oba procesy. Projekt nadal nie wymaga konta Cloudflare ani plików z sekretami.

Do oceny: przełącz cztery kombinacje, odśwież stronę, wypróbuj Tab/Escape, modal i tooltip; zmień rozmiar odznak, uruchom/zatrzymaj monetę; w solar wybierz lato/zimę i chwile graniczne; w otoczeniu zmień dzień/noc, wyłącz dekoracje, wysuń maskotkę i otwórz modal. Dziesięć sekcji nie jest docelowym dashboardem.

Rzeczywiste zrzuty galerii (desktop 1440×1000 i mobile 390×844):

| Kombinacja      | Desktop                                            | Mobile                                            |
| --------------- | -------------------------------------------------- | ------------------------------------------------- |
| Adventure light | [PNG](assets/screenshots/adventure-light-1440.png) | [PNG](assets/screenshots/adventure-light-390.png) |
| Adventure dark  | [PNG](assets/screenshots/adventure-dark-1440.png)  | [PNG](assets/screenshots/adventure-dark-390.png)  |
| Gaming light    | [PNG](assets/screenshots/gaming-light-1440.png)    | [PNG](assets/screenshots/gaming-light-390.png)    |
| Gaming dark     | [PNG](assets/screenshots/gaming-dark-1440.png)     | [PNG](assets/screenshots/gaming-dark-390.png)     |

Otoczenie: [dzień](assets/screenshots/environment-day.png), [noc z demonstracją postaci](assets/screenshots/environment-night.png). Moneta: [awers](assets/screenshots/coin-front.png), [rewers](assets/screenshots/coin-reverse.png), [klatka aktywnego obrotu](assets/screenshots/coin-rotation.png). Zrzuty przedstawiają wybrane fragmenty działającej galerii, nie makiety. Raport HTML Playwright: `playwright-report/index.html`; artefakty błędów i trace: `test-results/` (ignorowane przez Git).

## I. Weryfikacja

Środowisko: Ubuntu 24.04.2 x86_64, Node **22.23.4**, npm **10.9.9**, Chromium Playwright **159.0.8154.6**. Wersje bazowego stacku pozostały przypięte; pełna tabela: [TOOLCHAIN](TOOLCHAIN.md). Nowe deklaracje: SunCalc 2.1.4, Sharp 0.35.5 i frontendowy esbuild 0.28.2; nie wymuszano aktualizacji istniejących pakietów.

| Polecenie / kontrola                                 | Wynik   | Liczba / uwagi                                                                  |
| ---------------------------------------------------- | ------- | ------------------------------------------------------------------------------- |
| npm ci                                               | PASS    | Czysta instalacja z jednego lockfile; 369 zainstalowanych pakietów              |
| npm run typecheck                                    | PASS    | Frontend, backend, shared, konfiguracja i testy                                 |
| npm run lint                                         | PASS    | 0 błędów i ostrzeżeń ESLint                                                     |
| npm run format:check                                 | PASS    | Prettier; ponowione po uzupełnieniu raportu                                     |
| npm run test                                         | PASS    | **58/58**: 51 frontendowych, 5 API, 2 lokalne D1/R2; 6 plików                   |
| npm run build                                        | PASS    | Vite i lokalny bundle Workera; żadnego deploy                                   |
| npm run check                                        | PASS    | Pełny łańcuch po czystym npm ci                                                 |
| npm run test:e2e                                     | PASS    | **26/26**, 0 pominiętych; końcowy przebieg 36,5 s                               |
| npm audit --json                                     | PASS    | **0 podatności**; również 0 podczas czystego npm ci                             |
| npm run assets:optimize                              | PASS    | 37 oryginałów, 106 wariantów; ponowne generowanie 108 plików bez różnic SHA-256 |
| Grafiki w przeglądarce                               | PASS    | 37/37; bez błędów dekodowania i HTTP                                            |
| Zachowanie oryginałów / backendu / shared            | PASS    | Brak zmian względem Git                                                         |
| Uruchomienie dev i API                               | PASS    | Playwright uruchamia oba serwery; rzeczywisty health przez proxy                |
| Macierz szerokości i kombinacji                      | PASS    | 20 kombinacji; brak poziomego przewijania i przecięcia kart z dekoracjami       |
| Niezależna referencja astronomii                     | PASS    | 4 daty × 2 zdarzenia; odchylenia poniżej 30 s przy tolerancji 120 s             |
| Fizyczne urządzenia, Firefox/WebKit, czytniki ekranu | NOT RUN | Poza obecną macierzą; ograniczenie dalszej walidacji                            |
| Laboratoryjny benchmark GPU / Lighthouse             | NOT RUN | Nie wykonywano; stosowano kontrolę rozmiarów i zachowania                       |

Artefakty buildu: główny JS 204,66 kB (gzip 72,32 kB), leniwy chunk galerii 78,40 kB (gzip 32,11 kB), główny CSS 22,16 kB i CSS galerii 8,74 kB, HTML z bootstrapem 7,49 kB (gzip 3,72 kB). Worker: 788,6 KiB. Wyniki Vite dotyczą wielkości wygenerowanych plików, nie pomiaru czasu ładowania. Zapisano **13 zrzutów PNG**: osiem wariantów galerii, dwa otoczenia i trzy monety.

Zakres Vitest: zachowane scenariusze strony startowej/API, wybór i migracja motywów, zablokowany/uszkodzony storage, solar z niezależnymi referencjami i kontrolowanym zegarem, timer i cleanup, komponenty/obrazy, health/błędy/404 oraz rzeczywiste lokalne D1 i R2. Brak zdalnych zasobów.

Zakres E2E: 14 scenariuszy fundamentu (7 desktop + 7 mobile) oraz 12 rozszerzonych testów galerii. Jeden test galerii obejmuje macierz **4 kombinacje × 5 szerokości**, a inne jawnie tworzą kontekst dotykowy i konteksty stref czasowych. Nie liczymy każdej iteracji jako osobnego testu. Sprawdzane są obrazy 37/37, interaktywność, kontrast semantycznych par tekstu (4,5:1), brak poziomego przewijania i przecięcia kart z dekoracjami, stałe wymiary/pozycja sceny, modal/fokus, tooltip, moneta, reduced motion, izolacja symulacji i bootstrap bez Vue.

W czasie prac testy wykryły: brak jawnego zawijania fokusu modalu, zbyt mały odstęp narożników od kart przy pośredniej szerokości, graniczny kontrast tekstu pomocniczego oraz błędnie zawężony selektor Vue scoped CSS wpływający na root gaming. Problemy poprawiono; testy zachowano. Skorygowano też selektory testów dostępnych kontrolek i odróżniono dev-moduły URL od faktycznego transferu obrazów. Pierwszy niedokończony przebieg został przerwany po zidentyfikowaniu problemów, następnie wykonano pełne przebiegi.

Sandbox ograniczał odczyt npm audit, start wybranego procesu testowego i instalator esbuild; polecenia powtórzono poza izolacją po zgodzie narzędzia. Instalacja zgłasza istniejące ostrzeżenie deprecated node-domexception@1.0.0 w zależnościach pośrednich; audyt nie wykazuje podatności. Nie ukrywano nieudanych testów ani nie wyłączano scenariuszy w celu uzyskania PASS.

## J. Decyzje

Zatwierdzone przez właściciela: zakres 01A, dwie skórki, cztery kombinacje, domyślny solar, Warszawa, 37 materiałów, ich zachowanie, galeria, CSS 3D, warstwy i brak funkcji biznesowych/produkcji. Zlecenie 01A zastąpiło wcześniejszy domyślny tryb systemowy wyłącznie dla nowych użytkowników.

Robocze decyzje techniczne agenta: SunCalc, tolerancja referencji, timer 30 s, schema storage v1, bootstrap esbuild, lokalne fonty, jakość/rozmiary WebP, dialog i mechanizm focus trap, 480 ms crossfade oraz lokalne odstępy sceny. Są opisane jako techniczne w DW-009–012, oddzielnie od decyzji właściciela DW-008. Istotnych odstępstw architektonicznych lub zmian zasad biznesowych nie wprowadzono.

Zaktualizowano README, DESIGN_SYSTEM, DECISIONS, ARCHITECTURE, REQUIREMENTS, ROADMAP, CHANGELOG, TOOLCHAIN i aktualny zakres AGENTS. Dodano ten raport, ASSET_AUDIT, audyt JSON, referencje USNO oraz zrzuty. VISION, POINTS_ECONOMY, DATABASE i raport 00 zachowano jako dotychczasowe dokumenty bez zmiany ekonomii i schematu danych.

## K. Ryzyka i ograniczenia

- Brak istotnego brakującego materiału; wszystkie 37 są dostępne. Małe napisy odznak, różne marginesy pucharów i niewielka geometria par pozostają cechami zatwierdzonych ilustracji. Podpisy nie zależą od czytelności tekstu w bitmapie.
- Przy awarii pobrania obrazu przejście zachowuje poprzednią dekorację; może ona chwilowo odpowiadać poprzedniemu motywowi. Nie blokuje to UI.
- Kontrolki i kontrast sprawdzono automatycznie w Chromium. Nie wykonywano badań na fizycznych urządzeniach, innych silnikach ani czytnikach ekranu; nie jest to certyfikat pełnej zgodności WCAG.
- Fonty systemowe mogą różnić się między OS. Czasy solar są przybliżeniem astronomicznym; zegar urządzenia może być błędny, lecz nie steruje biznesem.
- Nie wykonano laboratoryjnego benchmarku GPU/Lighthouse ani pomiarów na słabym telefonie. Ruch jest uruchamiany na żądanie, dekoracje leniwe, a największy wariant WebP ma około 320 kB. Repozytorium nadal zawiera oryginały oraz zrzuty do oceny.
- Przed produkcją konieczne będą osobne decyzje o hostingu, CSP bootstrapu, docelowym układzie i szerszej macierzy przeglądarek. Lokalna konfiguracja Cloudflare nie jest konfiguracją produkcyjną.
- Ceny, punktacja, przyznawanie odznak, odnawianie serii, realne rankingi i integracje nadal wymagają osobnych etapów. Galeria niczego w tych obszarach nie zatwierdza.

## L. Git

Przed pracą: czysta gałąź **feature/stage-01a**, istniejący commit **00d064f — Complete stage 00 and add visual identity assets**. Repozytorium i GitHub były przygotowane przez właściciela. Nie inicjalizowano nowej historii ani nie zmieniano remotes.

Zmiany obejmują frontend (style, store, bootstrap, katalog, komponenty i galerię), jego testy, konfigurację testową/narzędziową, skrypt optymalizacji, warianty WebP i dokumentację. Jeden główny package-lock.json. Backend i shared są bez zmian, a 37 oryginałów nie ma różnic względem Git. Nie nadpisano zastanych zmian właściciela. Po implementacji zmiany pozostają lokalne i niezatwierdzone w Git.

Nie wykonano **commit, push ani deploy**. Nie utworzono zasobów chmurowych, migracji biznesowych ani konfiguracji produkcyjnej. Nie zmieniono globalnych narzędzi i pakietów systemowych.

## M. Następny etap

Weryfikacja techniczna zakończyła się powodzeniem. System stanowi bazę do **etapu 01B — Layout i nawigacja**, po ocenie i akceptacji właściciela. Do uzgodnienia pozostaje rozmieszczenie docelowych stref, nawigacja, integracja otoczenia z layoutem i ostateczne uwagi wizualne. Implementacja 01B nie została rozpoczęta.

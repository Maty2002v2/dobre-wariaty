# Raport implementacyjny — etap 01B

Implementacja: 2026-12-09. Końcowa weryfikacja: 2026-12-10. Gałąź: `feature/stage-01b`.

## 1. Status i zakres

Zaimplementowano wspólny szkielet portalu: layout, nawigację A2+A3/M3, routing, publiczny widok gościa, izolowany podgląd użytkownika, panele nagłówka i ustawienia wyglądu. Strona główna pozwala ocenić układ na przykładowych kartach. Nie jest finalną stroną etapu 01C.

Etapy 00, 01A i 01A.1 są zaakceptowane i połączone przez właściciela, zgodnie ze zleceniem. Raporty historyczne pozostają niezmienione. Etap 01B jest zaimplementowany i przygotowany do ręcznej oceny, **nie jest zaakceptowany**. Wszystkie wymagane kontrole techniczne przeszły; zakres i ograniczenia są odnotowane poniżej.

Nie wykonano commit, push, merge, rebase, reset, clean ani deploy. Nie rozpoczęto 01C/01E, nie zmieniono backendu, shared, bazy, bindingów i zależności. Nie tworzono zasobów Cloudflare.

## 2. Analiza i środowisko

Przed zmianami potwierdzono poprawną gałąź i czyste repozytorium. Przeczytano AGENTS, wymagania, architekturę, design system, decyzje i raporty wcześniejszych etapów; sprawdzono komponenty, routing, solar, assets, testy i skrypty. Bazowy `npm run check` zakończył się PASS: 58 testów, typy, lint, formatowanie i build. Pierwsza próba w sandboxie nie mogła uruchomić lokalnego emulatora (EPERM); ponowienie poza sandboxem zaliczyło oba testy D1/R2. Nie pomijano ich dla uzyskania pozytywnego wyniku.

Środowisko: Ubuntu 24.04.2, Node **22.23.4**, npm **10.9.9**, Chromium **159.0.8154.6** z Playwright **1.65.2**. Systemowy Node 18 nie był używany. Nie zmieniono globalnych narzędzi ani pakietów systemowych.

Zachowane zależności: Vue 3.5.47, Vue Router 5.6.1, Pinia 4.1.0, Vite 8.4.1, TypeScript 5.9.3, Tailwind 4.3.5, Sass 1.108.2, Lucide 1.89.0, SunCalc 2.1.4, Vitest 5.1.2. Pełny zestaw, w tym backend: [TOOLCHAIN](TOOLCHAIN.md). Jeden główny lockfile pozostaje identyczny. Nie instalowano ani aktualizowano zależności; istniejący Sharp służy wyłącznie zestawieniu zrzutów.

## 3. Architektura i główny layout

`App.vue` zawiera RouterView. Trasy portalu mają wspólnego rodzica `PortalLayout`; ich zmiana nie odtwarza layoutu. Test porównuje znacznik tej samej instancji DOM podczas nawigacji i zmian wyglądu. Galeria oraz zachowany fundament techniczny używają osobnego `AppLayout` warsztatowego.

```text
PortalLayout
├── skip link
├── PortalEnvironment (tło, dekoracje i kotwica postaci)
├── DesktopSidebar / NavigationLinks
├── portal-shell
│   ├── PortalHeader
│   ├── main / RouterView
│   └── footer
├── MobileNavigation
└── PortalPanels / BaseModal
```

Szkielety podstron są leniwie ładowane; wiele opisowych tras współdzieli `PortalPageView`. Konfiguracja nawigacji jest oddzielona od ikon, danych demo, store UI oraz widoków. Nie dodano modelu uprawnień, API ani logiki biznesowej.

## 4. Utworzone i zmienione komponenty

| Obszar              | Pliki i odpowiedzialność                                                                                                                                       |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout              | Nowy `layouts/PortalLayout.vue`, uproszczony `App.vue`, warsztatowy `AppLayout.vue` z własnym RouterView                                                       |
| Nawigacja           | Nowe `NavigationIcon`, `NavigationLinks`, `DesktopSidebar`, `MobileNavigation` w `components/navigation/`                                                      |
| Nagłówek i nakładki | Nowe `PortalHeader`, `PortalPanels`, `JoinInvitation`, `DemoPreviewControls` w `components/layout/`                                                            |
| Otoczenie           | Nowy `PortalEnvironment` składa istniejące `EnvironmentCorner`, `EnvironmentFoliage`, `PairedArtwork`                                                          |
| Widoki              | Nowy demonstracyjny `HomeView`, `PortalPageView`, `SettingsView`; stary HomeView zachowany jako `FoundationView`                                               |
| Galeria             | Nowy `NavigationShowcase`, dwunasta sekcja w `DesignSystemView`; wcześniejsze demonstracje zachowane                                                           |
| Komponenty wspólne  | `BaseModal`: opcjonalne placement i dismissOnBackdrop; `PortalExampleCard`: wspólne fixtures oraz opcjonalny headingTag; `NotFoundView`: fokusowalny tytuł     |
| Konfiguracja i stan | `config/navigation.ts`, `navigation-icons.ts`, `demo/fixtures.ts`, `stores/portal-ui.ts`, `demo-preview.ts`, rozszerzony Router                                |
| Weryfikacja         | `config/navigation.test.ts`, `tests/e2e/portal.spec.ts`, adaptacja adresów starych testów; `scripts/verify-portal-build.mjs`, `compose-portal-screenshots.mjs` |

Domyślne kontrakty poprzednich komponentów pozostają zgodne. `headingTag` domyślnie wynosi h3; portal używa h2 pod głównym tytułem. Zwykły BaseModal nadal jest wyśrodkowany i domyślnie nie zamyka się po kliknięciu tła.

## 5. Trasy i centralna konfiguracja

`config/navigation.ts` definiuje stabilny identyfikator będący nazwą Vue Router, adres, nazwę pełną/mobilną, ikonę, grupę, kolejność, prezentacyjny charakter publiczny/osobisty, widoczność w menu i pozycję dolnej nawigacji. Historia PS i seria wskazują profil jako rodzica aktywnej pozycji. Router oraz menu czytają to samo źródło.

| ID / nazwa trasy | Adres                      | Obecny widok                                 |
| ---------------- | -------------------------- | -------------------------------------------- |
| home             | `/`                        | Podgląd layoutu, sześć kart demo             |
| ranking          | `/ranking`                 | Publiczny szkielet                           |
| challenge        | `/wyzwanie`                | Opis i przykładowa karta wyzwania            |
| market           | `/targowisko`              | Opis i przykładowy przedmiot, bez zakupu     |
| help             | `/pomagamy`                | Publiczny szkielet                           |
| news             | `/aktualnosci`             | Publiczny szkielet                           |
| ideas            | `/pomysly`                 | Szkielet, kontekstowe zaproszenie dla gościa |
| profile          | `/profil`                  | Zaproszenie albo profil demo ze skrótami     |
| achievements     | `/osiagniecia`             | Zaproszenie albo demonstracyjna ilustracja   |
| inventory        | `/ekwipunek`               | Zaproszenie albo przykładowy przedmiot       |
| points           | `/profil/punkty`           | Zaproszenie albo fikcyjne saldo, bez księgi  |
| streak           | `/profil/seria`            | Zaproszenie albo fikcyjna seria              |
| notifications    | `/powiadomienia`           | Zaproszenie albo szkielet                    |
| settings         | `/ustawienia`              | Działające ustawienia wyglądu                |
| login            | `/logowanie`               | Opis; bez formularza i uwierzytelniania      |
| register         | `/rejestracja`             | Opis; bez tworzenia kont                     |
| design-system    | `/design-system`           | Zachowana galeria i nowa sekcja 12           |
| foundation       | `/design-system/fundament` | Zachowany ekran techniczny, health/retry     |
| not-found        | Nieznany adres             | 404 w layoucie portalu                       |

Bezpośrednie wejścia i odświeżenia wszystkich 17 tras katalogu przeszły test. Osobno zachowano testy fundamentu oraz 404. Historia przeglądarki działa, aktywna pozycja ma `aria-current`. Informacja access steruje wyłącznie prezentacją i **nie stanowi autoryzacji**.

## 6. Menu komputerowe i breakpointy

Panel po lewej ma 240 px, po zwinięciu 72 px, przejście 200 ms. Zawiera logo, widoczny przycisk zmiany szerokości, grupy menu i osobny scroll. Aktywna pozycja ma obramowanie, znacznik i pogrubienie. Kompaktowe ikony mają dostępne nazwy oraz podpowiedzi obsługujące hover, fokus i Escape; kursor może przejść na podpowiedź.

Świadomy wybór zapisuje się jako `{version:1, collapsed:boolean}` w osobnym `dw-sidebar-v1`. Odczyt waliduje typy, wersję, długość i obsługuje wyjątki. Brak lub uszkodzenie zapisu daje rozwinięte menu na szerokim ekranie. Preferencja wyglądu pozostaje niezależna.

| Szerokość CSS  | Nawigacja                    | Uzasadnienie                                         |
| -------------- | ---------------------------- | ---------------------------------------------------- |
| poniżej 768 px | M3: drawer i dolny pasek     | Zachowanie szerokości treści na telefonie            |
| 768–1099 px    | Kompaktowe 72 px             | Więcej miejsca na zawartość, nadal bez dolnego paska |
| od 1100 px     | 240/72 px według preferencji | Wystarczająca przestrzeń na menu z etykietami        |

Automatyczny kompakt nie nadpisuje preferencji. Przycisk rozwinięcia pozostaje widoczny, jest nieaktywny przy wymuszonym kompakcie i ma objaśnienie. Zwijanie nie zmienia URL, wartości pól ustawień ani instancji podstrony.

## 7. Nawigacja mobilna i dostępność

Kolejność jest dokładna: **Start, Ranking, Targ, Profil, Więcej**. Profil gościa prowadzi do zaproszenia. Nagłówek i Więcej otwierają ten sam drawer przez jeden stan `portal-ui.panel`. Panel wysuwa się z lewej, można przewijać jego zawartość; tło jest inert dzięki natywnemu dialogowi i ma zablokowany scroll.

Zamykanie: przycisk, Escape, kliknięcie poza panelem, wybór trasy i przejście do desktopu. Kliknięcie tła nie aktywuje linku pod spodem; gest rozpoczęty wewnątrz nie jest traktowany jako kliknięcie poza panelem. Fokus wraca do widocznego elementu otwierającego, a przy zmianie trasy trafia na h1. Jeżeli element zniknął, dostępny jest fallback do main.

Zachowano semantyczne header/nav/main/aside, skip link, aria-expanded, aria-current, widoczny fokus, natywne kontrolki, co najmniej 44 px dla kluczowych elementów dotykowych oraz prefers-reduced-motion. Stopka ma zapas nad dolnym paskiem; uwzględniono safe area. Dekoracje są aria-hidden i pointer-events:none. Testy potwierdzają kolejność Tab, Shift+Tab, powrót fokusu, Escape, dotyk, brak kliknięcia tła i reflow. Nie oznacza to pełnego audytu WCAG z czytnikami ekranu.

## 8. Gość, demo i panele nagłówka

Domyślnie gość widzi markę, logowanie i ustawienia, bez osobistego salda/serii/awatara. Publiczne strony nie wymagają konta. Zaproszenie pojawia się po wejściu w obszar osobisty lub próbie czynności wymagającej konta; nie otwiera się automatycznie przy wejściu na portal. Zamknięcie zachowuje bieżącą podstronę.

W dev `/?podglad=uzytkownik` włącza izolowany stan w pamięci. Przełącznik jest w ustawieniach i sekcji 12 galerii, jednoznacznie oznaczony jako deweloperski. `import.meta.env.DEV` ogranicza zarówno odczyt parametru, jak i setMode. W rzeczywistym buildzie parametr pozostawia gościa, przełącznik nie występuje. Potwierdzono to osobnym testem lokalnego preview na czterech trasach.

`demo/fixtures.ts` jest jedynym źródłem Wariat01, 1420 PS i 127 dni oraz aktywności 127/42/12/+2/62%. Podgląd nie zapisuje sesji ani tokenów, nie wysyła mutacji API i nie zmienia backendu. Odświeżenie adresu bez parametru przywraca gościa; przechodzenie wewnątrz SPA zachowuje stan do zakończenia podglądu.

Nagłówek demo otwiera portfel, serię, pusty panel powiadomień i menu użytkownika. Portfel prowadzi do historii PS i targowiska; seria do szczegółów. Awatar zawiera profil, osiągnięcia, ekwipunek, ustawienia i zakończenie podglądu. Dane nagłówka, portfela, profilu i serii są spójne. Przycisk codziennej aktywności w demo wyświetla wyłącznie lokalny komunikat, bez przyznania punktów.

## 9. Skórki, otoczenie i przyszłe animacje

Nie zmieniono tokenów czterech wyglądów, algorytmu astronomicznego, store motywów, bootstrapu ani zapisu preferencji wyglądu. Ustawienia używają dotychczasowego ThemeSwitcher. Pokazują niezależnie skórkę, tryb, rzeczywisty wariant jasny/ciemny oraz wschód, zachód i następną zmianę Warszawy przy solar. Domyślne adventure + solar i izolacja symulatora galerii pozostają zachowane.

Globalne otoczenie adventure wykorzystuje dzienne/nocne narożniki i roślinność. Jest fixed, poza przepływem; na mobile kończy się nad paskiem i safe area. Na niskich ekranach dekoracje maleją. Lokalna kotwica postaci znajduje się za lewą skałą; zachowano istniejące komponenty i przenikanie po decode. Nie powstały nowe pozy, sprite sheety ani animacja wymiany kompas/latarnia.

Warstwy: otoczenie 0, treść 1, sidebar 20, dolna nawigacja 30, skip link 50; dialog używa natywnego top layer. Gaming montuje tylko gradienty/geometrię CSS, bez roślinności i leśnych narożników. Istniejący krajobraz w karcie powitalnej jest wspólną ilustracją treści. Nie wprowadzono nowych globalnych tokenów; lokalne zmienne określają szerokość sidebaru i wymiary dekoracji.

## 10. Grafiki i ikony do późniejszego przygotowania

Zachowano wszystkie **37 PNG i 106 WebP**, katalog, manifest, monetę CSS i poprzednie zrzuty. Kontrola SHA-256 212 chronionych plików (grafiki, historyczne screenshoty, backend/shared, lockfile, katalog i mechanizmy motywów) nie wykazała różnic. Nie dodano nowych ilustracji ani pobranych materiałów.

`navigation-icons.ts` wykorzystuje cztery istniejące grafiki: `trophy-gold` (ranking), `badge-achievement` (osiągnięcia), `ps-capuchin-gold` (PS), `streak-flame` (seria). Pozostałe identyfikatory mają tymczasowe spójne SVG Lucide. Do ewentualnego zastąpienia własnymi ilustracjami pozostają:

| Identyfikator | Znaczenie / obecne SVG          |
| ------------- | ------------------------------- |
| home          | Start / House                   |
| challenge     | Wyzwanie / Dumbbell             |
| market        | Targowisko / Store              |
| help          | Pomagamy / HeartHandshake       |
| news          | Aktualności / Newspaper         |
| ideas         | Pomysły / Lightbulb             |
| profile       | Profil / UserRound              |
| inventory     | Ekwipunek / Backpack            |
| notifications | Powiadomienia / Bell            |
| settings      | Ustawienia / Settings2          |
| login         | Logowanie i rejestracja / LogIn |
| palette       | Galeria / Palette               |

Kontrolki techniczne menu, zamknięcia i zwijania używają Lucide Menu/Ellipsis/X/PanelLeftClose/PanelLeftOpen; nie potrzebują nowych ilustracji do działania. Awatar demo jest inicjałem W. Kompaktowe logo jest skalowanym zatwierdzonym logo, a nie nowym sygnetem; własny mały znak można ustalić osobno.

## 11. Mapa świata i decyzje techniczne

DW-015 dokumentuje decyzję właściciela: na premierę tylko A2+A3 i M3. Mapa świata jest odłożona. Nie dodano mapy, jej trasy, nieaktywnych przycisków, kompasu ani analityki. Ewentualna przyszła mapa ma używać centralnego katalogu, tych samych tras i podstron; brak dodatkowych store/API/logiki na zapas.

Samodzielne decyzje techniczne, w granicach zlecenia (DW-016/017):

- Utrzymanie rekomendowanych breakpointów 768/1100 po pomyślnej weryfikacji szerokości; osobny wersjonowany klucz sidebaru.
- Zagnieżdżone trasy i trwały layout, oddzielny warsztat; zachowanie starego ekranu pod /design-system/fundament.
- Ponowne użycie natywnego BaseModal jako drawera i paneli. Awatar to zwykłe linki w dialogu, bez sztucznego wzorca ARIA menu.
- Fikcyjne dane w jednym module, dev-only query i przełącznik bez trwałej sesji.
- Domyślne odnośniki osobiste pokazują zaproszenie; dolna pozycja Profil gościa zachowuje zatwierdzoną nazwę.
- Ikony Lucide i inicjał awatara jako rozwiązania tymczasowe; istniejący krajobraz we wspólnej karcie powitalnej.
- `vite/client` dodane do typów narzędzi, ponieważ E2E importuje centralną konfigurację z typami zasobów Vite. Bez wyłączenia kontroli strict.
- Testy galerii zapisują bieżące obrazy w test-results, aby nie nadpisywać zaakceptowanych historycznych zrzutów. Plansze porównawcze składa Sharp z rzeczywistych screenshotów.

## 12. Wyniki weryfikacji

| Polecenie / sprawdzenie                               | Wynik   | Liczba                      | Uwagi                                                                     |
| ----------------------------------------------------- | ------- | --------------------------- | ------------------------------------------------------------------------- |
| Bazowy npm run check                                  | PASS    | 58/58                       | Przed zmianami, również lokalne D1/R2                                     |
| npm run typecheck                                     | PASS    | —                           | Frontend, backend, shared, konfiguracja i testy                           |
| npm run lint                                          | PASS    | —                           | Bez ostrzeżeń i wyłączania reguł                                          |
| npm run format:check                                  | PASS    | —                           | Wszystkie pliki zgodne z Prettier; ponowione po uzupełnieniu raportu      |
| npm run test — frontend                               | PASS    | 72/72                       | 51 zachowanych i 21 nowych przypadków                                     |
| npm run test — API                                    | PASS    | 5/5                         | Niezmienione testy backendu                                               |
| npm run test — D1/R2                                  | PASS    | 2/2                         | Lokalne SELECT 1 oraz zapis/odczyt/usunięcie obiektu                      |
| npm run test — łącznie                                | PASS    | 79/79                       | 7 plików testowych                                                        |
| npm run test:e2e                                      | PASS    | 38/38                       | 28 wcześniejszych i 10 nowych; Chromium                                   |
| npm run build                                         | PASS    | —                           | Frontend i lokalny bundle Workera; bez deploy                             |
| npm run check — końcowy                               | PASS    | 79/79                       | typecheck, lint, format:check, test i build; 2026-12-10                   |
| npm audit --json --cache /tmp/dobre-wariaty-npm-cache | PASS    | 0 podatności                | Wszystkie poziomy, bez aktualizacji pakietów                              |
| node scripts/verify-portal-build.mjs                  | PASS    | 1 scenariusz, 4 trasy       | Faktyczny build ignoruje podgląd demo; wygląd zachowany po reload         |
| node scripts/compose-portal-screenshots.mjs           | PASS    | 4 plansze                   | Złożone wyłącznie z 27 rzeczywistych screenshotów                         |
| SHA-256 chronionych plików                            | PASS    | 212/212                     | Brak zmian, w tym backend/shared, grafiki i dawne zrzuty                  |
| npm run dev / health / proxy                          | PASS    | 2 procesy lokalne           | Playwright uruchamia Vite i Wrangler; wcześniejsze testy health zachowane |
| Konsola i zasoby                                      | PASS    | 17 tras + galeria 37 grafik | Bez pageerror i błędów pobierania obrazów w sprawdzonych przepływach      |
| Firefox / WebKit / sprzęt fizyczny                    | NOT RUN | —                           | Dostępne środowisko obejmuje Chromium                                     |
| Czytniki ekranu / natywne powiększenie przeglądarki   | NOT RUN | —                           | Sprawdzono programowo fokus, semantykę i reflow, nie pełny audyt ręczny   |

Nowe testy jednostkowe obejmują katalog i identyfikatory tras, grupy gość/demo, kolejność dolnej nawigacji, storage, błędne wartości i wyjątki, responsywne zwijanie z zachowaniem preferencji, sprzątanie listenera i izolację demo. E2E obejmuje wszystkie wskazane trasy, historię, focus/Tab/Escape, sidebar, menu mobilne, pięć skrótów, panele, zaproszenia, niezależne ustawienia, solar, brak zasłaniania oraz wstrzyknięte długie nazwy/duże wartości.

Macierz nowego portalu: cztery kombinacje × **320, 360, 390, 430, 768, 1024, 1280, 1440, 1920 px**. Dodatkowo niski ekran 768×360, przejście podczas otwartego menu, rzeczywiste zdarzenia touch w emulacji, reflow 720×450 odpowiadający 1440 px przy 200% powiększenia i font-size 200%. Nie symulowano natywnego menu zoom przeglądarki ani fizycznego obszaru notcha telefonu.

Pierwszy przebieg nowych E2E: 34/37 PASS. Dwa testy starego fundamentu naciskały Tab przed zakończeniem leniwego wejścia na trasę; dodano oczekiwanie na h1, pozostawiając wszystkie asercje fokusu. Trzeci używał dokładnego getByLabel dla label zawierającego select; zastąpiono go dostępną rolą combobox. Uporządkowano seed storage, aby nie resetował testowanej preferencji przy reload. Dodano test dotyku/reflow. Końcowy przebieg: 38/38 PASS, bez retries i pominięć.

W pierwszych screenshotach drawer był uchwycony w trakcie wysuwania; końcowe zdjęcia używają opcji animations:disabled, która kończy animację przed rejestracją. Kod interfejsu nadal animuje normalnie. Ostrzeżenie NO_COLOR/FORCE_COLOR dotyczy środowiska uruchomienia Playwright i nie jest błędem aplikacji. Zestaw wcześniejszych testów nie został osłabiony; ekran health zmienił wyłącznie adres, a test powrotu z 404 sprawdza nową stronę główną.

## 13. Zrzuty i plansze porównawcze

Katalog: [assets/screenshots/etap-01b](assets/screenshots/etap-01b/). Łącznie **27 screenshotów i 4 plansze**. Są to rzeczywiste obrazy Chromium, nie wygenerowane makiety. Historyczne 46 zrzutów 01A/01A.1 pozostaje zachowane.

| Plik                                                                                                       | Zakres               |
| ---------------------------------------------------------------------------------------------------------- | -------------------- |
| [comparison-desktop.png](assets/screenshots/etap-01b/comparison-desktop.png)                               | Plansza porównawcza  |
| [comparison-guest-member.png](assets/screenshots/etap-01b/comparison-guest-member.png)                     | Plansza porównawcza  |
| [comparison-mobile.png](assets/screenshots/etap-01b/comparison-mobile.png)                                 | Plansza porównawcza  |
| [comparison-sidebar.png](assets/screenshots/etap-01b/comparison-sidebar.png)                               | Plansza porównawcza  |
| [desktop-adventure-dark-collapsed.png](assets/screenshots/etap-01b/desktop-adventure-dark-collapsed.png)   | Desktop 1440×1000    |
| [desktop-adventure-dark-expanded.png](assets/screenshots/etap-01b/desktop-adventure-dark-expanded.png)     | Desktop 1440×1000    |
| [desktop-adventure-light-collapsed.png](assets/screenshots/etap-01b/desktop-adventure-light-collapsed.png) | Desktop 1440×1000    |
| [desktop-adventure-light-expanded.png](assets/screenshots/etap-01b/desktop-adventure-light-expanded.png)   | Desktop 1440×1000    |
| [desktop-gaming-dark-collapsed.png](assets/screenshots/etap-01b/desktop-gaming-dark-collapsed.png)         | Desktop 1440×1000    |
| [desktop-gaming-dark-expanded.png](assets/screenshots/etap-01b/desktop-gaming-dark-expanded.png)           | Desktop 1440×1000    |
| [desktop-gaming-light-collapsed.png](assets/screenshots/etap-01b/desktop-gaming-light-collapsed.png)       | Desktop 1440×1000    |
| [desktop-gaming-light-expanded.png](assets/screenshots/etap-01b/desktop-gaming-light-expanded.png)         | Desktop 1440×1000    |
| [drawer-adventure-dark.png](assets/screenshots/etap-01b/drawer-adventure-dark.png)                         | Otwarte menu 390×844 |
| [drawer-adventure-light.png](assets/screenshots/etap-01b/drawer-adventure-light.png)                       | Otwarte menu 390×844 |
| [drawer-gaming-dark.png](assets/screenshots/etap-01b/drawer-gaming-dark.png)                               | Otwarte menu 390×844 |
| [drawer-gaming-light.png](assets/screenshots/etap-01b/drawer-gaming-light.png)                             | Otwarte menu 390×844 |
| [guest-desktop.png](assets/screenshots/etap-01b/guest-desktop.png)                                         | Widok gościa         |
| [guest-mobile.png](assets/screenshots/etap-01b/guest-mobile.png)                                           | Widok gościa         |
| [join-invitation.png](assets/screenshots/etap-01b/join-invitation.png)                                     | Zaproszenie          |
| [mobile-adventure-dark.png](assets/screenshots/etap-01b/mobile-adventure-dark.png)                         | Telefon 390×844      |
| [mobile-adventure-light.png](assets/screenshots/etap-01b/mobile-adventure-light.png)                       | Telefon 390×844      |
| [mobile-gaming-dark.png](assets/screenshots/etap-01b/mobile-gaming-dark.png)                               | Telefon 390×844      |
| [mobile-gaming-light.png](assets/screenshots/etap-01b/mobile-gaming-light.png)                             | Telefon 390×844      |
| [panel-avatar.png](assets/screenshots/etap-01b/panel-avatar.png)                                           | Panel nagłówka       |
| [panel-streak.png](assets/screenshots/etap-01b/panel-streak.png)                                           | Panel nagłówka       |
| [panel-wallet.png](assets/screenshots/etap-01b/panel-wallet.png)                                           | Panel nagłówka       |
| [settings.png](assets/screenshots/etap-01b/settings.png)                                                   | Ustawienia           |
| [subpage.png](assets/screenshots/etap-01b/subpage.png)                                                     | Wyzwanie             |
| [width-1920.png](assets/screenshots/etap-01b/width-1920.png)                                               | Dodatkowa szerokość  |
| [width-320.png](assets/screenshots/etap-01b/width-320.png)                                                 | Dodatkowa szerokość  |
| [width-768.png](assets/screenshots/etap-01b/width-768.png)                                                 | Dodatkowa szerokość  |

Reprodukcja po uruchomieniu E2E: `node scripts/compose-portal-screenshots.mjs`. Zrzuty desktop pokazują początek strony w prawdziwym viewporcie, nie sztucznie zmniejszoną całą stronę. Pełne karty i stopkę można obejrzeć po przewinięciu działającego portalu.

## 14. Dokumentacja, ograniczenia i następne etapy

Zaktualizowano AGENTS, README, ARCHITECTURE, DESIGN_SYSTEM, REQUIREMENTS, ROADMAP, DECISIONS i CHANGELOG. Raporty wcześniejszych etapów pozostają historyczne. Opisy DW-015/016/017 oddzielają zatwierdzony kierunek od samodzielnych szczegółów technicznych.

Nie ma znanego błędu blokującego ocenę w sprawdzonym Chromium. Nie przeprowadzono weryfikacji Firefox, WebKit, czytników ekranu, urządzeń fizycznych, rzeczywistego notcha/safe area, natywnego zoom menu ani wydajności na słabych telefonach. Kontrast zachowanych tokenów ma wcześniejsze testy AA; nie jest to deklaracja kompletnej certyfikacji dostępności.

Podgląd użytkownika jest wyłącznie dev i resetuje się przy zwykłym odświeżeniu. Nie zapewnia autoryzacji. Konta, PS, serie, transakcje, zakupy, rankingi, zbiórki, powiadomienia, głosowania i API tych funkcji pozostają niewdrożone. Przykładowe liczby nie definiują ekonomii. Strony logowania/rejestracji nie przyjmują danych.

Interfejs główny 01C, animacje 01E, własne ikony, ewentualny mały sygnet, rzeczywiste treści i funkcje biznesowe wymagają kolejnych zleceń. Parom ilustracji dnia/nocy pozostaje istniejąca różnica geometrii; nie deformowano ich. Mapa jest odłożona bez terminu. Hosting produkcyjny SPA i routing serwera nadal wymagają osobnego projektu; build i lokalny preview nie są wdrożeniem.

## 15. Uruchomienie i ręczna weryfikacja

W przygotowanym środowisku Ubuntu:

```bash
cd /home/user/Projekty/dobre-wariaty
export PATH="$HOME/.nvm/versions/node/v22.23.4/bin:$PATH"
node --version
npm --version
npm ci
npm run dev
```

Jeżeli serwer już działa na 5173/8787, otwórz go w przeglądarce; nie uruchamiaj drugiego Vite. npm ci jest potrzebne na nowej instalacji, a obecne zależności są już zainstalowane. Polecenia nie zmieniają globalnego Node. Dokładna instalacja Ubuntu jest w README.

| Cel                            | Adres                                         |
| ------------------------------ | --------------------------------------------- |
| Gość / strona główna           | http://127.0.0.1:5173/                        |
| Ustawienia                     | http://127.0.0.1:5173/ustawienia              |
| Galeria                        | http://127.0.0.1:5173/design-system           |
| Użytkownik demo, wyłącznie dev | http://127.0.0.1:5173/?podglad=uzytkownik     |
| Fundament i stan API           | http://127.0.0.1:5173/design-system/fundament |
| Backend lokalny                | http://127.0.0.1:8787/api/v1/health           |

1. Otwórz `/` bez parametru. Sprawdź nagłówek gościa i brak automatycznego okna rejestracji.
2. W ustawieniach wybierz osobno obie skórki i jasny/ciemny; potem solar/system. Odśwież — wybory zostają. Solar pokaże godziny Warszawy i obowiązujący motyw.
3. Na szerokim ekranie zwiń/rozwiń menu. Zmień podstronę, odśwież, sprawdź Back/Forward. Przy 1024 px menu będzie kompaktowe; przy powrocie do 1440 px odtworzy preferencję.
4. Na 390 i 320 px sprawdź dokładnie pięć dolnych skrótów. Otwórz Więcej i hamburger, przewiń menu, zamknij przyciskiem/Escape/poza panelem. Obróć lub rozszerz okno z otwartym menu.
5. Wejdź w Profil jako gość i kliknij odbiór PS na stronie głównej. Zaproszenie wyjaśni brak kont; po zamknięciu pozostajesz na miejscu.
6. Otwórz adres demo albo w dev wybierz podgląd w ustawieniach. Sprawdź saldo, serię, dzwonek i awatar. Przejdź do historii, profilu i szczegółów; dane mają być spójne. Zakończ podgląd z menu awatara.
7. Sprawdź Tab/Shift+Tab, widoczny fokus, skip link i poruszanie po ikonach zwiniętego menu. Podczas dialogu tło nie powinno być aktywne.
8. Obejrzyj galerię: stare sekcje, monetę, symulator solar i nową sekcję 12. Symulacja nie może zmienić rzeczywistych ustawień portalu.
9. Porównaj cztery wyglądy ze zrzutami. Obejrzyj dół strony, dekoracje i stopkę nad paskiem mobilnym.
10. Zweryfikuj `/design-system/fundament` i health, nieznaną trasę 404 oraz powrót do portalu.

Kontrole z tego środowiska (wcześniej zatrzymaj dev przed E2E):

```bash
npm run check
PLAYWRIGHT_BROWSERS_PATH=/tmp/dobre-wariaty-playwright npm run test:e2e
PLAYWRIGHT_BROWSERS_PATH=/tmp/dobre-wariaty-playwright node scripts/verify-portal-build.mjs
node scripts/compose-portal-screenshots.mjs
npm audit
```

Na nowym komputerze zainstaluj Chromium przez `npx playwright install chromium` i użyj jego domyślnego cache lub ustaw tę samą własną ścieżkę podczas instalacji i testów. Weryfikator buildu wymaga istniejącego frontend/dist i wolnego portu 4173; sam zamyka lokalny preview po teście.

Fundament 01B jest przygotowany do oceny właściciela. Dopiero jego akceptacja pozwoli rozważyć commit, połączenie i osobne zlecenie 01C; w tym zadaniu zatrzymujemy się na raporcie.

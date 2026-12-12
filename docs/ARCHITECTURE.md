# Architektura

## Podział odpowiedzialności

Monorepo npm workspaces: frontend, backend, shared. Jeden package-lock.json w katalogu głównym. Pakiety są prywatne. shared eksportuje źródła TypeScript konsumowane przez bundlery; nie wymaga osobnego wydania. Nie zawiera sekretów ani implementacji backendowej.

Frontend: Vue 3 Composition API/SFC, Router z trwałym PortalLayout i oddzielnym warsztatem, Pinia dla preferencji wyglądu, nawigacji i izolowanego podglądu demo. TypeScript strict. Centralna marka w frontend/src/config/brand.ts. API jest odpytywane przez wydzielony serwis, a odpowiedź walidowana kontraktem Zod ze shared.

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

## Warstwa wizualna etapu 01A

Router udostępnia dodatkowy, leniwie importowany widok `/design-system`. Historyczna strona techniczna sprawdzająca health jest od etapu 01B zachowana jako `/design-system/fundament`. W etapie 01A nie powstała docelowa nawigacja. Backend, shared, bindingi oraz kontrakt health pozostają bez zmian. Punkty i aktywności galerii są wyłącznie lokalnymi przykładami prezentacji.

Moduły `theme/preferences.ts` i `theme/solar.ts` są niezależne od Vue. Pierwszy odpowiada za walidację i migrację ustawień, drugi za obliczenia Warszawy i konwersję dat. Są używane zarówno przez wczesny bootstrap HTML (bundlowany esbuild w pluginie Vite), jak i przez store Pinia. Store jest jedynym właścicielem zegara 30 s i listenerów focus/visibility/system theme; zwalnia je przy dispose. Galeria trzyma symulację w stanie lokalnego komponentu, bez mutacji zegara store i localStorage.

`config/assets.ts` jest typowanym katalogiem URL-i i grup, a `asset-manifest.json` opisuje warianty, wymiary i opisy. `scripts/optimize-assets.mjs` używa Sharp jako narzędzia developerskiego; generuje WebP i raport z SHA-256 oryginałów. Oryginały nie są importowane do buildu. W Vite dev importy `?url` pobierają małe moduły zawierające adresy; dopiero element img pobiera binarny obraz. W buildzie adresy znajdują się w skompilowanym chunku. Nie ma backendowego magazynu mediów ani edycji R2.

Komponenty bazowe używają tokenów skórek. Komponenty portalowe odpowiadają za prezentację grafik/liczb. EnvironmentDecorations i PairedArtwork izolują warstwy, responsywne kotwice i dekodowane przejścia. Galeria składa je z tych samych komponentów, bez kopiowania czterech wersji interfejsu. Szczegóły kontraktów i rozbudowy: DESIGN_SYSTEM.md.

SunCalc 2.1.4 działa lokalnie i nie wymaga API ani geolokalizacji. Zapisane odpowiedzi USNO to tylko statyczne, niezależne dane testowe. Żadna operacja ekonomii lub uprawnień nie zależy od czasu klienta. Nowe zależności developerskie: bezpośrednio zadeklarowane Sharp 0.35.5 i esbuild 0.28.2, już obecne w drzewie narzędzi.

## Dopracowanie wizualne 01A.1

Zmiany dotyczą warstwy prezentacyjnej. Materiały, głębia, kształty i refleksy są tokenami CSS; istniejące kontrakty BaseButton/BaseCard/BaseProgressBar pozostają zachowane. Galeria współdzieli PortalExampleCard pomiędzy siedmioma przykładami i AppearanceComparison. Lokalne wrappery data-skin/data-theme nie korzystają ze store ani API. Rant CSS monety składa się z 48 powierzchni wokół zachowanych bitmap. Nie dodano zależności, zasobów graficznych ani zmian backendu, shared, storage czy algorytmu solar. Dokumentacja wyglądu: DESIGN_SYSTEM; wynik wdrożenia: ETAP_01A_1_REPORT.

## Layout i nawigacja 01B

`App` zawiera wyłącznie RouterView. Trasy portalu są dziećmi `PortalLayout`; ich przełączanie podmienia wewnętrzny RouterView, zachowując nagłówek, menu, otoczenie i stan store. Galeria `/design-system` i fundament mają osobny `AppLayout` warsztatowy. Szkielety podstron są leniwie ładowane; wiele opisowych tras współdzieli `PortalPageView`.

```text
App / RouterView
├── PortalLayout
│   ├── PortalEnvironment (z-index 0; lokalna postać za skałami)
│   ├── DesktopSidebar (20)
│   ├── portal-shell (1): PortalHeader / main / RouterView / footer
│   ├── MobileNavigation (30)
│   └── PortalPanels / BaseModal (natywny top layer)
└── AppLayout: galeria i fundament
```

Centralne `config/navigation.ts` opisuje identyfikatory (jednocześnie nazwy Vue Router), ścieżki, etykiety, ikony, grupy, kolejność i prezentacyjny charakter publiczny/osobisty. Router i wszystkie menu czytają ten katalog. `config/navigation-icons.ts` mapuje 16 identyfikatorów na cztery istniejące ilustracje i 12 ikon Lucide. Pole access służy wyłącznie widoczności UI, nie zabezpiecza danych.

`portal-ui` posiada wersjonowaną preferencję `dw-sidebar-v1`, szerokość okna oraz jeden stan panelu dla obu przycisków mobilnych i kontrolek nagłówka. Wymuszone zwinięcie 768–1099 px nie zapisuje storage. Zmiana trasy zamyka panel i przenosi fokus na h1; przejście na desktop zamyka drawer. `BaseModal` zachowuje dotychczasowe domyślne zachowanie, dodając opcjonalne placement i dismissOnBackdrop. Natywny dialog zapewnia modalność, dodatkowy cykl Tab i body lock zachowują kontrolę nad fokusem i przewijaniem.

`demo/fixtures.ts` definiuje wspólne bazowe wartości przykładowego użytkownika i demonstracji galerii. Etap 01C rozszerza je w `demo/home.ts`. Store `demo-preview` inicjalizuje podgląd z parametru URL wyłącznie przy `import.meta.env.DEV`; również setMode sprawdza ten warunek. Brak zapisu stanu do storage, sesji, tokenów i mutacji API. Odświeżenie zwykłej ścieżki przywraca gościa. To narzędzie oceny UI, nigdy autoryzacja.

Globalne otoczenie jest fixed, poza przepływem, aria-hidden i pointer-events:none. Korzysta z dotychczasowych EnvironmentCorner/Foliage i PairedArtwork; pary dzień/noc i algorytm solar są zachowane. Mobilne dekoracje kończą się nad paskiem i safe area. Gaming montuje tylko CSS. Slot postaci ma kotwicę za lewą skałą; nie zawiera nowej animacji. Nie dodano nowych globalnych tokenów ani zależności.

Klasyczna nawigacja A2+A3/M3 jest jedyną wdrażaną na premierę. Potencjalna mapa ma w przyszłości czytać ten sam katalog i prowadzić do tych samych widoków, bez osobnych store, API i logiki. Nie ma nieużywanego interfejsu mapy, routera mapy ani przełącznika. Decyzja: DW-015.

## Strona główna 01C

`HomeView` składa 13 komponentów w `components/home/`: hero, wspólny moduł nagrody/serii, osiem sekcji publicznych i reużywalny `HomeSection` (nagłówek, loading/error/empty, retry, link). Nie zawiera danych fikcyjnych. `home/types.ts` definiuje modele prezentacyjne i dyskryminowaną unię `SectionData<T>`; to nie zatwierdzone kontrakty przyszłego API. `home/presentation.ts` odpowiada wyłącznie za formatowanie, wybór wierszy dostarczonego rankingu, procent inicjatywy i sprawdzanie linku źródłowego.

`demo/home.ts` zawiera deterministyczne scenariusze i fabryki niezależnych danych. Store `demo-preview` jest jedynym bieżącym źródłem użytkownika, salda, serii, kalendarza i sekcji. Udany odbiór stosuje gotowy snapshot `after`, a nie oblicza progów/nagród; ponowienia po sukcesie są ignorowane. Scenariusz błędu nie zmienia użytkownika. Nie ma sztucznych opóźnień, requestów mutujących, storage punktów ani zegara aktywności. Produkcyjne inicjalizowanie zwraca pusty widok publiczny i ignoruje parametry demo. To izolacja prototypu, nie autoryzacja docelowego systemu.

Dane osobiste są współdzielone przez nagłówek, panele, profil, historię punktów, szczegóły serii i własny wiersz rankingu. Ranking aktualizuje tylko liczbę PS własnego użytkownika; kolejność i pozycje są przekazane. Retry zastępuje tylko wskazaną sekcję. Wyszczególnione stany można ustawić w `HomePreviewControls` wewnątrz istniejącego panelu deweloperskiego.

Poniżej 1280 px lista kluczy komponentów zachowuje kolejność mobilną (ranking przed wyzwaniem). Od 1280 px te same instancje są przemieszczane w DOM do układu desktopowego, bez duplikacji i bez rozbieżności wizualnej/fokusowej. `matchMedia` ma cleanup. Siatka przechodzi z jednej kolumny do dwóch od 768 px i sześciu jednostek od 1280 px. Progi i zachowanie menu 01B pozostają nietknięte.

Krajobraz wybiera `landscapePair(skin)` w centralnym katalogu. `LandscapeBanner` przyjmuje opcjonalne `skin` i `compact`; `PairedArtwork` zachowuje przenikanie po decode. Zmiana skórki wymienia tylko parę obrazów; nie odtwarza layoutu ani store. Błąd obrazu pozostawia tekst na semantycznej powierzchni. Backend/shared i ekonomia nie zostały rozszerzone. Przyszłe API może dostarczyć dane do tych samych komponentów; zatwierdzanie jego kontraktów nastąpi osobno.

## Ranking i Wyzwanie TJM 01D.1

Czyste moduły `community/calendar`, `ranking`, `challenge`, `sync` oddzielają obliczenia od Vue. `community/fixtures` tworzy niezależne deterministyczne kopie. Nie są kontraktem API ani implementacją backendu. Store `community` posiada uczestników, zamknięte snapshoty i stan treningów/publikacji/audytu; istniejący `demo-preview` inicjalizuje scenariusz i zgłasza jednorazowy odbiór. `publicHome` wyprowadza ranking/trening z tego samego stanu co podstrony, bez użycia salda w rankingu.

Router zachowuje katalog/menu 01B, zastępując komponenty tras ranking/challenge. Dodatkowe `/spolecznosc/:id` i DEV-only `/dev/wyzwanie` są podrzędne wobec tego samego layoutu. Profil otrzymuje allowlistę pól, nie prywatne konto. Prywatność w istniejących Ustawieniach nie tworzy pełnego panelu konta. Trasa administratora jest rejestrowana warunkowo podczas kompilacji, a każda mutacja sprawdza DEV i osobny stan administratora. W produkcji brak fixture i kont, strony mają empty; pozostaje niezależny symulator.

Data cywilna → ordinal UTC służy wyłącznie odejmowaniu dni kalendarza; konwersja chwil do dat/miesięcy używa Europe/Warsaw. Nie zmieniono algorytmu solar. Historia renderuje 25 dni, wykresy rzeczywiste ostatnie 60, prognoza do 120 próbek z sumą O(1). Archiwum pozostaje snapshotem, trofea są projekcją zamkniętych wyników. Importy identyfikujemy platformą + ID, bez sumowania rezultatów. Audyt zawiera kopie poprzedniego/nowego zapisu i pozostaje prywatnym stanem warsztatu.

Zasady i definicje: [COMMUNITY_CHALLENGE](COMMUNITY_CHALLENGE.md). Granice przyszłego serwera i decyzje produkcyjne: [BACKEND_INTEGRATION_01D1](BACKEND_INTEGRATION_01D1.md). Backend/shared, bindingi, pakiety i lockfile bez zmian.

## Dopracowanie 01D.1.1

`community/lifecycle.ts` wyprowadza stan/czas/cel/koniec/luki/wykluczone zapisy oraz wpływ proponowanej korekty. `challengeStats`, `trainingDay` i `milestones` respektują tę samą granicę. Kalendarz oblicza lifecycle raz dla zestawu komórek, a statystyki raz przed iteracją — bez kwadratowego skanowania historii. Nie ma produkcyjnego schedulera. Snapshot przed/po i potwierdzenie są częścią audytu ręcznych zapisów; import po końcu zachowuje publikację bez aktualizacji treningu.

`RankingPodium` współdzieli trzy grupy i dostępny BaseModal, natywna tabela ma własny scroll oraz strony 25. Parametr `wiersz` odtwarza wewnętrzny scroll po powrocie z profilu. Zmiana query na tej samej trasie ranking nie przewija dokumentu. `ExerciseTile` i `ChallengeMilestones` wydzielają aktualne elementy widoku, bez nowych abstrakcji API. Dotychczasowy LineChart nadal obsługuje symulator; osobna publiczna lista historii i cztery wykresy zostały usunięte z kompozycji strony.

Nowa paleta jest ograniczona do tokenów adventure dark. Nie zmieniono backendu/shared, bindingów, manifestów, zależności, assetów ani preferencji/solar. Pełne nowe reguły i konsekwencje przyszłego API: COMMUNITY_CHALLENGE oraz BACKEND_INTEGRATION_01D1.

## Kalendarz i kamienie milowe 01D.1.2

`community/calendar-presentation.ts` mapuje zachowane stany dnia na cztery publiczne oznaczenia, korzystając z wyprowadzonego końca. Komponenty nie zmieniają reguł lifecycle. `community/milestones.ts` ma jeden katalog 28 progów, projekcję kompatybilnego API `milestones` oraz obliczenia pewności i postępu. `challenge.ts` re-eksportuje API; zależność w przeciwnym kierunku jest tylko typem, bez cyklu wykonania.

Obliczenia przechodzą raz po okresie wyzwania, z 18 stałymi progami ćwiczeń, O(dni × stały katalog). Kalendarz nadal renderuje tylko miesiąc. Pełna siatka ma 28 małych wpisów, a nie historię wszystkich dni. Daty osiągnięcia nie są dodatkowym mutowalnym stanem i są przeliczane po korekcie. Nie zmieniono `lifecycle`, `sync`, progresji, API, backendu, rankingu ani kontraktów profili.

Historyczne screenshoty 01D.1.1 są chronione; stare E2E zapisują regresję do ignorowanego `test-results/stage-01d1-1-regression`. Nowe materiały i pomiary trafiają do `docs/assets/screenshots/etap-01d1-2/`.

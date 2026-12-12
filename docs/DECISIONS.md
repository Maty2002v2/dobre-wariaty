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

## DW-008 — zakres etapu 01A i rozdzielenie wyglądu

- Data: 2026-12-08.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA w zleceniu etapu 01A.
- Decyzja: dwie skórki, cztery wynikowe kombinacje, niezależna preferencja solar/light/dark/system; nowy użytkownik adventure + solar. Galeria i dostarczone grafiki, bez dashboardu, nowych funkcji biznesowych i etapu 01B.
- Uzasadnienie: ocena wspólnego systemu wizualnego przed budową docelowego układu.
- Konsekwencje: zastępuje domyślne ustawienie systemowe z DW-005 dla nowych użytkowników. Zachowujemy jawne stare preferencje. Etap 00 jest zaakceptowany; jego raport pozostaje historyczny.

## DW-009 — astronomia i aktualizacja wyglądu

- Data: 2026-12-08.
- Status: ROBOCZA TECHNICZNA AGENTA w ramach zatwierdzonego trybu solar.
- Decyzja: SunCalc 2.1.4 (BSD-2-Clause, natywne typy, bez runtime dependencies), Intl Europe/Warsaw, półotwarty przedział od wschodu do zachodu, jeden timer 30 s i odświeżenie po powrocie do karty. Niezależna referencja USNO, tolerancja 120 s. Fallback do urządzenia.
- Uzasadnienie: lokalna, mała biblioteka zamiast własnego modelu astronomicznego lub zewnętrznego API; poprawna data Polski niezależnie od urządzenia.
- Konsekwencje: wynik opisuje umowny horyzont; nie zależy od pogody. Zegar klienta nie jest źródłem prawdy biznesowej. Symulacja tylko lokalna, lata 2000–2099; jesienną dwuznaczną godzinę rozstrzygamy na wcześniejsze wystąpienie, wiosenną lukę odrzucamy.

## DW-010 — trwałość preferencji i pierwszy render

- Data: 2026-12-08.
- Status: ROBOCZA TECHNICZNA AGENTA.
- Decyzja: wersjonowany obiekt dw-appearance-v1, odczyt starego dw-theme, walidowane wartości, bezpieczna obsługa niedostępnego storage. Ten sam moduł preferencji i solar w bootstrapie head i Pinia.
- Uzasadnienie: niezależne ustawienia oraz ograniczenie błysku niewłaściwego motywu bez rozbieżnych algorytmów.
- Konsekwencje: skrypt generowany przez esbuild; produkcyjne CSP wymaga później hash/nonce. Nie powstaje PWA ani stan na backendzie.

## DW-011 — materiały graficzne i lokalne warstwy

- Data: 2026-12-08.
- Status: ZATWIERDZONE PRZEZ WŁAŚCICIELA materiały i ograniczenia; ROBOCZA TECHNICZNA AGENTA realizacja.
- Decyzja: zachowanie 37 PNG, 106 proporcjonalnych wariantów WebP, typed catalogue, lazy loading, bez wycinania i zmian artystycznych. Scena demonstracyjna, slot postaci za skałami, krótki crossfade po decode; gaming wykorzystuje CSS bez leśnych dekoracji.
- Uzasadnienie: ograniczenie transferu i kontrolowana hierarchia warstw przy zachowaniu wspólnych płócien par dzień/noc.
- Konsekwencje: różnice geometrii zatwierdzonych ilustracji pozostają widoczne w przenikaniu. Brak finalnej animacji wymiany kompasu na latarnię, sekretów i silnika efektów. Globalny layout otoczenia ustali etap 01B.

## DW-012 — typografia, dostępność i moneta

- Data: 2026-12-08.
- Status: ROBOCZA TECHNICZNA AGENTA w zatwierdzonym zakresie.
- Decyzja: lokalne fonty systemowe, semantyczne tokeny czterech kombinacji, natywny dialog z jawnym cyklem Tab, natywne selecty, tooltip obsługujący dotyk. Moneta jako dwa płaskie obrazy CSS 3D, tylko ręczny start i stop.
- Uzasadnienie: brak zewnętrznych fontów i zbędnych zależności; dostępne kontrolki i mały koszt animacji.
- Konsekwencje: fonty różnią się między OS; obrót nie daje realistycznej grubości monety. Reduced motion wyłącza ruch, pozostawiając ręczny wybór awersu/rewersu. Nie dodano modeli ani bibliotek 3D.

## DW-013 — dopracowanie charakteru systemu 01A.1

- Data: 2026-12-09.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA w zleceniu 01A.1; szczegóły wyglądu DO OCENY.
- Decyzja: rozwijamy istniejące komponenty i galerię, rozróżniając kształty, materiały, cienie i oświetlenie skórek. Dodajemy demonstracyjną aktywną serię i wspólne porównanie czterech kombinacji.
- Uzasadnienie: po ocenie 01A właściciel uznał fundament i palety za zadowalające, ale oczekuje wyraźniejszego charakteru inspirowanego grami.
- Konsekwencje: zachowujemy astronomię, preferencje, backend, bazę i wszystkie zatwierdzone grafiki. Brak etapu 01B i funkcji biznesowych.

## DW-014 — materiały CSS, izolowane porównanie i rant monety

- Data: 2026-12-09.
- Status: ROBOCZA TECHNICZNA AGENTA w zatwierdzonym zakresie 01A.1.
- Decyzja: dodatkowe tokeny materiałów i reliefu, pseudoelementy CSS, refleks 520 ms na interakcję, wspólny PortalExampleCard w galerii i lokalnych wrapperach porównania. Rant monety: 48 segmentów, średnica około 174 px, grubość 12 px, przy oryginalnych stronach 180 px. Niezmienione API bazowych komponentów.
- Uzasadnienie: różny charakter przy wspólnej implementacji, bez nowych bibliotek/bitmap, bez zapisu preferencji przez podglądy. Rant pozostaje widoczny również przy 90° obrotu.
- Konsekwencje: moneta to przybliżenie CSS, oświetlenie jest stylizowane i związane z segmentami, bez fizycznego renderowania. Drobne różnice obrysu wynikają z oryginalnych grafik. Progress używa aktualizacji szerokości bez animacji, zachowując zaokrąglenia. Przycisk odbioru pokazuje tylko lokalny komunikat, a nie operację punktową. Zrzuty 01A.1 trafiają do osobnego podkatalogu, zachowując historię 01A.

## DW-015 — klasyczna nawigacja na premierę, mapa odłożona

- Data: 2026-12-09.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA w zleceniu 01B, po akceptacji i połączeniu 00/01A/01A.1.
- Decyzja: realizujemy A2+A3 na komputerze i M3 na telefonie. Mapa świata jest potencjalnym późniejszym rozszerzeniem. Na premierę brak mapy, jej podstrony, kompasu nawigacyjnego, przełącznika i analityki popularności nawigacji.
- Uzasadnienie: właściciel wybrał czytelną, codzienną nawigację przy zachowaniu indywidualnego charakteru portalu.
- Konsekwencje: centralny katalog tras i ikon zasila obecne menu; przyszła mapa powinna korzystać z tych samych identyfikatorów, tras, podstron, store i API. Nie tworzymy nieużywanych abstrakcji ani alternatywnej logiki biznesowej. Gotowość 01B do oceny nie oznacza akceptacji ani rozpoczęcia 01C.

## DW-016 — trwały layout i preferencja menu

- Data: 2026-12-09.
- Status: ROBOCZA TECHNICZNA AGENTA w zatwierdzonym zakresie 01B.
- Decyzja: wspólny rodzic PortalLayout z zagnieżdżonym RouterView; galeria ma osobny layout warsztatowy, zachowany fundament trafia pod /design-system/fundament. Jedna konfiguracja definiuje 17 tras i ich prezentacyjne właściwości, identyfikator jest nazwą trasy. Breakpointy 768/1100 px; szerokości 240/72 px; przejście 200 ms.
- Uzasadnienie: zachowanie stanu layoutu, galerii i testów health, bez duplikowania całej listy tras. Dziewięć szerokości i cztery wyglądy mieszczą się bez poziomego przewijania.
- Konsekwencje: osobny klucz dw-sidebar-v1 ma wersję 1 i boolean collapsed; uszkodzony/niedostępny storage daje bezpieczny stan domyślny. Automatyczny kompakt nie zmienia preferencji. Pole access nie jest rzeczywistym zabezpieczeniem. Historyczne testy fundamentu zmieniają adres; asercje działania API i dostępności pozostają.

## DW-017 — izolowany podgląd i wspólne nakładki

- Data: 2026-12-09.
- Status: ROBOCZA TECHNICZNA AGENTA w zatwierdzonym zakresie 01B.
- Decyzja: fixtures.ts jest wspólnym źródłem demo; import.meta.env.DEV ogranicza inicjalizację z ?podglad=uzytkownik i zmianę trybu. Przełącznik jest tylko w dev w ustawieniach/galerii. Jeden stan panelu obsługuje nagłówek i oba wejścia mobilne. Nakładki korzystają z rozszerzonego natywnego BaseModal; menu awatara jest listą linków w dialogu, bez sztucznego role=menu.
- Uzasadnienie: ocena obu stanów bez tworzenia pozornego systemu logowania; wspólne zachowanie fokusu, Escape, tła i body lock, bez nowej biblioteki UI.
- Konsekwencje: demo nie zapisuje sesji ani tokenów i nie wywołuje mutacji API. Zwykłe odświeżenie przywraca gościa. Faktyczny build ignoruje parametr podglądu. Globalne otoczenie używa starego PairedArtwork i slotu za skałą; przyszła animacja pozostaje poza zakresem. Brak zmian backendu i zależności.

## DW-018 — zakres 01C i odłożona przebudowa wyglądu

- Data: 2026-12-10.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA (zlecenie 01C, akceptacja 01B).
- Decyzja: 11 obszarów strony głównej, wspólny moduł nagrody/serii, kolejność mobilna z rankingiem przed wyzwaniem, dwa nowe krajobrazy gamingowe. Zachowanie layoutu 01B i dotychczasowego systemu wizualnego.
- Uzasadnienie: priorytetem jest funkcjonalny interfejs i jego stany, bez przedłużania prac eksperymentami wizualnymi.
- Konsekwencje: bez nowych mechanik, API, podstron 01D. Animacje 01E oraz własne ikony, awatary, przezroczystości, pełnoekranowy krajobraz i nowe ilustracje/roślinność 01F lub po premierze pozostają odłożone. Mapa wymaga osobnego uzgodnienia.

## DW-019 — jeden stan demonstracji i jawne dane prezentacyjne

- Data: 2026-12-10.
- Status: ROBOCZA TECHNICZNA AGENTA w zatwierdzonym zakresie 01C.
- Decyzja: rozszerzenie `demo-preview` o fabryki danych `demo/home.ts`, prezentacyjne typy `home/types.ts`, gotowe snapshoty odbioru i niezależne stany ośmiu sekcji publicznych. Deterministyczne scenariusze i tydzień 7–13 grudnia 2026.
- Uzasadnienie: spójne wartości we wszystkich istniejących widokach bez tworzenia produkcyjnej ekonomii lub kontraktów API.
- Konsekwencje: saldo/seria są wyłącznie w pamięci, sukces jest jednorazowy, błąd nie zwiększa liczb, reset i odświeżenie odtwarzają scenariusz. Build ignoruje demo i pokazuje gościa/puste sekcje. Nie zmieniono backendu/shared.

## DW-020 — jedna lista komponentów i rozszerzenie zasobów

- Data: 2026-12-10.
- Status: ROBOCZA TECHNICZNA AGENTA w zatwierdzonym zakresie 01C.
- Decyzja: kluczowana lista przestawia te same sekcje przy 1280 px, siatka ma 1/2/6 jednostek. Krajobrazy wybiera centralne `landscapePair`; tylko para ilustracji jest przemontowywana przy zmianie skórki. `BaseProgressBar` otrzymuje opcjonalny `valueText` dla rzeczywistego wyniku przekraczającego 100%.
- Uzasadnienie: zgodna kolejność DOM/klawiatury, brak podwójnych instancji, czytelne stany i zachowanie istniejących komponentów.
- Konsekwencje: menu pozostaje przy progach 01B. Nowe WebP 768/1280/1404 bez powiększania PNG, fallback krajobrazu i miniatury. Procent paska jest ograniczony tylko wizualnie; tekst i aria-valuetext pokazują wynik rzeczywisty. Link wideo musi mieć HTTP(S), dozwolony host i ścieżkę materiału; brak URL nie tworzy fałszywej akcji.

## DW-021 — ranking i profile

- Data: 2026-12-11.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA w zleceniu 01D.1.
- Decyzja: rankingi ogólny i miesięczny używają zdobytych PS, competition ranking i miesięcy Europe/Warsaw. Zero niesklasyfikowane; zamknięte wyniki są snapshotami, trofea trwałe dla wszystkich miejsc 1–3. Publiczna allowlista i pięć niezależnych domyślnie ukrytych pól profilu.
- Uzasadnienie: porównywalność aktywności niezależna od wydawania i remisów, jasne reguły prywatności.
- Konsekwencje: demonstracyjny odbiór aktualizuje saldo/sumę/miesiąc bez zmiany archiwum. Produkcja wymaga atomowego backendu, snapshotów, filtracji odpowiedzi i uzgodnienia korekt zamkniętych miesięcy. Pełne zasady: COMMUNITY_CHALLENGE.

## DW-022 — kalendarz i wyniki TJM

**Częściowo zastąpiona przez DW-026 (2026-12-12): kontynuacja po niepełnym dniu i dawny cykl życia są nieaktualne. Progresja i ochrona wyników pozostają.**

- Data: 2026-12-11.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA w zleceniu 01D.1.
- Decyzja: po 1 powtórzeniu obu ćwiczeń, wzrost o 1 co 14 dni kalendarza Warszawy. Brak oficjalnych przerw, zamrożeń, resetu i nadrabiania. Jeden wynik dnia, znane nieujemne całkowite wartości, siedem statusów. Znaczniki publikacji opisują sumę, korekta ręczna ma pierwszeństwo, konflikt nie nadpisuje automatycznie.
- Uzasadnienie: wieloletnia, przewidywalna progresja oraz audytowalne rzeczywiste wykonanie.
- Konsekwencje: rzeczywisty start pozostaje do ustalenia; demo dnia 127 używa celu 10/10. Braki nie są zerami. Wyniki użytkowników i seria PS są niezależne. Integracje platform pozostają symulatorem.

## DW-023 — lokalne modele, daty i ograniczone renderowanie

**Publiczna historia 25 dni, cztery wykresy i rozbudowane statystyki zastąpione przez DW-025/027. Architektura, daty i izolacja DEV pozostają.**

- Data: 2026-12-11.
- Status: ROBOCZA TECHNICZNA AGENTA w zatwierdzonym zakresie 01D.1.
- Decyzja: czyste moduły frontend/community, store community współpracujący z demo-preview, allowlista publicProfile, ordinal dat cywilnych, stały zegar demo 2026-12-10. Historia 25 wpisów, wykresy 60 dni / 120 próbek, prognoza O(1) do miliona dni. DEV-only trasa warsztatu, osobna aktywacja administratora, brak trwałych mutacji.
- Uzasadnienie: jedna spójna demonstracja bez przedwczesnego kontraktu API, zależności i backendu; kontrolowana wydajność wieloletniej historii oraz możliwość powtarzalnej weryfikacji.
- Konsekwencje: reset/odświeżenie odtwarza fixture, wygląd i SPA zachowują dane. W produkcji puste strony i działający symulator. Kalendarz nie jest zależny od czasu trwania doby. Statystyki skuteczności/pokrycia i obsługa częściowo znanych wyników są opisane w COMMUNITY_CHALLENGE jako definicje prezentacyjne.

## DW-024 — edycje filmów i audyt

- Data: 2026-12-11.
- Status: ROBOCZA TECHNICZNA AGENTA w zatwierdzonym zakresie 01D.1.
- Decyzja: zmiana opisu wpływająca na rozpoznany dzień/wynik wymaga ręcznego rozstrzygnięcia. Identyczny import nie tworzy dodatkowego audytu ani naliczenia; zgodna druga platforma tworzy relację. Usunięcie filmu nie usuwa wyniku. Audyt demonstracji ma deterministyczny czas i osobnego autora; UI pokazuje ostatnie 100 wpisów.
- Uzasadnienie: ochrona korekt, powtarzalność i uniknięcie cichego nadpisania już znanej historii.
- Konsekwencje: brak automatycznego rozstrzygania konfliktów i brak realnego pobierania danych. Produkcyjny transport, unikalność, transakcje, autoryzacja, monitoring i retencja audytu wymagają backendu. Bez adresu fixture nie tworzy linku do rzekomo istniejącego filmu.

## DW-025 — Górska noc i kompaktowa prezentacja

- Data: 2026-12-12.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA, zlecenie 01D.1.1; realizacja do ręcznej oceny.
- Decyzja: adventure dark używa palety C (#12161C, #20262F, #343E4B, #CFAB65, #E8EBEF); trzy pozostałe palety pozostają. Trzy puchary 2/1/3 grupują remisy, tabela ma scroll/sticky header i strony po 25. Wyzwanie ma sześć kompaktowych obszarów, bez osobnej historii i czterech wykresów.
- Uzasadnienie: zgłoszone przez właściciela dominacja zieleni, zbyt długie strony i nadmiar statystyk.
- Konsekwencje: nowe tokeny wyłącznie adventure dark, niezmienione ilustracje/solar/layout; wszystkie informacje historyczne dostępne przez kalendarz. Dotychczasowe asercje usuniętych elementów UI zastępujemy kontrolami nowego układu, nie usuwamy pozostałych scenariuszy.

## DW-026 — jedno niepowtarzalne Wyzwanie TJM

- Data: 2026-12-12.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA; nadrzędna wobec wcześniejszej kontynuacji po opuszczonym dniu.
- Decyzja: najwcześniejszy zakończony dzień z potwierdzonym niepełnym celem któregokolwiek ćwiczenia kończy wyzwanie. Brak danych wymaga potwierdzenia, dzień bieżący nie kończy wyzwania. Po końcu cel/czas/sumy są ograniczone; historia pozostaje. Bez restartu, wznowienia i edycji.
- Uzasadnienie: fundamentalna zmiana zasad przez właściciela.
- Konsekwencje: wspólne stany przed startem/w trakcie/oczekuje/zakończone na home i podstronie; wyniki po końcu wyłączone bez kasowania źródeł. Świadoma audytowana korekta pomyłki pozwala ponownie wyznaczyć stan tej samej historii. Produkcyjne szczegóły pozostają do ustalenia.

## DW-027 — wyprowadzanie stanu i potwierdzanie korekt demonstracyjnych

- Data: 2026-12-12.
- Status: ROBOCZA TECHNICZNA AGENTA w zatwierdzonym zakresie 01D.1.1.
- Decyzja: czysty lifecycle wyprowadzany z deterministycznego zegara i rekordów. Zmiana daty końca przez ręczny zapis wymaga niepustej przyczyny i osobnego potwierdzenia przed/po. Import zmieniający zakończenie kierowany do konfliktu, po końcu zachowuje źródło bez zapisu treningu. Potwierdzony ciąg liczymy od startu do pierwszej luki/niepowodzenia. Progi czasu za luką oczekują weryfikacji.
- Uzasadnienie: jeden spójny wynik bez duplikacji liczników, ochrona przed przypadkową zmianą końca, brak deklarowania niepotwierdzonych osiągnięć.
- Konsekwencje: historia może skorygować wcześniejszą datę końca; źródła i audyt zostają. Domyślna fixture zmieniona na pełne dni z luką 85, aby nie przedstawiać dawnej porażki jako aktywnego wyzwania. Istnieją niezależne scenariusze zakończenia. Model nie jest finalnym kontraktem API.

## DW-028 — uproszczony kalendarz i 28 progów

- Data: 2026-12-12.
- Status: ZATWIERDZONA PRZEZ WŁAŚCICIELA, zlecenie 01D.1.2; realizacja do ręcznej akceptacji.
- Decyzja: cztery publiczne kategorie kalendarza, zachowane szczegóły i stany domenowe. Katalog 10 progów czasu i po 9 ćwiczeń, trzy kompaktowe sekcje i zwinięta pełna siatka. Ostatni próg nie ogranicza wyzwania.
- Uzasadnienie: prostsza legenda i czytelna wieloletnia ścieżka bez nadmiaru domyślnie widocznych kart.
- Konsekwencje: nowe warstwy prezentacji/obliczeń; bez zmian reguł zakończenia, audytu, PS, rankingu i backendu. Identyfikatory wcześniejszych progów zachowane.

## DW-029 — pewność osiągnięć przy niepełnej historii

- Data: 2026-12-12.
- Status: ROBOCZA TECHNICZNA AGENTA w zatwierdzonym wymaganiu nieprzyznawania niepotwierdzonych osiągnięć 01D.1.2.
- Decyzja: wartość postępu czasu pochodzi z confirmedRun; sumy ćwiczeń obejmują znane wyniki, a stan osiągnięcia i pewna data są rozpatrywane osobno. Wcześniejsza luka mogąca zmienić koniec lub datę przekroczenia daje oczekiwanie, bez ostatecznej daty. Nieosiągnięcie po końcu deklarujemy wyłącznie wtedy, gdy jest rozstrzygnięte dostępnymi danymi.
- Uzasadnienie: nieznany wynik nie jest zerem, a późniejsza suma nie dowodzi kontynuacji przez lukę. Dzień końca wchodzi do sum ćwiczeń, ale nie jest kolejnym pełnym dniem ciągłości.
- Konsekwencje: jedna stara asercja daty progu za 79 nieznanymi dniami zastąpiona sprawdzeniem stanu oczekującego i braku daty; pozostałe regresje zachowane. Pełna historia potwierdza daty. Korekta używa istniejącego audytu i potwierdzania końca.

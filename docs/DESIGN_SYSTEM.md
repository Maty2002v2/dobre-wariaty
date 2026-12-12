# System wizualny — etap 01A po dopracowaniu 01A.1

Status: system 01A/01A.1 i layout 01B są zaakceptowane. Strona główna 01C jest zaakceptowana. Dopracowanie 01D.1.1 czeka na ręczną akceptację. Galeria: `/design-system`; poniżej opisano również historyczne etapy. Trzy palety i wszystkie grafiki pozostają zachowane; adventure dark otrzymuje zatwierdzoną paletę C.

## Skórka i motyw

| Skórka / wynikowy motyw | Charakter                                                                                                         |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------- |
| adventure / light       | Kremowe i piaskowe powierzchnie, brązowy tekst, oliwka, miękkie narożniki, dzienny krajobraz                      |
| adventure / dark        | Górska noc: chłodny grafit, stalowy błękit, jasny tekst, stonowane złoto, zachowany nocny krajobraz               |
| gaming / light          | Jasne lawendowe powierzchnie, fioletowe gradienty, turkusowy akcent, mniejsze promienie, wyraźniejsze obramowania |
| gaming / dark           | Granatowo-fioletowe powierzchnie, biel, neonowy turkus i fiolet, poświaty oraz pasy wyróżnionych kart             |

`skin` (`adventure`, `gaming`) jest niezależny od `themePreference` (`solar`, `light`, `dark`, `system`). `resolvedTheme` to wyłącznie `light` albo `dark`. Root otrzymuje `data-skin`, `data-theme` i `color-scheme`. Komponenty są wspólne dla czterech kombinacji. Gaming nie montuje leśnych narożników i roślinności; krajobrazy pozostają dostępne jako jawne banery prezentacyjne.

Nowa instalacja: adventure + solar. LocalStorage: `dw-appearance-v1`, obiekt `{version: 1, skin, theme}`. Walidujemy wersję i wartości, a zablokowany storage nie przerywa działania. Dotychczasowy `dw-theme=light|dark|system` migruje bez zmiany wyboru użytkownika. Nie usuwamy starego klucza. Nieprawidłowe nowe pola wracają do wartości domyślnych; uszkodzony JSON pozwala jeszcze odczytać stare ustawienie.

Przed uruchomieniem Vue mały skrypt w `<head>` ustawia aktualny wygląd. Jest generowany przez esbuild z tych samych modułów preferencji i astronomii co store, bez ręcznie powielonego algorytmu. Docelowe CSP musi uwzględnić hash lub nonce tego skryptu.

## Cykl słoneczny

Punkt odniesienia: Warszawa, 52.2297 N, 21.0122 E, `Europe/Warsaw`. SunCalc 2.1.4 wylicza wschód i zachód lokalnie. Brak geolokalizacji i zewnętrznych zapytań w działającej aplikacji. Intl określa polską datę i uwzględnia CET/CEST niezależnie od strefy urządzenia. Obliczenie zdarzeń kotwiczy południe UTC wybranej polskiej daty, z jawnym offsetem 0; porównywane są rzeczywiste chwile UTC.

- Jasny: `sunrise <= now < sunset`.
- Ciemny: przed wschodem oraz od chwili zachodu.
- Po zachodzie następne przełączenie przypada na wschód następnej polskiej daty.
- Jeden timer Pinia co 30 sekund; dodatkowe przeliczenie po `focus` i `visibilitychange` na widoczną kartę. Usunięcie store zwalnia timer i listenery.
- Przeglądarki mogą usypiać timery w tle. Powrót do karty koryguje stan natychmiast. Na aktywnej karcie opóźnienie przełączenia wynosi do około 30 sekund.
- Błąd obliczeń: bezpieczne użycie motywu urządzenia i ponowna próba przy kolejnym odświeżeniu.
- Zegar klienta wpływa jedynie na wygląd. Nie może określać punktów, nagród ani dni aktywności.

Galeria pozwala podać datę/godzinę Warszawy, wybrać lato/zimę oraz chwile przed i dokładnie na granicach. Symulacja zmienia tylko wydzielony podgląd, nie zapisuje storage, nie wywołuje API i znika po opuszczeniu widoku. Nieistniejąca godzina wiosennej zmiany czasu jest odrzucana; dla powtórzonej godziny jesiennej wybrano wcześniejsze wystąpienie. Zakres formularza: lata 2000–2099.

Referencje: [SunCalc](https://github.com/mourner/suncalc), [USNO API](https://aa.usno.navy.mil/data/api). Niezależne odpowiedzi USNO dla przesileń i dwóch dni zmiany czasu są zapisane w `tests/fixtures/usno-warsaw.json`. Tolerancja testu: 120 sekund, uwzględniająca zaokrąglenie referencji do minuty i różnice modeli astronomicznych/refrakcji. To cykl wizualny, nie pomiar rzeczywistego horyzontu lub pogody. Licencja BSD-2-Clause SunCalc jest dołączona w `frontend/public/licenses/suncalc.txt`.

## Tokeny

Źródło: `frontend/src/styles/tokens.css`. Nie wpisujemy kolorów poszczególnych skórek w komponentach.

| Grupa        | Przykładowe tokeny                                                                                                        |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Powierzchnie | background, surface, surface-elevated, surface-muted, surface-interactive, overlay, header-background, sidebar-background |
| Tekst        | text-primary, text-secondary, text-muted, text-inverse, text-on-primary, text-on-gold                                     |
| Kolory       | primary, primary-hover, primary-active, secondary, accent, gold, gold-hover, success, warning, error, info                |
| Obramowania  | border, border-strong, border-active, border-decorative, focus-ring                                                       |
| Efekty       | shadow-small/medium/large, glow-primary/gold/reward, gradient-primary/accent/reward, decorative-texture                   |
| Geometria    | radius-control/card, space-1/2/3/4/6/8                                                                                    |
| Typografia   | font-body, font-heading, heading-spacing                                                                                  |
| Ruch         | transition-fast/normal/environment, animation-intensity, button-lift                                                      |
| Warstwy      | layer-background/content/character/foreground/effects/popover                                                             |
| Otoczenie    | decoration-corner-width, decoration-foliage-height, environment-intensity                                                 |

`on-primary`, `focus` i `shadow-card` pozostają aliasami wspierającymi fundament. Wartości semantyczne tekstu są dobierane oddzielnie dla czterech zestawów. Złoto nie służy jako mały tekst na kremowym tle. Tekst na zdjęciowych krajobrazach otrzymuje pełną powierzchnię ochronną. Test przeglądarkowy sprawdza kontrast tekstów i etykiet na trzech podstawowych powierzchniach oraz oba końce gradientów przycisków i panelu akcentowego (minimum 4,5:1).

Font treści: lokalny stos systemowy. Nagłówki przygodowe: Trebuchet MS / Verdana / systemowy; gamingowe: Arial Black / systemowy. Brak pobieranych fontów, CDN i dodatkowych licencji fontów. Kształt może nieznacznie różnić się między systemami. Polskie znaki są prezentowane w galerii.

Tailwind odpowiada za układ i proste utilities, SCSS za charakter komponentów. Ruch opiera się na transform/opacity, bez efektów ciągle działających w tle. `prefers-reduced-motion` wyłącza animacje i przejścia, a przycisk uruchamiania monety jest wtedy niedostępny.

## Komponenty

| Komponent        | Kontrakt / zastosowanie                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------- |
| BaseButton       | primary, secondary, gold, ghost, danger; type, disabled, loading; natywny button            |
| BaseCard         | default, elevated, highlighted, reward; treść w slocie                                      |
| BaseBadge        | neutral, success, warning, error, info, gold; status zawsze ma tekst                        |
| BaseProgressBar  | value ograniczone do 0–100; standard, gold, reward; role i wartości ARIA                    |
| BaseModal        | modelValue, title; natywny dialog, Tab/Shift+Tab, Escape, przywracanie fokusu i przewijania |
| BaseTooltip      | text, label; hover, fokus, dotyk, Escape i zamknięcie poza kontrolką                        |
| ThemeSwitcher    | niezależne, opisane selecty skórki i preferencji motywu                                     |
| BrandLogo        | dostarczone logo, size, centralna nazwa marki w alt                                         |
| CurrencyIcon     | face front/back, size, opcja decorative                                                     |
| PointsAmount     | amount, change, size; format PL i PS; wyłącznie prezentacja                                 |
| MascotImage      | welcome, coin, heart, sad, shield, flame                                                    |
| StreakIndicator  | days, active; płomień i tekst, bez obliczania serii                                         |
| ItemImage        | shield, potion, flame                                                                       |
| TrophyImage      | bronze, silver, gold, diamond, champion                                                     |
| AchievementImage | 12 logicznych wariantów z katalogu                                                          |
| LandscapeBanner  | theme opcjonalnie nadpisuje bieżący wynik, eager, treść w slocie                            |

Typy wariantów i ścieżki są w `config/assets.ts`, wygenerowane wymiary, alt i warianty w `asset-manifest.json`. `AssetImage` zapewnia srcset, sizes, proporcje, ładowanie leniwe i puste alt dla dekoracji. URL-e w katalogu nie oznaczają pobrania obrazów. Szczegóły audytu i optymalizacji: [ASSET_AUDIT](ASSET_AUDIT.md).

Moneta: dwie oryginalne grafiki z `backface-visibility: hidden`, perspektywą i obrotem rewersu o 180°. Obrót rodzica o kolejne 180° pokazuje TJM bez lustrzanego odbicia. Pomiędzy stronami, odległymi o 12 px, znajduje się rant z 48 segmentów CSS z rowkowaniem i złotym gradientem. Start/stop tylko na żądanie; brak autostartu, silnika 3D i modeli GLB. Jest to stylizowane przybliżenie walca, nie fizyczna symulacja metalu. Różnice drobnych detali awersu/rewersu pozostają zgodne z oryginałami.

## Otoczenie

`EnvironmentDecorations` tworzy lokalny, izolowany kontekst sceny. Nie dekoruje jeszcze globalnego layoutu aplikacji. Warstwy:

1. Krajobraz: layer-background 0.
2. Treść: layer-content 1, z zarezerwowanym miejscem nad i pod kartami.
3. W narożniku: lokalny character-plane 2 ze slotem.
4. Skały narożnika i górna roślinność: foreground 3, zasłaniające właściwe fragmenty postaci.
5. Token effects 4 jest miejscem na przyszłe efekty; obecnie brak silnika efektów.
6. Popover 5; natywne dialogi są w przeglądarkowej top layer.

Dekoracje są `aria-hidden`, z pustym alt i `pointer-events: none`. Same warstwy nie mają niezależnych reakcji na kliknięcia. Narożniki zachowują pełne płótna i stałe proporcje: lewy 1448/1086, prawy 1536/1024; roślinność 2149/366. Kotwice: lewy dół, prawy dół i góra. Nie ma zmiany wymiarów sceny przy przełączeniu dnia/nocy. Responsywne odstępy rezerwują obszar poza kartami, a narożniki maleją na telefonie.

`PairedArtwork` pokazuje od razu aktualny stan, bez początkowej animacji. Podczas zmiany dekoduje nowy obraz przed przejściem opacity 480 ms. Nieudana wymiana zachowuje dotychczasową dekorację. Numer żądania chroni przed spóźnionym zakończeniem poprzedniego przełączenia. Wyłączenie ruchu pomija przejście. Niewielkie różnice geometrii ilustracji nie są morfowane.

Scena ładuje obrazy dopiero blisko viewportu przez IntersectionObserver; gaming w ogóle nie montuje leśnych dekoracji. Prezentacyjna kapucynka wychyla się za skałę wyłącznie po kliknięciu i jest opisana jako demonstracja warstw. Nie wykonuje wymiany kompasu na latarnię.

## Rozszerzanie po zatwierdzeniu zakresu

- Nowa skórka: rozszerz typ Skin, etykiety, walidację, dwa zestawy tokenów i testy kontrastu/responsywności. Nie kopiuj komponentów.
- Nowa grafika: dodaj zatwierdzony oryginał, wpis optymalizatora (alt/rozmiary/grupa), zaktualizuj oczekiwaną liczbę materiałów i uruchom `npm run assets:optimize`. Przejrzyj audyt i warianty na obu tłach.
- Nowa para dekoracji: wspólne wymiary płótna i kotwice, logiczna para w katalogu, istniejący mechanizm PairedArtwork; sprawdź obszar bezpieczny.
- Przyszła animacja: użyj slotu character-plane, zachowaj skały przed postacią i rozdzielenie UI. Osobno uzgodnij klatki i zachowanie. Nie dodawaj mechanik sekretów ani zdarzeń sezonowych w etapie 01A.

## Galeria i dostępność

Jedenaście sekcji: wygląd/paleta, typografia, komponenty bazowe, marka/kapucynki, moneta, serie/przedmioty, puchary/odznaki, siedem kart demonstracyjnych, solar, otoczenie i porównanie czterech wariantów. Dane przykładowe są oznaczone; przycisk odbioru w przykładzie zmienia wyłącznie lokalny komunikat demonstracyjny, bez naliczania PS, API ani storage. Karty nie stanowią dashboardu.

Kontrolki mają etykiety, cele około 44 px, widoczny fokus, natywną obsługę klawiatury i status tekstowy. Galeria jest sprawdzana w 320, 390, 768, 1024 i 1440 px, w czterech kombinacjach. Audyt automatyczny nie zastępuje przyszłej weryfikacji na fizycznych urządzeniach i czytnikach ekranu.

## Charakter komponentów po etapie 01A.1

Zatwierdzony cel: obie skórki mają różnić się również materiałem, kształtem i głębią. Palety bazowe pozostają zachowane; realizacja efektów jest roboczą decyzją techniczną do oceny właściciela.

| Element      | Przygodowa                                               | Gamingowa                                                     |
| ------------ | -------------------------------------------------------- | ------------------------------------------------------------- |
| Geometria    | Miękkie, szerokie narożniki; ciepła wewnętrzna ramka     | Asymetryczne narożniki; małe geometryczne romby               |
| Materiał     | Drobna faktura papieru, ciepły refleks                   | Ukośna geometria CSS, fioletowe i cyjanowe światło            |
| Primary      | Zielony gradient, krawędź i podstawa 4 px, górny refleks | Mocniejszy fioletowy gradient, podstawa 5 px, szybsza reakcja |
| Statystyki   | Miękkie zagłębione pola                                  | Wyraźne bloki z cyjanowym paskiem i mniejszym promieniem      |
| Reward       | Złota podwójna ramka, narożniki i ciepłe oświetlenie     | Złota ramka, fioletowa poświata i chłodny refleks             |
| Ciemny motyw | Górska noc (od 01D.1.1), złote akcenty                   | Głęboki granat/fiolet i kontrast neonowych akcentów           |

Hierarchia: default ma delikatną fakturę i niewielki cień; elevated mocniejszy cień; highlighted akcent skórki; reward złote obramowanie, lokalne światło i ramkę wewnętrzną. Zwykłe karty nie podnoszą się na hover i nie udają przycisków. Grafiki mają niewielkie, statyczne cienie/poświaty tylko w kontekście prezentacyjnym; oryginalne pliki i wrappery katalogu pozostają niezmienione.

Nowe grupy tokenów: `button-depth/relief/edge/gloss`, `gradient-gold`, `gold-edge/relief`, `material-light`, `card-light/inset`, `reward-border/light`, `texture-size`, `ornament-size/angle/border-width/radius`, `stat-border/radius/shadow`, `art-shadow/halo`, `streak-light`, `progress-track/gradient`, `control-inset` oraz `coin-edge/light/shadow`. Skorygowano gradient-primary, promienie, czas gamingowego transition-fast i wybrane cienie/poświaty. Kolory tekstu i podstawowe powierzchnie są zachowane.

Refleks przycisku trwa 520 ms, występuje tylko przy hover/fokusie primary/gold i mieści się w górnym pasku 6 px, poza tekstem. Naciśnięcie obniża przycisk o 3 px i skraca cień podstawy. Disabled/loading wyłączają transform, cień i refleks; natywny disabled blokuje zdarzenia. Secondary/ghost pozostają spokojne. Reduced motion wyłącza animacje i przejścia.

Progress: zaokrąglone wypełnienie z gradientem, nieruchomy refleks i zagłębiony tor. Szerokość wynika bezpośrednio z ograniczonej wartości, bez animacji layoutu; dzięki temu promień zakończenia nie skaluje się wraz z wartością. Suwak zachowuje natywną klawiaturę i semantykę. Select ma CSS-owy znacznik rozwijania; checkbox korzysta z accent-color, a jego etykieta ma co najmniej 44 px wysokości. Modal i tooltip otrzymują akcentowane krawędzie oraz głębię, bez zmiany mechanizmu fokusu/dotyku.

`PortalExampleCard` współdzieli przykłady challenge/streak/reward między `PortalExamples` i `AppearanceComparison`. Pozostałe przykłady to codzienna aktywność, pomaganie, ranking i aktualność. Wartości 127, 42, 12, +2 PS, 62%, miejsce 01 i 1420 PS są fikcyjnymi danymi do oceny wyglądu, nie ustaleniami biznesowymi.

Porównanie używa czterech lokalnych wrapperów data-skin/data-theme i wspólnych tokenów, bez store wyglądu. Przyciski zmieniają tylko komunikat danego podglądu. Układ: jedna kolumna poniżej 700 px, dwie od 700 px, cztery od 1200 px. Nie zmienia root, localStorage ani zegara. Tokeny zależne od innych tokenów są deklarowane także na `[data-skin]`, aby rozwiązywały się lokalnie.

Weryfikacja i aktualne zrzuty: [raport 01A.1](ETAP_01A_1_REPORT.md). Raport i 13 zrzutów pierwotnego 01A pozostają historyczne.

## Layout portalu — etap 01B

Warstwa portalu korzysta z istniejących tokenów czterech kombinacji, bez zmian zaakceptowanej palety, materiałów lub ilustracji. Nie dodano globalnych tokenów: lokalne `--sidebar-width` oraz nadpisania rozmiarów dekoracji sterują geometrią layoutu. Adventure używa ciepłego panelu i dekoracyjnego obramowania; gaming zachowuje geometryczne narożniki, fiolet/cyjan i własne gradienty. Aktywna pozycja ma również grubszą typografię, obramowanie i pionowy/powyższy znacznik, a nie sam inny kolor.

- Desktop: panel 240 px, zwinięty 72 px, przejście 200 ms; logo istniejące, kompaktowe przez skalowanie. Osobny scroll menu, dostępne etykiety i podpowiedzi ikon na hover/focus z Escape.
- 768–1099 px: automatyczne 72 px. Zapisany świadomy wybór użytkownika zostaje zachowany. Kontrolka rozwijania jest widoczna, nieaktywna z opisem ograniczenia.
- Poniżej 768 px: nagłówek, wspólny drawer i dolne Start / Ranking / Targ / Profil / Więcej. Elementy kluczowe mają minimum 44 px, safe area w pasku i drawerze. Podgląd użytkownika ma na telefonie drugi wiersz PS/serii.
- Dialogi: natywny top layer. Drawer z lewej, szerokość min(21rem, viewport − 2.5rem); panele konta maksymalnie 27rem, desktop przy prawej krawędzi, mobile wyśrodkowane. Wszystkie zamykane przez Escape i poza panelem, z powrotem fokusu. Preferencja ograniczonego ruchu wyłącza przejścia.

PortalEnvironment jest poza przepływem treści; używa zatwierdzonej roślinności i narożników. Na telefonie kończy się nad dolnym paskiem, na niskich ekranach zmniejsza dekoracje. Postać ma pusty slot w przestrzeni za lewą skałą. Istniejące przenikanie po decode pozostaje; nie deformujemy różnej geometrii ilustracji. Gaming ma wyłącznie otoczenie CSS, bez leśnych narożników i roślinności. W 01B krajobraz karty powitalnej był wspólną ilustracją treści. Od 01C gaming ma własną zatwierdzoną parę, zgodnie z opisem poniżej.

Historyczna strona główna 01B była tylko podglądem układu: powitanie, krajobraz, sześć przykładowych kart. Używa BaseCard, BaseButton, BaseProgressBar, PortalExampleCard oraz komponentów grafik/PS. PortalExampleCard otrzymał opcjonalny headingTag (domyślnie h3 jak dotychczas), aby sekcje strony mogły używać h2. BaseModal dodał opcjonalne placement i dismissOnBackdrop, zachowując dotychczasowe wartości domyślne.

Galeria zachowuje 11 wcześniejszych sekcji i dodaje sekcję 12 nawigacji z tymi samymi komponentami. Podgląd demo dostępny wyłącznie w dev. Panel ustawień korzysta z istniejącego ThemeSwitcher i store; zmiana skórki, pory dnia lub ręcznego motywu nie odtwarza layoutu. Naturalny solar i jego symulator nie zostały zmienione.

Historyczne obrazy i warunki weryfikacji 01B są w [raporcie 01B](ETAP_01B_REPORT.md). Poniższe uzupełnienie opisuje aktualną stronę 01C; animacje 01E nadal wymagają osobnego zlecenia.

## Strona główna 01C i punkty podmiany prezentacji

Kompaktowy hero, wspólny moduł PS/serii i spokojne BaseCard sekcji publicznych korzystają z zaakceptowanych tokenów bez zmiany palet lub typografii. Złoto skupione jest na przycisku nagrody i monecie. Tydzień rozróżnia stany ikoną, opisem i obramowaniem, nie samym kolorem. Loading/błąd mają status tekstowy; wynik odbioru korzysta z `aria-live=polite`. Graficzne fallbacki zachowują treść, miniatura rezerwuje proporcje. Nie dodano globalnych tokenów ani animacji. BaseProgressBar ma opcjonalny tekst `valueText` i `aria-valuetext`, dzięki czemu wynik powyżej 100% jest opisany rzeczywistą liczbą, mimo ograniczenia szerokości wypełnienia. Dotychczasowy kontrakt i domyślne zachowanie pozostają zgodne.

| Co można zmienić później                                | Obecne miejsce konfiguracji                                                                               |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Palety, powierzchnie, gradienty, ramki, przezroczystość | `styles/tokens.css`; sekcje używają `surface`, `surface-elevated`, `border`, `primary`, `gradient-accent` |
| Tło portalu i dekoracje                                 | `PortalEnvironment`, `EnvironmentDecorations`, katalog `config/assets.ts`                                 |
| Krajobraz hero                                          | `landscapePair(skin)` w `config/assets.ts`, manifest; tryb `compact` w `LandscapeBanner`                  |
| Tło/dekoracje menu                                      | Istniejący `sidebar-background`, `DesktopSidebar`, `PortalEnvironment`                                    |
| Ilustracja wyzwania i pomagania                         | Opcjonalne `illustration: AssetId` w modelach prezentacyjnych                                             |
| Miniatura filmu i przedmioty                            | `thumbnail` / `image: AssetId`, katalog zatwierdzonych zasobów                                            |
| Ułożenie sekcji                                         | Kluczowana lista i CSS grid w `HomeView`; pojedyncze instancje                                            |
| Odstępy i wygląd karty                                  | `HomeSection`, istniejący `BaseCard`, scoped style konkretnej sekcji                                      |

Gamingowy hero korzysta z dwóch nowych krajobrazów, ale nadal nie otrzymuje leśnych narożników. Przygodowy zachowuje wcześniejszą parę. Hero dobiera **rozwiązany** motyw (również solar/system), bez zmiany algorytmu Warszawy. Galeria otrzymuje sekcję 13 krajobrazów oraz rozszerzony istniejący panel demonstracji.

Kierunek przyszły zaakceptowano jako inspirację, nie zmianę 01C: krajobraz całej strony, półprzezroczyste menu i nagłówek, własne ikony/awatary, ilustracja twórcy na drążku, podium i dłonie z sercem, dalsza roślinność. Wszystkie pozostają na 01F lub później. Opcjonalny plik `future-visual-direction.webp` nie został dostarczony; nie dodano zastępczej grafiki. Animacje kapucynki/kompasu/PS: 01E. Mapa i produkcyjne mechaniki wymagają osobnych uzgodnień.

Aktualne pełne zrzuty i plansze: [raport 01C](ETAP_01C_REPORT.md).

## Podstrony 01D.1

Zachowano wszystkie tokeny, ilustracje, cztery warianty i otoczenie. Nowy `styles/community.scss` składa istniejące BaseCard, BaseButton, AssetImage i BaseProgressBar w podium, listę wyników, statystyki, publiczny profil, kalendarz i warsztat. Nie wprowadzono nowych awatarów ani ilustracji; inicjały są fallbackiem, trofea pochodzą z zatwierdzonego katalogu.

Podium grupuje remisujących według miejsca i nie ukrywa dodatkowych zwycięzców. Lista mobilna przenosi wynik pod nazwę w tym samym wierszu DOM. Długie nazwy/liczby zawijają się. Spokojne sekcje mają standardowe powierzchnie; podium i istotne cele używają obecnych akcentów. SVG korzysta z primary/text/border, bez zewnętrznej biblioteki i ciągłych animacji; dane są dostępne także tabelarycznie.

Status kalendarza ma tekst w nazwie dostępnej i symbol na przycisku, nie tylko kolor. Strzałki/Home/End są uzupełnieniem natywnego Tab/Enter; legenda opisuje znaczenia. Wybrany i bieżący dzień mają oddzielne obramowania. „Znajdź mnie” przewija i ustawia fokus wiersza. Formularze mają etykiety, natywne kontrolki i dotychczasowe widoczne fokusy. Unknown nie jest formatowany jako zero; pasek powyżej celu jest ograniczony tylko wizualnie. Skuteczność zawsze towarzyszy pokryciu danych. Reduced motion zachowuje istniejące globalne reguły.

Screenshoty tego etapu trafiają do `assets/screenshots/etap-01d1`, bez nadpisywania zaakceptowanych etapów. Dalsza przebudowa wizualna 01F jest poza zakresem.

## Dopracowanie 01D.1.1

Adventure dark: `background #12161C`, `surface #20262F`, `surface-elevated #343E4B`, `accent/gold #CFAB65`, `text-primary #E8EBEF`. Tekst pomocniczy #C4CBD5/#B4BECB, primary #AAC4DD (ciemny tekst na jasnym przycisku), hover #C5D8E9, aktywny #98B3CF, border #63748A/#94A6BB, focus #E4BF79. Gradienty przycisków, relief, światło materiału/nagród i akcenty są stalowo-złote. Zielony success pozostaje semantyczny. Zmiany tylko w dwóch istniejących blokach adventure dark; aliasy zasilają sidebar, header, mobilne menu, formularze, listy, dialogi i kontrolki. Bez lokalnych palet w komponentach i bez zmiany ilustracji/solar/preferencji.

Podium: trzy kolumny 2/1/3 również na telefonie, puchary 40–72 px, dwie nazwy maksymalnie, pełny tytuł/link oraz dostępny dialog remisów. Puste miejsce ma przygaszony puchar i tekst. Tabela: kompaktowe natywne wiersze z awatarem-inicjałami, sticky nagłówki, własne przewijanie (desktop 20–36 rem według wysokości, mobile 25 rem), scrollbar-gutter. Brak overscroll containment: można przejść gestem na przewijanie strony. Paginacja po 25 pozostaje poza tabelą. Wiersz własny otrzymuje fokus bez zmiany scrolla dokumentu.

Wyzwanie ma duży numer dnia, subtelne linie szlaku CSS, dwa symbole ćwiczeń SVG inline, trzy większe sumy i ścieżkę kamieni z istniejącym trofeum. Desktop od 1100 px: kalendarz i kamienie obok siebie. Szczegóły są pod miesiącem. Symulator i zasady domyślnie zwinięte. Stan zakończenia używa istniejącego złotego pucharu i pamiątkowego podsumowania; nie pokazuje aktywnego treningu. Brak nowych bitmap, fontów i bibliotek.

Historyczne opisy rozbudowanych statystyk, listy treningów oraz zielonego adventure dark powyżej odnoszą się do wcześniejszych etapów i są zastąpione tym uzupełnieniem. Zrzuty/porównania: `assets/screenshots/etap-01d1-1`. Raport: [ETAP_01D1_1_REPORT](ETAP_01D1_1_REPORT.md).

## Kalendarz i ścieżka TJM — 01D.1.2

Cztery oznaczenia: ✓ sukces, ? oczekiwanie, × zakończenie, neutralne pole bez statusu. Status nie zastępuje cyfry dnia, zaznaczenia ani niezależnego obramowania dzisiaj. Legenda w dwóch kolumnach jest krótsza na telefonie. Dzień końca używa semantycznego error, ukończone dni success; symbole i etykiety są dostępne bez rozróżniania barw.

Trzy kompaktowe sekcje mają ostatni etap, następny próg, liczby i BaseProgressBar. Pełna ścieżka w natywnym details jest domyślnie zwinięta i używa małej responsywnej siatki. Zdobyte kamienie mają złotą krawędź/znak ✓, najbliższy próg obrys primary, oczekujące ?. Daty i nazwy łamią się w komórce. Brak nowych animacji/bitmap, bez zmian tokenów, Górskiej nocy, pozostałych palet, solar i ilustracji.

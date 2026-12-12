# Wymagania i ich status

Aktualizacja: 2026-12-12. Statusy opisują osobno zatwierdzenie i wykonanie.

## ZATWIERDZONE

- Nazwy robocze: Dobre Wariaty oraz TJM — To Ja Mati; centralna konfiguracja marki.
- Polski interfejs, mobile-first, dostępność, niezależne skórki adventure/gaming i preferencje solar/light/dark/system.
- Kierunek naturalny, przygodowy i gamingowy; zatwierdzone grafiki logo, kapucynki, PS, nagród i otoczenia dostarczone do etapu 01A.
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

Ręczna akceptacja dopracowania 01D.1.1, zakres kolejnych podstron 01D.2–01D.4, animacje 01E, rzeczywista data startu TJM, punktacja, reset i odnowienie serii odbioru PS, strefa czasowa dni odbioru PS, limity, korekty zamkniętych rankingów, ceny i zasady nagród, model antynadużyciowy, metoda kont/autoryzacji, dostępność i uprawnienia oficjalnych API, hosting frontendu oraz konfiguracja produkcyjna. Nie zakładamy dostępności API platform charytatywnych.

Propozycje PS: 1–99 dni → 1 PS/dzień; 100–999 → 2; od 1000 → 3. Nie zatwierdzono zasad granicznych ani algorytmu; patrz POINTS_ECONOMY.md.

## WDROŻONE — etap 00 (zaakceptowany przez właściciela)

Monorepo, dokumentacja, Git i jeden lockfile, Vue Router/Pinia, strona demonstracyjna i 404, health z ładowaniem/błędem/retry, Hono z błędami i logowaniem, lokalne DB/D1 i STORAGE/R2, proxy, narzędzia i testy. Historyczne wyniki: 18 testów Vitest i 14 E2E, opisane w [raporcie etapu 00](ETAP_00_REPORT.md). Właściciel zatwierdził etap, wykonał commit i skonfigurował GitHub przed etapem 01A.

## WDROŻONE i ZAAKCEPTOWANE — etap 01A

- Dwie niezależnie wybierane skórki i cztery kombinacje jasnego/ciemnego wyglądu, wspólne komponenty i semantyczne tokeny.
- Nowy domyślny solar dla Warszawy; lokalna astronomia, CET/CEST, timer, obsługa uśpienia, fallback do systemu; symulacja bez wpływu na preferencje i biznes.
- Wersjonowany storage, migracja dawnych preferencji, wczesny bootstrap.
- Audyt 37 zatwierdzonych oryginałów, optymalizacja WebP, typowany katalog, zachowana przezroczystość i geometria par.
- Komponenty bazowe i prezentacyjne, dwustronna moneta CSS, lokalne warstwy otoczenia i demonstracyjne wychylenie maskotki.
- Galeria `/design-system` z jedenastoma sekcjami, link na zachowanej stronie startowej. Siedem kart zawiera wyłącznie oznaczone dane przykładowe.
- Rozszerzone testy i dokumentacja; faktyczne wyniki oraz zrzuty w [raporcie etapu 01A](ETAP_01A_REPORT.md).

## Poza etapem 01A

Docelowy dashboard/layout/nawigacja etapu 01B, konta, logowanie, administratorzy, operacje PS i serii, rankingi, targowisko, zbiórki, misje, zdobywanie odznak, TikTok, powiadomienia, PWA, płatności i infrastruktura produkcyjna. Nie powstały tabele biznesowe. Ilustracje nagród i stanu serii nie oznaczają wdrożenia ich mechaniki. Brak finalnej animacji kompas/latarnia, nowych klatek, sezonów, ukrytych kodów, silnika animacji lub modeli 3D.

Godziny Warszawy służą wyłącznie wyglądowi; strefa czasowa przyszłych dni aktywności pozostaje osobną decyzją biznesową. Gotowość do weryfikacji nie jest automatycznym zatwierdzeniem projektu wizualnego lub wdrożenia produkcyjnego.

## WDROŻONE i ZAAKCEPTOWANE — dopracowanie 01A.1

W ramach zatwierdzonego zlecenia 01A.1 dopracowano materiały, geometrię, głębię i światło dwóch skórek, warianty przycisków/kart, paski postępu i kontrolki. Dodano przykładową aktywną serię, duże grafiki nagród oraz porównanie czterech wariantów wspólnych komponentów. Moneta ma rant CSS z rowkowaniem, bez zmian ilustracji. Podglądy i komunikaty przycisków są lokalne i nie wykonują operacji biznesowych. Testy i zrzuty: [raport 01A.1](ETAP_01A_1_REPORT.md). Gotowość techniczna nie oznacza zatwierdzenia wizualnego.

## WDROŻONE i ZAAKCEPTOWANE — zakres 01B

Właściciel potwierdził akceptację i połączenie etapów 00/01A/01A.1 przed zleceniem 01B. Historyczne raporty pozostają niezmienione.

Wspólny layout, menu A2+A3 240/72 px, mobilne M3, centralny katalog tras/ikon, szkielety wszystkich wskazanych podstron, ustawienia wyglądu, panele nagłówka, gość i izolowany dev-only podgląd użytkownika. Globalne otoczenie wykorzystuje zachowane zasoby i solar. Galeria ma dodatkową sekcję nawigacji; techniczny health zachowany pod `/design-system/fundament`. Ówczesna strona `/` była demonstracją układu; etap 01C zastępuje ją opisaną poniżej stroną modułową.

Mapa świata jest odłożona jako potencjalne rozszerzenie z tymi samymi trasami. Nie dodano mapy, jej przełącznika, kompasu nawigacyjnego ani analityki. Wszystkie dane użytkownika i aktywności są fikcyjne, bez ekonomii, kont i operacji biznesowych. Etap 01B zaakceptowano przed zleceniem 01C. Animacje 01E pozostają odłożone. Szczegóły i rzeczywiste wyniki: [raport 01B](ETAP_01B_REPORT.md).

## WDROŻONE i ZAAKCEPTOWANE — 01C

Dokładnie 11 obszarów: hero, odbiór PS, seria, wyzwanie TJM, ranking, pomaganie, film, aktywności, aktualności, targowisko i pomysły. Oddzielne komponenty nagrody/serii tworzą jeden moduł wizualny. Desktop: 2/3 moduł + 1/3 wyzwanie, pary ranking/pomaganie i film/aktywności, trójka aktualności/targ/pomysły. Mobile: hero → PS → seria → ranking → wyzwanie → pomaganie → film → aktywności → aktualności → targ → pomysły.

Jawne typy i niezależne stany gotowości, ładowania, błędu, pustych i częściowych danych. DEV: jednorazowa demonstracja 1420/126 → 1422/127, własna pozycja bez duplikacji TOP 3, rozróżnienie planu i wykonania treningu twórcy, prawidłowe procenty pomagania, bezpieczne linki wideo bez playerów. Gość nie ma danych osobistych. Build produkcyjny nie aktywuje demo; osiem sekcji publicznych pozostaje pustych do podłączenia API.

Dwa nowe zatwierdzone krajobrazy gamingowe, zachowane wcześniejsze 37 oryginałów. Bez nowych bibliotek, API, tabel, autoryzacji lub produkcyjnych operacji punktowych. Wyniki i ograniczenia: [raport 01C](ETAP_01C_REPORT.md).

## ODŁOŻONE — uzgodnienia przyszłych etapów

01D: właściwe podstrony, bez rozpoczęcia w 01C. 01E: animacje kapucynki, kompasu/latarenki i odbioru PS. 01F lub rozwój po premierze: własne ikony, estetyka menu, graficzne awatary, pełnoekranowy krajobraz, przezroczysty sidebar/nagłówek, indywidualne ilustracje kart, twórca na drążku, podium rankingu, dłonie z sercem, dopracowanie narożników i roślinności. Mapa świata nadal odłożona. To kandydaci do osobnego zatwierdzenia, nie zobowiązanie do automatycznego wdrożenia.

## ZATWIERDZONE i WDROŻONE — 01D.1, do ręcznej akceptacji

Ranking ogólny/miesięczny według zdobytych PS, competition ranking, brak klasyfikacji zera, wszystkie remisy na podium, wyszukiwanie bez przeliczania miejsc, 25 wpisów/stronę, własna pozycja i „Znajdź mnie”. Archiwum zamkniętych miesięcy i spójne trwałe trofea bez dodatkowych PS.

Publiczne profile po ID, bez danych prywatnych; pięć niezależnych preferencji domyślnie ukrytych. Warsztat prywatności wyłącznie w DEV, z publiczną projekcją zamiast całego konta.

Wyzwanie TJM: +1 co 14 dni kalendarzowych Warszawy, od 1/1, bez oficjalnych przerw, zamrożeń i nadrabiania. Statystyki rzeczywistych zapisów, siedem statusów, pokrycie danych i definicja skuteczności, niezależna seria treningowa, wykresy SVG i tabele, kalendarz, paginowana historia, kamienie milowe i symulator O(1). Znaczniki publikacji, zaufane ID kanałów, idempotencja, konflikty i ochrona korekt ręcznych. Oddzielny warsztat administratora DEV i audyt pamięciowy. Wspólne wyniki z home, trzy miary PS, niezmienność archiwum.

Pełne zatwierdzone reguły i techniczne definicje: [COMMUNITY_CHALLENGE](COMMUNITY_CHALLENGE.md). Zastępują wcześniejszy brak ustaleń o harmonogramie/rankingu; ewentualne wcześniejsze koncepcje przerw, zamrażania progresji i nadrabiania TJM są nieaktualne. Nie dotyczą zasad ochrony serii PS. Rzeczywista data startu pozostaje niezatwierdzona.

Produkcja uczciwie pokazuje brak danych. Nie istnieje produkcyjna administracja, przyznawanie PS/trofeów, API platform, migracje ani nowe endpointy. Pozostałe etapy nie są rozpoczęte. Szczegóły dalszej pracy: [BACKEND_INTEGRATION_01D1](BACKEND_INTEGRATION_01D1.md).

## ZATWIERDZONE i WDROŻONE — 01D.1.1, do ręcznej akceptacji

Nadrzędna zmiana właściciela: jedno Wyzwanie TJM kończy się w najwcześniejszym zakończonym dniu z potwierdzonym niepełnym celem dowolnego ćwiczenia. Bieżący dzień pozostaje w trakcie, niewystarczające dane wymagają potwierdzenia. Po końcu cel/czas/sumy nie rosną; historia i źródła zostają. Świadoma audytowana korekta pomyłki pozwala ponownie obliczyć tę samą historię. Bez przerw, restartu, wznowienia i kolejnych edycji. Szczegóły zastępujące 01D.1: COMMUNITY_CHALLENGE, DW-026/027.

Paleta C „Górska noc” wyłącznie dla adventure dark. Ranking ma trzy stałe puchary 2/1/3 z remisami i pustymi miejscami oraz przewijaną tabelę z nagłówkiem i zachowaną paginacją 25. Zasady rankingów/profili/PS pozostają.

Kompaktowe TJM: hero, dwa ćwiczenia, trzy sumy, kalendarz i ścieżka, zwinięty symulator i zasady. Publiczne cztery wykresy, 25-wierszowa historia i nadmiar kafelków z 01D.1 zostały świadomie usunięte; dane i odczyt przez kalendarz zachowane. Home/warsztat/synchronizacja używają tego samego cyklu życia. Koniec i korekty dotyczą wyłącznie demonstracji, bez backendu lub produkcyjnego zamykania dni.

DO USTALENIA: akceptacja widoków, rzeczywisty start, produkcyjny proces korekt/dowodów/retencji/konkurencji zapisów. Brak zmian w trzech pozostałych paletach, ilustracjach, solar, ekonomii PS i następnych etapach.

## ZATWIERDZONE i WDROŻONE — 01D.1.2, do ręcznej akceptacji

Publiczny kalendarz ma cztery oznaczenia bez usuwania stanów domeny i szczegółów. Centralny katalog 28 progów (10 czasu, po 9 ćwiczeń), trzy paski potwierdzonego/znanego postępu, zwinięta pełna ścieżka, stany niepewności, niezależne daty osiągnięcia i aktualizacja po audytowanych korektach. Ostatni próg nie ogranicza rzeczywistych wyników.

Reguły końca, granica Warszawy, synchronizacja/idempotencja, ranking, PS, publiczne profile i backend nie zmieniają się. Wysokie wartości należą wyłącznie do odizolowanych fixture DEV. Cztery palety i solar pozostają. Wyniki, materiały i ograniczenia: [ETAP_01D1_2_REPORT](ETAP_01D1_2_REPORT.md).

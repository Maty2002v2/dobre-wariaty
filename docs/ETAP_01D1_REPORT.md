# Raport etapu 01D.1 — Ranking społeczności i Wyzwanie TJM

Data: 2026-12-11. Gałąź: `feature/stage-01d`. Status: **zaimplementowano, gotowe do ręcznej akceptacji**. Zakres pozostaje demonstracją lokalną; nie jest wdrożeniem produkcyjnym. Nie rozpoczęto 01D.2–01D.4, 01E ani 01F.

## 1. Stan początkowy

Repozytorium było czyste na oczekiwanej gałęzi, HEAD `6bb174d` („Complete stage 01C community homepage”). Przeczytano zlecenie, AGENTS, wymagania, architekturę, roadmapę, decyzje, design system, dokumentację uruchomienia i raport 01C; zachowano historyczne raporty 00–01C. Istniejące Vue/Pinia/router/layout, galeria, solar, grafiki i backend pozostały podstawą implementacji.

Bazowe `npm run check` przeszło typecheck, lint i formatowanie, ale sandbox zablokował nasłuch emulatora D1/R2 (`EPERM`). Powtórzone testy poza sandboxem zaliczyły wszystkie **120** testów bazowych. Build i pełny check zweryfikowano następnie po zmianach. Nie deklarujemy kompletnego bazowego check przed zmianami, którego blokada nie pozwoliła dokończyć.

Środowisko: Ubuntu, Node **22.23.4**, npm **10.9.9**, Chromium Playwright **159.0.8154.6**. Użyto istniejących zależności: Vue 3.5.47, Router 5.6.1, Pinia 4.1.0, TypeScript 5.9.3, Vite 8.4.1, Vitest 5.1.2, Playwright 1.65.2. Pełny katalog wersji pozostaje w TOOLCHAIN.md. Nie zmieniono globalnych narzędzi, manifestów ani lockfile.

## 2. Zakres wykonanych prac

Właściwe podstrony rankingu i wyzwania zastąpiły szkielety. Dodano publiczne profile, pięć preferencji prywatności, odrębny warsztat administratora DEV, parser i lokalny symulator publikacji, audyt, spójność home, testy, dokumentację i screenshoty. Nie dodano nowych głównych pozycji menu ani generalnego redesignu.

## 3. Architektura komponentów

- `RankingView`: filtry, podium grupujące remisy, własne podsumowanie, lista i paginacja.
- `PublicProfileView` / `PublicProfileContent`: trasa po ID i prezentacja wyłącznie publicznej projekcji.
- `PrivacySettings`: pięć przełączników i podgląd w istniejących Ustawieniach.
- `ChallengeView`: dzisiejszy trening, statystyki, wykresy, kalendarz, historia, kamienie i zasady.
- `ChallengeCalendar`, `TrainingDayDetails`, `LineChart`, `ChallengeSimulator`: reużywalne, oddzielone obszary podstrony.
- `ChallengeAdminView`: formularz, scenariusze importu, konflikty i audyt; importowany tylko w trasie DEV.
- `DataState`, `ListPagination`, `CommunityPreviewControls`: wspólne stany, strony i narzędzia oceny.

Istniejące BaseCard, BaseButton, AssetImage, BaseProgressBar i PortalLayout są używane ponownie. Nagłówek korzysta z metadanych dodatkowych tras zamiast etykiety „Nieznana ścieżka”.

## 4. Modele danych

`community/calendar.ts`: poprawne daty cywilne i Europe/Warsaw. `ranking.ts`: uczestnicy, wyniki, snapshoty, trofea i publiczna allowlista. `challenge.ts`: cele, wyniki, statusy, serie, statystyki i prognozy. `sync.ts`: publikacje, parser, import, rozstrzygnięcia i audyt. `fixtures.ts`: 76 uczestników, trzy zamknięte miesiące, dzień 127 i scenariusze publikacji.

Store `community` współpracuje z istniejącym `demo-preview` w tej samej sesji Pinia. Podstrony i `publicHome` wyprowadzają wyniki z jednego stanu domenowego. Oddzielny stan salda zachowuje zgodność 01C. To modele demonstracji, nie ostateczny kontrakt API; nie przeniesiono przedwcześnie struktur do shared.

## 5. Zasady rankingu

Ogólny ranking domyślny, miesięczny według Europe/Warsaw. Liczą się `earnedTotal` / `earnedMonthly`, nigdy saldo `points`. Zero oznacza niesklasyfikowanie. Wyszukiwanie nie zmienia miejsc, podium pozostaje globalne. Lista ma 25 osób na stronę, liczniki, reset strony po zmianie filtrów, obsługę końca i braku wyników. Własne podsumowanie nie zależy od strony; „Znajdź mnie” czyści filtr, przechodzi do wiersza, przewija i ustawia fokus. Gość nie ma własnej pozycji.

## 6. Remisy

Competition ranking, np. 1, 2, 2, 4. Stabilne ID porządkuje prezentację bez rozstrzygania miejsc. Podium zawiera wszystkich o miejscu 1–3, także osiem osób na pierwszym miejscu w osobnym scenariuszu. Nie tworzy brakującego trzeciego miejsca ani nie ucina arbitralnie zwycięzców. Lista nie dubluje osób; dopuszczalne powtórzenie z podium jest zamierzone.

## 7. Archiwum i trofea

Zamknięte wrzesień–listopad 2026 oraz bieżący grudzień. Archiwum ma te same filtry, wyszukiwanie, strony i własną historyczną pozycję; odróżnia brak danych i brak udziału. Późniejsze odbiory nie modyfikują snapshotów.

Trofea są spójną projekcją miejsc 1–3 zamkniętych miesięcy, z uwzględnieniem remisów: ID, rodzaj, miesiąc, miejsce i wynik. Są trwałe, niewymienialne, powtarzalne, bez dodatkowych PS. Bieżący miesiąc ani ranking ogólny ich nie przyznają. Nie implementowano produkcyjnego zamykania miesiąca lub zapisu nagród.

## 8. Publiczne profile

`/spolecznosc/:id`, z wejściem bezpośrednim, brakującym użytkownikiem i powrotem do rankingu zachowującym typ/miesiąc/stronę/wyszukiwanie. `/profil` pozostaje istniejącym widokiem osobistym. Zawsze publiczne są nazwa, inicjały awatara, suma zdobytych PS i oba bieżące wyniki rankingowe.

Komponent nie otrzymuje salda, e-maila, zakupów, transakcji, ekwipunku ani wpłat. Wyświetlane w globalnym nagłówku saldo własnego podglądu nie jest daną odwiedzanego profilu.

## 9. Prywatność

Data dołączenia, aktualna i najdłuższa seria odbioru PS, trofea, osiągnięcia: pięć niezależnych domyślnie wyłączonych preferencji. Ania jest fixture jawnego wcześniejszego włączenia pól. Przełączniki aktualizują tę samą projekcję i podgląd. Ukryte sekcje nie są renderowane w DOM/ARIA, a ich wartości nie trafiają do komponentu. Ukrycie trofeów nie kasuje archiwum.

To demonstracja prezentacji, nie zabezpieczenie danych. Przyszły backend musi filtrować odpowiedź przed wysłaniem do klienta.

## 10. Mechanika progresji

`1 + floor((dayNumber - 1) / 14)` dla obu ćwiczeń. Dni 85/127/365/730 → cele 7/10/27/53. Nie dzielimy czasu między lokalnymi północami przez 24 h. Testy obejmują granice dnia/miesiąca Warszawy, DST i lata przestępne. Nie zmieniono solar.

Demo: 10 grudnia 2026, start 6 sierpnia 2026, dzień 127. To konfigurowalna fixture, nie rzeczywista data startu uzgodniona z właścicielem. Brak przerw, zamrożeń, resetu i nadrabiania. Tekst zasad oddziela cel kalendarzowy od obowiązku zdrowotnego.

## 11. Statystyki i serie

Sumy wykonania wynikają z zapisów, nigdy z planu. Brakujące pojedyncze lub oba ćwiczenia pozostają nieznane. Dodatkowo: dni, cel, liczniki zaliczonych/częściowych/zerowych/brakujących, bieżąca/najdłuższa seria i skuteczność.

Skuteczność obejmuje potwierdzone zakończone wyniki i już zaliczone dziś; pokrycie osobno pokazuje zakończone dni z obiema znanymi liczbami. Brak danych przerywa serię, niezakończone dziś nie przerywa dotychczasowej. Jest to seria treningowa twórcy, niezależna od odbioru PS. Definicje dokumentuje COMMUNITY_CHALLENGE.md jako robocze definicje prezentacyjne, nie sztywny kontrakt przyszłego API.

## 12. Wykresy i kalendarz

Cztery SVG z dostępnymi tabelami: cele, pompki, podciągnięcia, kumulacja. Luki w rzeczywistych danych nie są zerami. Widok ostatnich 60 dni ogranicza DOM; kumulacja obejmuje wcześniejsze znane wyniki i opisuje niepełność historii.

Kalendarz od poniedziałku, polskie etykiety, miesiąc/rok, prev/next/dziś, siedem statusów z symbolami, wyróżnione dziś, klawiatura i dotyk. Kliknięcie/wybór pokazuje cel, wykonanie, notatkę, aktualizację i powiązane materiały. Strzałki/Home/End są uzupełnieniem Tab/Enter.

Historia domyślnie malejąca, 25 wpisów/stronę; sprawdzono 5001 dni bez renderowania całej listy. Kamienie czasu i wykonania są osobne, mają obliczone daty osiągnięcia i katalog progów; nie przyznają PS ani odznak.

## 13. Symulator

Horyzont 1–1 000 000 dni. Skróty 1, 2, 3, 5, 10 lat oznaczają 365 dni/rok; rzeczywista data uwzględnia kalendarz. Suma O(1), wykres do 120 próbek. Po 365 dniach: 4941 pompek, 4941 podciągnięć, 9882 łącznie, cel dnia 27. Symulator nie zmienia historii i pozostaje dostępny w produkcyjnym buildzie bez danych.

## 14. Oznaczenia publikacji

Obsługiwane pełne znaczniki `#TJM_D85`, warianty `_P7_U4`, `_P0_U0`, `_P10_U10`, powtórzenia identycznych znaczników i dowolne miejsce w opisie. `#DobreWariaty` nie zapisuje treningu. Parser odrzuca błędne/niepełne/przyklejone fragmenty, sprzeczności, ujemne/ułamkowe/niebezpieczne liczby i przyszłe dni. Stosuje zapis wielkimi literami zgodny z podanym standardem.

## 15. Duplikaty i konflikty

Tożsamość platforma + ID; zaufanie wyłącznie po ID demonstracyjnego kanału. Zgodne dwa filmy nie sumują wyniku. Ponowny identyczny import nie zwiększa wyniku ani audytu. Konflikt zachowuje poprzedni zapis i przedstawia propozycję do przyjęcia lub odrzucenia. Korekta ręczna jest chroniona. Niedostępny film i awaria nie usuwają treningu. Późny film może uzupełnić historię.

Edycja opisu zmieniająca rozpoznany dzień/wynik wymaga ręcznej weryfikacji. Przepisanie relacji do innego dnia nie usuwa wcześniejszego treningu. Materiały fixture nie mają zmyślonych działających URL-i. Istniejąca walidacja dozwolonych platform pozostaje zachowana, bez autoplay, playerów lub kontaktu z API.

## 16. Panel administracyjny

`/dev/wyzwanie` istnieje tylko w DEV; wymaga osobnego świadomego włączenia demonstracji administratora. Wariat01 nie ma tych uprawnień automatycznie. Panel oferuje datę, cele, ręczne wyniki, częściowe/zerowe wykonanie, pełny cel bez obniżenia wyższych wyników, notatkę publiczną, powód korekty, źródło, filmy, stan połączeń, importy i konflikty. Odrzuca zapis przed startem i w przyszłości.

## 17. Audyt

Stabilne ID zdarzenia, dzień, rodzaj, kopie starego/nowego wyniku, źródło, czas demonstracyjny, autor i przyczyna. Obejmuje utworzenie, import automatyczny, korektę, relację i rozstrzygnięcie. Poprzednie kopie nie zmieniają się wraz z kolejną korektą. UI pokazuje ostatnie 100 wpisów, pełny stan pozostaje w pamięci. Informacje administracyjne nie są prezentowane publicznie. Reset/odświeżenie usuwa demonstracyjny audyt.

## 18. Powiązanie ze stroną główną

Home odczytuje ogólny ranking i dzisiejszy trening z tego samego stanu co podstrony. Trzy wiersze kompaktowej czołówki informują o kolejnych remisujących; własny wiersz nie dubluje osoby w czołówce. Odbiór z 01C pozostaje jednorazowy i zachowuje kwotę/serię: saldo 1420→1422, suma 1650→1652, miesiąc 20→22. Archiwum nie zmienia się. Cel dnia 127 to 10/10; korekta 15/12 jest widoczna także na home. Zmiana skórki i SPA zachowują dane.

Najnowszy film zachowuje wcześniejszy bezpieczny podgląd 01C. Opcjonalne wspólne wybieranie najnowszej publikacji nie zostało dodane; materiały importowane są dostępne przy odpowiednich dniach wyzwania.

## 19. Izolacja produkcyjna

Rzeczywisty build został uruchomiony przez Vite preview na 4173, bez publikacji. Sprawdzono osiem tras, próby `podglad=uzytkownik&scenariusz=claimed`, brak kont/danych demonstracyjnych na publicznych stronach, brak kontrolek i mutacji, brak warsztatu (404), brak trofeów i symulowanych połączeń, zachowane preferencje wyglądu i działający symulator. Nie ma produkcyjnego chunku ChallengeAdminView. Żądania mutujące i autoryzacyjne nie wystąpiły.

## 20. Zmodyfikowane pliki

| Obszar                | Pliki / odpowiedzialność                                                                                                                        |
| --------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Reguły i dokumentacja | AGENTS.md, README.md, REQUIREMENTS, ROADMAP, ARCHITECTURE, DESIGN_SYSTEM, POINTS_ECONOMY, DECISIONS, CHANGELOG                                  |
| Nowe dokumenty        | COMMUNITY_CHALLENGE.md, BACKEND_INTEGRATION_01D1.md, ten raport                                                                                 |
| Czyste modele         | community/calendar.ts, ranking.ts, challenge.ts, sync.ts, fixtures.ts                                                                           |
| Stan                  | nowy stores/community.ts; rozszerzony stores/demo-preview.ts                                                                                    |
| Nowe widoki           | RankingView.vue, PublicProfileView.vue, ChallengeView.vue, ChallengeAdminView.vue                                                               |
| Komponenty            | dziewięć plików components/community; integracja PrivacySettings w SettingsView                                                                 |
| Integracja            | router/index.ts, main.ts, HomeView.vue, PortalHeader.vue, DemoPreviewControls.vue, CommunityRankingCard.vue, home/presentation.ts, demo/home.ts |
| Style                 | nowy styles/community.scss, bez zmian tokenów                                                                                                   |
| Testy                 | community/community.test.ts, tests/e2e/community.spec.ts; aktualizacja home.test.ts, home.spec.ts, portal.spec.ts i konfiguracji Playwright     |
| Narzędzia             | verify-portal-build.mjs; nowy compose-community-screenshots.mjs                                                                                 |
| Grafiki dokumentacji  | 47 screenshotów, 8 plansz i README w osobnym katalogu                                                                                           |

Backend, bindingi, shared, pakiety, lockfile, theme/solar i zatwierdzone grafiki bez zmian. Porównanie SHA-256 **293 chronionych plików** wykazało zero zmian, w tym 151 zasobów graficznych i 119 wcześniejszych screenshotów. Nie nadpisano żadnego historycznego raportu.

## 21. Wyniki testów

| Polecenie / kontrola                   | Wynik   | Liczba       | Uwagi                                                       |
| -------------------------------------- | ------- | ------------ | ----------------------------------------------------------- |
| Bazowy `npm run test` poza sandboxem   | PASS    | 120          | Pierwotny emulator w sandboxie: EPERM; nie pominięto testów |
| `npm run typecheck`                    | PASS    | —            | Frontend, backend, shared, konfiguracja/testy               |
| `npm run lint`                         | PASS    | —            | Bez wyłączania reguł                                        |
| `npm run format:check`                 | PASS    | —            | Prettier                                                    |
| `npm run test`                         | PASS    | 184          | 177 frontend + 5 API + 2 lokalne bindingi                   |
| `npm run build`                        | PASS    | 2 pakiety    | Vite i lokalny esbuild Workera                              |
| `npm run check`                        | PASS    | 184          | Wszystkie wymagane kroki w łańcuchu                         |
| `npm run test:e2e`                     | PASS    | 70           | 57 zachowanych + 13 nowych scenariuszy                      |
| Nowe E2E po dopracowaniu opisów        | PASS    | 13           | Odświeżenie zrzutów finalnych widoków                       |
| `node scripts/verify-portal-build.mjs` | PASS    | 8 tras       | Rzeczywisty build, nie serwer DEV                           |
| `npm audit --json`                     | PASS    | 0 podatności | Bez modyfikowania zależności                                |
| `git diff --check`                     | PASS    | —            | Brak błędów whitespace                                      |
| Integralność chronionych plików        | PASS    | 293          | SHA-256 bez różnic                                          |
| Firefox, Safari, fizyczne telefony     | NOT RUN | —            | Nie były częścią dostępnego środowiska weryfikacji          |

64 nowe testy jednostkowe obejmują remisy, podium, zera, miesiące, wyszukiwanie/paginację, archiwum/trofea, allowlistę i DOM prywatności, DST/leap years, cele/statusy/statystyki/serie/progi/prognozy, parser, zaufane kanały, importy, konflikty, korekty, idempotencję, usunięcia, audyt i wspólne dane home. Zachowano wszystkie wcześniejsze scenariusze; zmieniono wyłącznie oczekiwane liczby/tytuły zastąpione zatwierdzonymi regułami.

W trakcie kontroli naprawiono formatowanie, brak jawnego importu Buffer w skrypcie plansz oraz overflow kontrolek DEV w galerii przy 320 px. Testy przeglądarkowe wykryły też różnicę domyślnego grupowania czterocyfrowych liczb; wymuszono spójne polskie grupowanie. Skorygowano selektory nowych testów, aby używały rzeczywistych etykiet nawigacji i symulowały klawiaturę przed sprawdzeniem focus-visible. Nie pomijano nieudanych testów ani nie łagodzono ich kryteriów.

## 22. Build

Frontend: Vite 8.4.1, leniwie ładowane podstrony; backend: istniejący esbuild. Bez deploy, zmian D1/R2 i produkcyjnych identyfikatorów. Osobno potwierdzono produkcyjne puste stany i brak aktywacji administratora przez URL. Ostrzeżenie NO_COLOR/FORCE_COLOR podczas Playwright jest ostrzeżeniem narzędziowym, nie ukrytym błędem aplikacji.

## 23. Audyt zależności

`npm audit --json --cache /tmp/dobre-wariaty-npm-cache`: **0 info, low, moderate, high i critical**; 472 zależności w raporcie. Nie wykonywano aktualizacji, audit fix ani instalacji nowych pakietów.

## 24. Screenshoty i plansze

Katalog [assets/screenshots/etap-01d1](assets/screenshots/etap-01d1/): **47 zrzutów + 8 plansz = 55 PNG**. Źródłem jest działający Chromium, po dekodowaniu ilustracji i fontów. Plansze tylko skalują i zestawiają górne części rzeczywistych zrzutów; pełne strony są zachowane osobno.

- [Ranking — cztery warianty](assets/screenshots/etap-01d1/comparison-ranking.png).
- [Ranking — scenariusze funkcjonalne](assets/screenshots/etap-01d1/comparison-ranking-states.png).
- [Publiczny profil i prywatność](assets/screenshots/etap-01d1/comparison-profile-privacy.png).
- [Wyzwanie — cztery warianty](assets/screenshots/etap-01d1/comparison-challenge.png).
- [Kalendarz, szczegóły, historia i symulator](assets/screenshots/etap-01d1/comparison-challenge-tools.png).
- [Panel i synchronizacja](assets/screenshots/etap-01d1/comparison-admin-sync.png).
- [Widoki mobilne](assets/screenshots/etap-01d1/comparison-mobile.png).
- [Powiązanie z home](assets/screenshots/etap-01d1/comparison-home.png).

Ranking, profil i wyzwanie mają po osiem pełnych zrzutów desktop/mobile × cztery wyglądy (24). Warsztat ma cztery mobilne warianty. Pozostałe 19 zrzutów pokazuje wyszukiwanie/brak wyników, miesięczny/archiwalny ranking/remisy/własną pozycję, widoczną/ukrytą prywatność, ustawienia, kalendarz/dzień/historię/symulator, wyzwanie przed startem, panel/korektę/konflikt/rozstrzygnięcie i zaktualizowany home.

## 25. Ograniczenia i przeglądarki

Dane, konta, role, saldo, trofea, treningi, połączenia i audyt są demonstracyjne. Reset lub odświeżenie usuwa mutacje. Stan na 10 grudnia 2026 jest stały i nie podąża za zegarem urządzenia. Rzeczywisty start wymaga decyzji właściciela. Brak prawdziwych materiałów oznacza brak linków do rzekomo istniejących filmów.

Sprawdzono Chromium: desktop i emulację mobilną/dotyku, nie fizyczne urządzenia. Szerokości **320, 360, 390, 430, 768, 1024, 1280, 1440, 1920 px** dla rankingu/profilu/wyzwania/warsztatu, dodatkowo długie nazwy, duże wartości, liczne remisy, historia 5001 dni, tekst 200%, fokus i reduced motion. Regresja sprawdza istniejące pary kontrastu WCAG AA i solar. Nie deklarujemy pełnego audytu czytnikiem ekranu ani zgodności Firefox/Safari bez testów.

Wielu remisujących jest wyświetlanych w rozszerzającej się grupie; nie dodano wirtualizacji podium. Wykresy są lekkie i statyczne, nie profesjonalnym narzędziem analitycznym. Symulator ma jawny limit i próbkowanie wykresu. Nie stwierdzono blokującego problemu w zweryfikowanych widokach.

## 26. Samodzielne decyzje techniczne

DW-023/DW-024: rozdzielenie czystych modeli i widoków, oddzielny store domeny współdzielący sesję, data demo, civil ordinals, paginacja 25/wykresy 60/prognoza 120, limit miliona dni, publiczna allowlista, deterministyczny audyt i próg 100 wpisów UI, bezpieczna obsługa edytowanych publikacji. Indywidualnie nieznane ćwiczenie oznacza brak pełnego potwierdzenia zakończonego dnia; znane powtórzenia nadal wchodzą do sumy wykonania. Nie zmieniono samodzielnie zatwierdzonych zasad biznesowych.

## 27. Odstępstwa od specyfikacji

Brak istotnych odstępstw funkcjonalnych. Zastosowano dozwolone lekkie SVG i istniejące kontrolki zamiast nowej biblioteki. Opcjonalne współdzielenie sekcji najnowszego filmu nie było konieczne do spójności treningów; sekcja 01C zachowuje bezpieczne zachowanie. Miniatury nowych publikacji nie zostały dodane bez rzeczywistych materiałów. Pełne produkcyjne integracje i zabezpieczenia są celowo poza zakresem.

## 28. Pozostawione na później

Backend i autoryzacja, filtrowanie odpowiedzi publicznej, atomowe PS, trwałe snapshoty i trofea, korekty zamkniętych miesięcy, antynadużycia, realna data startu, oficjalne API/uprawnienia/limity platform, transport/paginacja/retry, trwały audyt i retencja, infrastruktura produkcyjna. Szczegóły: [BACKEND_INTEGRATION_01D1](BACKEND_INTEGRATION_01D1.md). Bez kont, zakupów, dodatkowych walut, indywidualnych treningów, mapy lub animacji kolejnego etapu.

## 29. Instrukcja ręcznej weryfikacji

```bash
cd /home/user/Projekty/dobre-wariaty
export PATH="$HOME/.nvm/versions/node/v22.23.4/bin:$PATH"
# Zależności są już zainstalowane; na świeżym checkout: npm ci
npm run dev
```

Frontend: http://127.0.0.1:5173. Backend health: http://127.0.0.1:8787/api/v1/health. Bez Cloudflare login/deploy. Jeśli pozostawiony serwer już działa, nie uruchamiaj drugiego na tych samych portach.

1. Otwórz `/ranking?podglad=uzytkownik`. Sprawdź miejsca 1/2/2/4, wyszukaj nazwę bez rozróżniania liter, przejdź strony i użyj „Znajdź mnie” po pustym wyszukiwaniu.
2. Wybierz Miesięczny i listopad 2026; sprawdź własne pierwsze miejsce ze współdzielonym złotem. Przejdź do profilu z listy i wróć — filtry/strona pozostają.
3. `/spolecznosc/demo-user` ma tylko pola zawsze publiczne, `/spolecznosc/demo-ania` pokazuje wszystkie opcjonalne. Nieznane ID daje komunikat.
4. W `/ustawienia?podglad=uzytkownik#prywatnosc` przełączaj pięć opcji osobno, otwieraj podgląd i publiczny profil. Ukrycie trofeów nie zmienia listopadowego archiwum.
5. W bloku 01D.1 Ustawień wybierz osiem remisów, zero PS, jedną/dwie osoby, puste dane, długie nazwy i stany błędu/ładowania. Nawiguj linkami portalu, bez odświeżenia resetującego dane.
6. `/wyzwanie`: sprawdź dzień 127 i cel 10/10, nieznane wykonanie, pokrycie i serie. Rozwiń tabele wykresów. W kalendarzu wybierz różne miesiące, luty 2024, dzień przed startem i przyszły; użyj strzałek/Home/End i powrotu do dziś.
7. Sprawdź strony historii, szczegóły/filmy i kamienie milowe. Symulator dnia 365 daje 4941 + 4941; 730 daje cel 53. Zmień datę i horyzont — statystyki rzeczywiste nie zmieniają się.
8. Ustawienia → wyzwanie przed startem, częściowe dane, 7/4, 10/10 i 5001 dni historii. Sprawdź odpowiednie komunikaty i ograniczoną listę.
9. `/dev/wyzwanie?podglad=uzytkownik`: kliknij osobne włączenie administratora. Zapisz 7/4, 0/0, pełny cel i korektę 15/12. Pełny cel nie obniża wyższego wyniku. Data przyszła/przed startem blokuje zapis.
10. Importuj „Pełny cel · dzień 85”, duplikat i TikTok. Wynik nie sumuje się. Wybierz konflikt 10/10, porównaj propozycję, świadomie zachowaj lub przyjmij. Sprawdź zmieniony opis, historyczny dzień, niezaufany kanał, nieprawidłowy znacznik, brak znacznika, awarię i usunięcie filmu. Przejrzyj audyt.
11. Wróć linkiem na Start. Korekta treningu jest widoczna; odbierz PS raz, porównaj saldo 1422 i sumę 1652 oraz bieżący miesiąc. Przejdź przez Ustawienia, zmień skórkę/motyw i wróć — dane się zachowują.
12. Sprawdź cztery wyglądy i telefon; gość bez parametru nie ma własnego podsumowania. Produkcję sprawdzisz przez `npm run build` i `PLAYWRIGHT_BROWSERS_PATH=/tmp/dobre-wariaty-playwright node scripts/verify-portal-build.mjs` przy wolnym 4173.

## 30. Stan Git

Pozostawiono gałąź `feature/stage-01d` i istniejący HEAD. Nowe/zmienione pliki są niezatwierdzone, gotowe do przeglądu przez właściciela. Nie wykonano commit, push, merge, reset, deploy ani operacji na zasobach zdalnych. Jedyny odczyt sieciowy do kontroli zależności to npm audit. Historyczne pliki i zasoby zachowane.

## 31. Rekomendacja

Etap 01D.1 jest gotowy do ręcznej akceptacji funkcjonalnej i wizualnej. Zatwierdzenie demonstracji nie oznacza produkcyjnej gotowości kont, PS, administracji i integracji. Kolejnego etapu nie rozpoczęto.

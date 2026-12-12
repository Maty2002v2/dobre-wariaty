# Ranking społeczności i Wyzwanie TJM — zasady 01D.1.2

Status: ranking zatwierdzony w 01D.1; nowe zasady zakończenia TJM zatwierdzone przez właściciela w zleceniu 01D.1.1 (2026-12-12). Nowe zasady zastępują kontynuację po niezaliczonym dniu. Historyczna implementacja pozostaje opisana w ETAP_01D1_REPORT.md i decyzjach DW-022/023. Implementacja jest demonstracją frontendu, przeznaczoną do ręcznej akceptacji. Nie działa produkcyjny silnik punktowy, konta ani synchronizacja API. Ten dokument zastępuje wcześniejsze nierozstrzygnięte propozycje dotyczące rankingu i harmonogramu TJM, ale nie ustala ekonomii odbioru PS.

## Ranking

Jedna waluta PS, trzy różne miary: saldo dostępne do wydania, łącznie zdobyte PS i PS zdobyte w miesiącu. Saldo `PreviewUser.points` zachowano dla kompatybilności nagłówka i 01C; ranking korzysta wyłącznie z `Participant.earnedTotal` / `earnedMonthly`. Wydawanie nie zmniejsza wyników. Zakupy i wydawanie nie są implementowane.

Ogólny ranking jest domyślny. Miesięczny obejmuje miesiąc kalendarzowy Europe/Warsaw z CET/CEST. Nowy miesiąc nie resetuje salda, ogólnego wyniku ani serii. Nie ma tygodniowego ani rocznego rankingu. Zegar demonstracji jest stały: 10 grudnia 2026; nie zmienia mechanizmu solar.

Competition ranking: 150, 120, 120, 100 → 1, 2, 2, 4. Równe wyniki mają to samo miejsce; kolejność ID służy wyłącznie stabilnemu wyświetlaniu. Nie rozstrzygamy remisu saldem, datą, serią lub historią. Zero PS oznacza niesklasyfikowanie.

Podium zawsze ma trzy puchary w układzie 2/1/3, także na telefonie. Każdy grupuje wszystkich uczestników danego miejsca. Pokazuje maksymalnie dwie nazwy; dostępne okno otwiera pełną listę remisujących. Brak miejsca 3 przy remisie daje przygaszony, nieobsadzony puchar; nie tworzy sztucznego zwycięzcy. Pusta lista, jedna i dwie osoby są obsługiwane. W pełnej liście każdy występuje raz. Powtórzenie z podium jest zamierzone.

Wyszukiwanie ignoruje wielkość liter, filtruje pełną listę po obliczeniu miejsc i nie filtruje podium. Tabela ma własny przewijany kontener, przyklejone nagłówki i natywne linki. Nie blokuje przewijania strony na granicy kontenera. Paginacja poza kontenerem ma 25 osób, ogranicza stronę do istniejącego zakresu, pokazuje liczbę uczestników i wyników. Zmiana wyszukiwania/typu/miesiąca resetuje stronę. „Znajdź mnie” usuwa filtr, wybiera stronę własnego wiersza, wyróżnia go i ustawia fokus bez przewijania całej strony. Przewijany jest wewnętrzny kontener. Własne podsumowanie jest niezależne od listy. Gość go nie ma.

Parametry `typ`, `miesiac`, `szukaj`, `strona`, `wiersz` pozwalają odtworzyć listę po powrocie z publicznego profilu. Są danymi prezentacyjnymi, nie autoryzacją. Nieznany miesiąc pokazuje brak danych, a brak udziału nie jest zerowym wynikiem historycznym.

## Archiwum i trofea

Dostarczone miesiące: wrzesień, październik, listopad 2026 i bieżący grudzień. Archiwalne snapshoty nie zależą od późniejszych odbiorów PS. Nie symulujemy zamykania miesiąca ani nie wymyślamy historii produkcyjnej.

Za końcowe miejsca 1–3 przysługują trwałe, pamiątkowe złote/srebrne/brązowe trofea, także wszystkim remisującym. Każde ma stabilne ID, miesiąc, miejsce i wynik końcowy. Ten sam rodzaj można zdobyć wielokrotnie. Trofea nie wygasają, nie są wymienialne, nie dają dodatkowych PS. Zero PS i ranking ogólny nie dają cyklicznych trofeów. Bieżący miesiąc nie przyznaje trofeum. Projekcja wylicza przykłady z zamkniętych fixture, bez zapisu nagród.

## Publiczne profile i prywatność

Publiczna trasa `/spolecznosc/:id` używa stabilnego ID. Osobisty `/profil` pozostaje istniejącym szkieletem.

Zawsze publiczne: nazwa, awatar (obecnie inicjały), łącznie zdobyte PS, ogólne miejsce, bieżące miesięczne miejsce i wynik. Osobno sterowane: data dołączenia, aktualna seria odbioru PS, najdłuższa seria, trofea, osiągnięcia. Wszystkie pięć ustawień domyślnie jest wyłączonych. Ania jest jawnym przykładem osoby, która w fixture włączyła wszystkie pola.

Publiczny model nie zawiera salda, transakcji, ekwipunku, zakupów, e-maila, prywatnych danych ani indywidualnych wpłat. `publicProfile` buduje allowlistę pól, bez spreadowania obiektu konta. Ukryte sekcje nie istnieją w DOM/ARIA/tooltipach. Widoczny globalny nagłówek własnego podglądu nie jest częścią danych odwiedzanego uczestnika. Ukrycie trofeów nie zmienia wyników archiwum.

Ustawienia w `/ustawienia#prywatnosc` są dostępne dla użytkownika demonstracyjnego i zawierają podgląd tej samej projekcji. Są tylko w pamięci. To nie jest zabezpieczenie prywatności: backend będzie musiał filtrować odpowiedź przed wysłaniem jej do przeglądarki.

## Jedno Wyzwanie TJM — zasady nadrzędne 01D.1.1

Jedno niepowtarzalne przedsięwzięcie. Start od jednej pompki i jednego podciągnięcia. `dailyTarget = 1 + floor((dayNumber - 1) / 14)`. Oba cele rosną co 14 dni kalendarzowych Europe/Warsaw. Nie istnieją przerwy, zamrożenia, nadrabianie, restart ani kolejne edycje. Nadwyżka jednego ćwiczenia nie zastępuje drugiego i nie przechodzi na następny dzień. Każdy dzień musi mieć pełny cel obu ćwiczeń.

Konfigurowalny start demo: 6 sierpnia 2026; deterministyczne dziś: 10 grudnia 2026, dzień 127, cel 10/10. Rzeczywista data startu pozostaje do ustalenia. Następne zwiększenie w dniu 141, za 14 dni, cel 11/11. Numery dni liczymy przez daty cywilne; nie przez różnicę znaczników czasu podzieloną przez 24 h. Solar nie steruje biznesem.

Portal dokumentuje fakty, nie zachęca do treningu w chorobie, przy kontuzji ani kosztem zdrowia. Nie przypisuje medycznych/osobistych powodów zakończenia. To wyzwanie twórcy, niezależne od serii odbioru PS użytkowników.

## Cykl życia i brakujące dane

- **Przed rozpoczęciem**: data dzisiejsza poprzedza start.
- **W trakcie**: wszystkie zakończone dni są potwierdzone i spełniają obydwa cele. Bieżący dzień może nadal być częściowy lub nieznany.
- **Oczekuje na potwierdzenie wyników**: zakończony dzień nie ma danych wystarczających do oceny. To nie przerwa, zamrożenie planu ani zapewnienie kontynuacji.
- **Zakończone**: najwcześniejszy zakończony dzień z co najmniej jednym znanym ćwiczeniem poniżej celu. Drugie ćwiczenie może pozostać nieznane — nie zamieniamy go na zero.

Pełne 10/10 lub 15/12 przy celu 10/10 pozwala kontynuować; 10/9, 9/10, 5/5, 10/0 i 0/0 w zakończonym dniu kończą wyzwanie. Te same częściowe wyniki bieżącego dnia go nie kończą. Brak publikacji, awaria, opóźnienie i pojedyncza nieznana wartość nie są same w sobie dowodem niewykonania.

`challengeLifecycle` wyprowadza stan z zachowanych zapisów i zegara demo. Daje datę/numer końca, ostatni cel, czas trwania, powód wynikający wyłącznie z liczb, pierwszy nieprzerwany potwierdzony ciąg od startu, wcześniejsze luki oraz numery późniejszych zapisów wyłączonych ze statystyk. Wcześniejsza luka oznacza, że data końca może jeszcze zostać skorygowana. Nie deklarujemy kompletności takiej historii.

Po zakończeniu dni/cel/sumy zatrzymują się na dniu końca włącznie. Późniejsze daty są neutralne: „Po zakończeniu wyzwania”. Nie powstają kolejne rzeczywiste treningi. Rekordy, materiały i zdarzenia audytowe pozostają zachowane; późniejsze zapisy są dostępne po dacie w warsztacie i wyłączone z sum. Nie ma przycisku restartu lub wznowienia.

## Wyniki, kalendarz i kamienie milowe

Jeden dzień ma jeden całkowity wynik; korekta go zastępuje. Liczby są nieujemnymi liczbami całkowitymi. Ręczny zapis i pełny znacznik publikacji wymagają obu liczb; model potrafi odczytać częściowo znane dane. Znane powtórzenia wliczamy do sum, nieznanych nie fabrykujemy. Sumy w niekompletnej historii mają krótki opis ograniczenia.

Kalendarz to jedyny publiczny przegląd historii, z wyborem miesiąca/roku, dniem, celem, wykonaniem, stanem, notatką, źródłem i filmami. Tab/Enter, strzałki i Home/End pozostają dostępne. Szczegóły są bezpośrednio pod miesiącem. Publiczna legenda ma cztery kategorie: ✓ Zaliczony, ? Oczekuje na potwierdzenie, × Koniec wyzwania, bez symbolu Poza aktywnym okresem. Numer daty pozostaje widoczny. Bieżący dzień niepotwierdzony ma ? oraz niezależne podwójne obramowanie. Tylko rzeczywisty dzień końca ma ×; korekta końca przenosi symbol. Osiem stanów domenowych pozostaje. Szczegóły nadal rozróżniają przyszłość, okres przed startem i po końcu, pokazują znane wyniki, publiczną notatkę, materiały i liczbowy powód zakończenia. Nie ujawniają prywatnego audytu.

Publiczny układ: hero → dzisiejszy trening (dla trwającego) lub pamiątkowe podsumowanie końca → trzy sumy → kalendarz obok ścieżki na szerokim desktopie → zwinięty symulator → zwinięte zasady. Usunięto z tego widoku osobną historię 25 treningów, jej paginację, cztery wykresy rzeczywiste i dodatkowe kafelki skuteczności/pokrycia/serii. Dane i funkcje obliczeniowe pozostały. Nie zmieniono serii PS.

Katalog 01D.1.2 definiuje centralnie 28 progów ze stabilnymi ID `kategoria-próg`:

- Czas (10): 1, 30, 100, 365, 500, 1000, 2000, 3650, 5000, 10 000 dni.
- Pompki (9): 1000, 5000, 10 000, 25 000, 50 000, 100 000, 250 000, 500 000, 1 000 000.
- Podciągnięcia (9): te same liczby, liczone niezależnie od pompek.

Nazwy „Pierwszy rok” i „Dekada systematyczności” odnoszą się do 365 i 3650 dni, nie dokładnych rocznic kalendarzowych. Czas wymaga ciągłego potwierdzenia pełnych dni od startu (`confirmedRun`), włącznie z dzisiejszym tylko po wykonaniu pełnego celu. Sam numer dnia lub dzień porażki nie przyznaje progu czasu.

Powtórzenia to rzeczywiste znane zapisy do końca włącznie, z nadwyżkami, bez planowanych powtórzeń i bez sumowania obu ćwiczeń. Znany wynik i pewność osiągnięcia są odrębne. Próg powtórzeń przekroczony za wcześniejszym niepotwierdzonym dniem czeka na weryfikację, ponieważ uzupełnienie może przesunąć koniec lub datę osiągnięcia. Nie pokazujemy wtedy ostatecznej daty. Osiągnięcie przed późniejszą luką pozostaje potwierdzone. Próg przekroczony w dniu końca może być potwierdzony, gdy wcześniejsza historia jest kompletna.

Po zakończeniu stan „Nieosiągnięty” stosujemy tylko, gdy dostępne dane to rozstrzygają. Dla czasu próg od dnia końca wzwyż jest niemożliwy; wcześniejsze progi za luką oczekują. Dla ćwiczenia brak historycznej wartości może zwiększyć sumę, więc nieosiągnięty według znanych zapisów próg pozostaje oczekujący. Jeśli wszystkie wartości danego ćwiczenia są znane, a suma jest za mała, jego próg jest nieosiągnięty nawet przy nieznanym drugim ćwiczeniu. Bieżący nieukończony dzień nie jest automatycznie luką historyczną dla wszystkich przyszłych progów.

Kompaktowy widok pokazuje ostatni potwierdzony i pierwszy niepotwierdzony próg, wartość, pasek `wartość / próg × 100` oraz różnicę. Szerokość paska ograniczona do 0–100%, statystyki nie są ograniczone. Przy końcu katalogu wyświetlamy ukończenie kategorii bez generowania nowych progów. Po zakończeniu opisy są historyczne. Rozwinięcie „Zobacz pełną ścieżkę · 28 kamieni milowych” udostępnia małą siatkę trzech kategorii z czterema stanami i datami wyłącznie pewnych osiągnięć. Domyślnie zwinięte.

Domyślny przykład ma potwierdzone 84 dni do luki 85 (następny próg 100), znane sumy 631/623. Korekty ponownie wyznaczają statusy/daty, bez zapisywania drugiego licznika. Żaden próg nie przyznaje PS, przedmiotów, trofeów rankingowych lub odznak użytkownikom.

## Symulator

Domyślnie zwinięte „Jak daleko mogę zajść?”. Zachowuje dzień/datę, skróty lat (365 dni/rok), cele, sumy i wykres SVG z tabelą. Horyzont 1–1 000 000 dni, do 120 próbek. Suma jednego ćwiczenia: `q=floor(n/14)`, `r=n%14`, `14*q*(q+1)/2+r*(q+1)` — O(1). Dzień 365: cel 27, po 4941, razem 9882. Nie zmienia danych. Po zakończeniu jawnie pokazuje hipotetyczny przebieg pierwotnego planu. Produkcyjny build udostępnia matematykę bez fixture.

## Publikacje i konflikty

`#TJM_D85` to 7/7; `_P7_U4`, `_P0_U0`, `_P10_U10` to całkowite wyniki, nie przyrosty. Parser zachowuje pełne znaczniki, odrzucanie niepoprawnych/sprzecznych/przyszłych oznaczeń oraz zaufane ID kanałów. `#DobreWariaty` nie zapisuje treningu. Tożsamość publikacji to platforma + ID; identyczny import jest idempotentny. Zgodna druga platforma tworzy tylko powiązanie.

Ręczna korekta jest chroniona. Konflikt zachowuje obecny wynik; przyjęcie zastępuje go, odrzucenie go nie zmienia. Osobne statusy: „Powiązano bez zmiany wyniku”, „Przyjęto nowy wynik”, „Zachowano wcześniejszy wynik”, „Konflikt”. Zachowanie wcześniejszego braku wyniku nie tworzy 0/0. Usunięty film/awaria nie kasuje treningu. Edycja wcześniej przyjętego oznaczenia wymaga rozstrzygnięcia.

Import po zakończeniu dostaje status poza okresem: publikacja jest zachowana, ale nie zmienia wyniku ani statystyk. Import proponujący zmianę zakończenia trafia do ręcznej weryfikacji. Nie może automatycznie usunąć ani zmienić ustalonego końca.

## Korekty i audyt

Błąd zapisu to nie faktyczna porażka. Po świadomej, audytowanej korekcie błędnego wyniku stan jest ponownie wyprowadzany z tej samej historii i tego samego startu. Nie ma operacji „wznów”. Każdy zapis zmieniający numer/datę końca (również utworzenie lub usunięcie końca) wymaga osobnego okna potwierdzenia, pokazania przed/po i niepustej przyczyny. Anulowanie niczego nie zapisuje. To interpretacja demonstracji; produkcyjny proces wymaga zatwierdzenia.

Audyt zawiera ID, dzień, rodzaj, kopie starego/nowego wyniku, źródło, deterministyczny czas, autora, powód i dla zapisów ręcznych stan cyklu życia przed/po z flagą potwierdzenia zmiany końca. Zachowanie wyniku konfliktu tworzy zdarzenie bez przepisywania źródła treningu. UI pokazuje ostatnie 100 wpisów, pełna pamięciowa historia pozostaje zachowana.

## DEV i wspólne dane

`/dev/wyzwanie` wymaga osobnej aktywacji demonstracyjnego administratora i nie istnieje w buildzie produkcyjnym. Nie ma prawdziwej autoryzacji, API platform, migracji ani produkcyjnego zamykania dnia. Publiczne filmy używają wcześniejszego bezpiecznego walidatora adresów; fixture bez adresu nie udaje prawdziwego filmu.

Domyślna fixture 01D.1.1 ma pełne znane dni do 126 z luką dnia 85: 631 pompek, 623 podciągnięcia, stan oczekiwania. Cel dnia 127 to 10/10, wykonanie nieznane. Usunięto z domyślnej demonstracji dawne niepełne dni, które według nowej reguły kończyłyby ją już w dniu 19. Scenariusze active/pending/ended/ended-pending/not-started pokazują wszystkie stany; ended kończy się dnia 120 przy 9/8. Nie są nowymi edycjami, tylko odtwarzalnymi fixture DEV.

Home i wyzwanie czytają jeden store. Po zakończeniu home pokazuje datę/dzień końca i ostatni cel; nie udaje aktywnego treningu. Ranking nadal używa zdobytych PS. Saldo 1420→1422, suma 1650→1652, miesiąc 20→22 i serie użytkowników są nietknięte. SPA i zmiana wyglądu zachowują dane; odświeżenie/reset demonstracji je odtwarza. Brak nowego storage lub operacji backendowych.

## Dodatkowe scenariusze 01D.1.2

Wyłącznie DEV, odizolowane od standardu: ended-zero (0/0 dnia 120), milestone-first (1000 pompek), milestone-different (5000 pompek/1000 podciągnięć), milestone-high (5000 pełnych dni), milestone-final (10 020 pełnych dni, dziś 10 021). To dane testowe, nie wyniki TJM ani nowe edycje. Ostatni próg nie ogranicza czasu ani statystyk. Zmiana przykładu/reset nie jest operacją wznawiania wyzwania. Scenariusze korekt korzystają z istniejącego warsztatu i audytu.

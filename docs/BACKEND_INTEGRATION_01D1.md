# Przygotowanie backendu po 01D.1

Dokument integracyjny, nie implementacja ani gotowy kontrakt API. Nie utworzono endpointów, migracji D1, bindingów, Cron, OAuth ani zasobów Cloudflare. Modele `frontend/src/community` są lokalnymi modelami demonstracji. Dopiero uzgodniony kontrakt przeniesiemy do `shared`.

## Odpowiedzialność serwera

- Autoryzacja kont i osobnych uprawnień administratora; sam parametr URL i ukryty przycisk nie stanowią zabezpieczenia.
- Operacje PS atomowe, audytowalne i idempotentne. Saldo, suma zarobków i przyrost miesiąca muszą aktualizować się spójnie. Ranking nie może korzystać z salda. Potrzebny rejestr transakcji i strategia rozliczania Europe/Warsaw.
- Serwerowe filtrowanie publicznego profilu. Odpowiedź nie może zawierać salda, prywatnych pól ani wyłączonych statystyk; nie wystarczy ich ukrycie w Vue. Pięć niezależnych preferencji ma bezpieczny domyślny brak zgody.
- Zapytania rankingowe z competition ranking, stabilną prezentacją remisów, filtrowaniem po nadaniu miejsc i paginacją. Podium obejmuje wszystkich uprawnionych, osobne zapytanie o własną pozycję. Produkcyjne limity zapytań i strategia indeksowania wymagają projektu.
- Trwałe snapshoty zamkniętych miesięcy, idempotentne przypisanie trofeów i niezmienność wyników. Reguły antynadużyć oraz korekty/cofnięcia PS po zamknięciu miesiąca wymagają decyzji właściciela. Frontend nie może sam zamykać miesiąca.
- Konfiguracja rzeczywistej daty startu TJM, serwerowy zegar i kalendarz Warszawy. Jedno aktualne wykonanie dnia, ograniczenia nieujemnych liczb całkowitych, źródło, wersja i historia zmian. Ręczne korekty chronione przed nadpisaniem importem. Konflikty równoległych zapisów wymagają kontroli wersji/atomowości.
- Audyt niemodyfikowalny przez zwykłego użytkownika. ID/czas/autor nadawane przez serwer, oddzielone od publicznej notatki. Zakres dostępu, retencja i powody wymaganych korekt do uzgodnienia.

## Oficjalne platformy

Integracja TikToka zależy od zakresów uprawnień i akceptacji aplikacji. YouTube także wymaga projektu oficjalnego dostępu i limitów. Etap 01D.1 niczego nie dowodzi w zakresie dostępności API.

Przyszłe adaptery mają zwracać publikacje o tożsamości platforma + ID i uwierzytelnionym ID kanału. Zweryfikowany kanał twórcy nie może być rozpoznawany po nazwie. Parser znaczników pozostaje obliczeniem oddzielnym od transportu. Pobieranie przyrostowe, paginacja, limity, retry/backoff, usunięcia, prywatne filmy, edycje opisów i monitoring wymagają implementacji. Sekrety wyłącznie po stronie backendu.

Zgodny drugi film dodaje relację, nie powtórzenia. Zmienione rozpoznanie istniejącego filmu trafia do konfliktu; ponowny import identycznej publikacji nie dolicza wyniku. Usunięcie filmu nie usuwa treningu. W bazie potrzebne będą ograniczenia unikalności i idempotencja w transakcji, nie tylko porównanie obiektów JS.

Nie zakładamy scrapowania, nieoficjalnych endpointów ani gwarantowanej dostępności TikTok Login Kit, komentarzy czy platform charytatywnych. Nie implementujemy funkcji następnych etapów.

## Podłączenie UI

Zastąpić fabryki fixture serwisami zwracającymi jawne ready/loading/error/empty i projekcje. Uzgodnić format błędu według istniejącego backendu, walidację Zod, cache/inwalidację po korektach oraz format liczb i dat. Ranking, home i profil muszą korzystać z tego samego źródła, podobnie home/wyzwanie/filmy. Serwer wyznacza wiążące wyniki; obliczenia frontendowe służą wyłącznie demonstracji i niezależnemu symulatorowi.

Testy przyszłej integracji powinny obejmować nieautoryzowany zapis, brak prywatnych pól w rzeczywistej odpowiedzi, równoległe odbiory/importy/korekty, granice miesięcy i DST, powtórzenia żądań, awarie, wycofania publikacji oraz niezmienność zamkniętego rankingu. Obecne testy są lokalne i nie zastępują tej weryfikacji.

## Nadrzędne wymagania 01D.1.1 — zakończenie TJM

Nowa reguła zastępuje kontynuację po niezaliczonym dniu. Serwerowy zegar Europe/Warsaw musi oceniać tylko zakończone dni; brak importu nie jest zerem. Jedno znane ćwiczenie poniżej celu wystarcza do niezaliczenia. Potrzebne cztery stany i najwcześniejsza potwierdzona data końca, z jawną niekompletnością wcześniejszych luk. Nie projektować restartu, kolejnych edycji ani zamrażania planu.

Ograniczyć rzeczywisty cel, czas i sumy do daty końca włącznie. Późniejsze materiały/rekordy zachowywać jako źródła wyłączone z agregatów. Spóźnione potwierdzenie może przesunąć koniec wstecz. Taka zmiana musi atomowo unieważnić cache home/wyzwania/kalendarza/kamieni, bez kasowania rekordów i audytu.

Produkcyjna korekta błędnego wyniku wymaga zatwierdzenia procesu uprawnień, dowodu, przyczyny, świadomego potwierdzenia, kontroli wersji i niezmiennego audytu stanu przed/po. To korekta tej samej historii, nie wznowienie. Import nie może automatycznie nadpisać końca. Obecne okno i boolean demonstracji nie są zabezpieczeniem backendowym. Szczegóły produkcyjnego zamykania dnia, opóźnień i retencji pozostają do osobnego uzgodnienia.

Regresje integracyjne rozszerzyć o jednoczesną korektę/import, powtórzenie przyjętego konfliktu, odrzucenie propozycji bez wcześniejszego rekordu, przesunięcie końca wstecz, usunięcie błędnego końca po audytowanej korekcie, odrzucony import po końcu i spójność wszystkich projekcji. Wynik dnia zawsze zastępuje sumę dnia, nigdy nie jest do niej dodawany.

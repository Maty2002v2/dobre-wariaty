# Punkty Stylu — zatwierdzone miary i propozycje ekonomii

PS mają być wewnętrznymi punktami za aktywność społeczności. Produkcja nie przyznaje punktów. Etapy 01C/01D.1 udostępniają jedynie lokalną demonstrację.

## PROPOZYCJA

| Długość serii | Wstępny dzienny przydział |
| ------------- | ------------------------- |
| 1–99 dni      | 1 PS                      |
| 100–999 dni   | 2 PS                      |
| Od 1000 dni   | 3 PS                      |

Zatwierdzone w 01D.1: saldo dostępne do wydania, łącznie zdobyte PS i PS zdobyte w miesiącu, jako miary jednej waluty. Przyszłe źródła obejmują aktywności, codzienny odbiór i ręczne przyznawanie przez administratora. Historia transakcji ma umożliwiać audyt. Targowisko może obejmować odnowienie serii, ochronne tarcze, personalizację, tytuły i nagrody związane z kanałem.

## DO USTALENIA

- Dokładna punktacja i moment zastosowania progu; czy odbiór jest ręczny; strefa czasowa i granica dnia.
- Przerwanie i odnawianie serii, koszty, okresy ochrony i zachowanie na granicy progów.
- Limity przyznań dziennych, ręcznych i związanych z akcjami.
- Cofnięcia/korekty PS i ich wpływ na zamknięte rankingi. Rodzaje rankingu, remisy i brak wpływu wydawania są już zatwierdzone w 01D.1.
- Ceny nagród, dostępność, zwroty, nagrody fizyczne i ich realizacja.
- Przeciwdziałanie nadużyciom: limity, weryfikacja aktywności, wielokonta, powtórzenia i równoległe żądania.
- Zasady korekt, anulowania przyznania i wpływu na łączny wynik.

## ZATWIERDZONE ograniczenia techniczne przyszłej implementacji

Operacje wyłącznie po stronie backendu, autoryzowane, atomowe, audytowalne i idempotentne. Frontend nie oblicza wiążącego salda ani nie przyznaje PS. Szczegóły modelu i mechanizmów zostaną ustalone w etapie 03. Nie tworzymy teraz tabel, endpointów ani algorytmów punktowych.

Ranking i trofea: [COMMUNITY_CHALLENGE](COMMUNITY_CHALLENGE.md). Wydawanie zmniejsza tylko saldo; rankingi mają Competition ranking i miesiące Europe/Warsaw. Trofea nie dodają PS. Przydział 1/2/3 PS pozostaje propozycją, niezależnie od zatwierdzonego demo odbioru.

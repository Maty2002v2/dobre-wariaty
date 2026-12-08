# Punkty Stylu — propozycja, bez implementacji

PS mają być wewnętrznymi punktami za aktywność społeczności. Żadna mechanika tego dokumentu nie jest obecnie zaimplementowana.

## PROPOZYCJA

| Długość serii | Wstępny dzienny przydział |
| ------------- | ------------------------- |
| 1–99 dni      | 1 PS                      |
| 100–999 dni   | 2 PS                      |
| Od 1000 dni   | 3 PS                      |

Rozważane dwa wskaźniki: saldo dostępne do wydania oraz łączna liczba zdobytych punktów. Przyszłe źródła obejmują aktywności, codzienny odbiór i ręczne przyznawanie przez administratora. Historia transakcji ma umożliwiać audyt. Targowisko może obejmować odnowienie serii, ochronne tarcze, personalizację, tytuły i nagrody związane z kanałem.

## DO USTALENIA

- Dokładna punktacja i moment zastosowania progu; czy odbiór jest ręczny; strefa czasowa i granica dnia.
- Przerwanie i odnawianie serii, koszty, okresy ochrony i zachowanie na granicy progów.
- Limity przyznań dziennych, ręcznych i związanych z akcjami.
- Zasady rankingu, okresy, remisy, wpływ wydania lub cofnięcia punktów.
- Ceny nagród, dostępność, zwroty, nagrody fizyczne i ich realizacja.
- Przeciwdziałanie nadużyciom: limity, weryfikacja aktywności, wielokonta, powtórzenia i równoległe żądania.
- Zasady korekt, anulowania przyznania i wpływu na łączny wynik.

## ZATWIERDZONE ograniczenia techniczne przyszłej implementacji

Operacje wyłącznie po stronie backendu, autoryzowane, atomowe, audytowalne i idempotentne. Frontend nie oblicza wiążącego salda ani nie przyznaje PS. Szczegóły modelu i mechanizmów zostaną ustalone w etapie 03. Nie tworzymy teraz tabel, endpointów ani algorytmów punktowych.

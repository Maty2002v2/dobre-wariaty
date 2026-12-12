# Zrzuty etapu 01D.1.1

Rzeczywiste zrzuty Chromium. before-* wykonano przed modyfikacją istniejącego kodu; after-* po zmianach. Szerokości porównania: 390 i 1440 px, wysokość viewportu 1000 px, adventure dark, podgląd użytkownika, domyślne stany kontrolek i scenariusz standardowy. Obie wersje mają tę samą trasę/ustawienia, ale zgodnie z nowymi regułami zmieniła się fixture historycznych treningów (pełne dni z luką 85).

Dokładne pomiary scrollHeight dokumentu i wysokości main: before-measurements.json / after-measurements.json. Skrypt measure-refinement-pages.mjs wymaga działającego dev na 5173, chroni istniejącą bazę przed nadpisaniem. Porównujemy domyślne układy: stary symulator był rozwinięty, nowy jest zwinięty zgodnie ze zleceniem.

Pozostałe pliki pochodzą z tests/e2e/community.spec.ts i community-refinement.spec.ts. Ranking i TJM mają wszystkie cztery wyglądy desktop/mobile, dodatkowo profile, kalendarz, symulator, remisy, warsztat i pięć scenariuszy cyklu życia. Przed/po home pokazuje wyłącznie zmienioną paletę i wspólny stan wyzwania, bez przebudowy layoutu.

Plansze comparison-* skalują i zestawiają górne fragmenty autentycznych zrzutów (do 1000 px po skalowaniu). Pełne strony pozostają osobno. Plików historycznych etapów nie nadpisano. Generowanie plansz: node scripts/compose-refinement-screenshots.mjs.

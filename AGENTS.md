# Zasady pracy nad projektem

1. Przed zadaniem przeczytaj README, REQUIREMENTS, ROADMAP i dokumentację dotyczącą zmiany.
2. Implementuj wyłącznie zatwierdzony zakres bieżącego zadania. Etap 01D.1.2 upraszcza publiczny kalendarz Wyzwania TJM do czterech oznaczeń i rozszerza katalog kamieni milowych do 28. Zachowaj zasady zakończenia i audytu z 01D.1.1, ranking, layout, cztery palety i backend. Przeczytaj docs/COMMUNITY_CHALLENGE.md i DW-026–029. Nie rozpoczynaj 01D.2–01D.4, 01E ani 01F bez osobnego zlecenia.
3. Nie zmieniaj zasad biznesowych bez zgody właściciela.
4. Sprzeczności wymagające istotnej decyzji przedstaw właścicielowi; nie rozstrzygaj ich po cichu.
5. Oddzielaj logikę biznesową od UI; wspólne kontrakty umieszczaj w shared.
6. Korzystaj z TypeScript strict. Nie stosuj nieuzasadnionego any ani wyłączeń kontroli typów.
7. Projektuj mobile-first i sprawdzaj brak poziomego przewijania.
8. Zapewniaj semantyczny HTML, obsługę klawiatury, widoczny fokus, etykiety i kontrast.
9. Uwzględniaj prefers-reduced-motion.
10. Twórz reużywalne komponenty, unikając abstrakcji bez bieżącego zastosowania.
11. Waliduj dane wejściowe po stronie backendu, docelowo schematami Zod.
12. Nie ufaj danym z frontendu.
13. Wszystkie przyszłe operacje punktowe muszą być autoryzowane i wykonywane na backendzie.
14. Operacje punktowe muszą być atomowe, audytowalne i odporne na ponowienie tego samego żądania.
15. Nie przechowuj sekretów w repozytorium ani w VITE_*. Nie loguj tokenów, nagłówków autoryzacji lub treści żądań.
16. Nie wdrażaj produkcji bez wyraźnej zgody. Lokalny wrangler.jsonc nie jest konfiguracją produkcyjną.
17. Nie wykonuj destrukcyjnych migracji ani operacji na zdalnych zasobach bez zgody. Konfiguracja pozostaje lokalna; bez osobnej zgody zakazane są logowanie do Cloudflare, tworzenie chmury, zdalne bindingi i wrangler deploy.
18. Aktualizuj dokumentację wraz ze zmianami; oddzielaj wdrożone funkcje od propozycji.
19. Uruchom npm run check (typecheck, lint, format:check, testy, build) i odpowiednie E2E.
20. Nie ukrywaj błędów, nie pomijaj nieudanych testów dla zielonego wyniku i nie deklaruj testów niewykonanych.
21. Po zadaniu przedstaw szczegółowy raport implementacyjny po polsku, wraz z wynikami i ograniczeniami.
22. Nie nadpisuj niepowiązanych zmian właściciela; najpierw sprawdź stan katalogu i Git.
23. Nie wykonuj commit ani git push bez wyraźnej zgody.

Kod, zmienne i komentarze techniczne pisz po angielsku. UI i dokumentację biznesową pisz po polsku. Nazwa i opis marki mają jedno źródło: frontend/src/config/brand.ts. Techniczne identyfikatory zasobów są niezależne od nazwy wyświetlanej.

Tailwind służy do układu i prostych utilities; SCSS do wyglądu komponentów i efektów. Nie przepuszczaj Tailwinda przez Sass i nie duplikuj deklaracji. Nie dodawaj funkcji biznesowych, integracji, PWA lub finalnych grafik na zapas.

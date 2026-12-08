# Fundament systemu wizualnego

Status: robocze tokeny etapu 00, nie finalna identyfikacja.

Zatwierdzony kierunek łączy naturę, przygodę i gaming: kremowe/piaskowe powierzchnie, brąz, oliwka, złote akcenty. Monety, odznaki i przyjazna kreskówkowa kapucynka pozostają przyszłymi grafikami. Nie powstają w etapie 00.

Paleta źródłowa: krem #F5EFE3, piasek #E3D3B7, brąz #34271F, oliwka #587535, złoto #FFCF40, bursztyn #D88B23, ciemny #191C19. Jest propozycją do dalszego dostrojenia, nie ostatecznym brandingiem.

Źródłem tokenów jest frontend/src/styles/tokens.css. Semantyka: background, surface, surface-elevated, text-primary, text-secondary, border, primary, on-primary, accent, gold, success, warning, error, focus. Jasny motyw wykorzystuje ciepłe powierzchnie i ciemny tekst. Ciemny korzysta z zielonkawych głębokich powierzchni, kremowego tekstu i jaśniejszej oliwki. Kolory sygnałów dobieramy osobno do obu teł.

Układ: mobile-first, elastyczne kolumny, ograniczona szerokość tekstu, zawijanie długich treści. Font systemowy, bez zewnętrznych fontów. Robocze promienie zaokrągleń, cienie i odstępy. Tailwind odpowiada za układ i utilities; SCSS za charakter BaseButton, BaseCard i przełącznika. Nie powielamy tej samej deklaracji w obu warstwach.

BaseButton: podstawowy i drugorzędny wariant, disabled, natywny button, widoczny fokus. BaseCard: semantyczna sekcja, tytuł przez slot. ThemeSwitcher: natywny select z widoczną etykietą, wybór jasny/ciemny/systemowy. Cele dotykowe mają minimum 44 px.

Motyw zapisuje się w localStorage; systemowy reaguje na prefers-color-scheme. Niepoprawny zapis wraca do systemowego; brak dostępu do localStorage nie blokuje działania. prefers-reduced-motion ogranicza przejścia i animacje. Statusy API używają tekstu, nie wyłącznie koloru, oraz regionu aria-live. Nawigacja posiada link pomijający nagłówek.

Etap 01 dopracuje identyfikację i kompozycję na danych przykładowych; obecny ekran to demonstracja fundamentu.

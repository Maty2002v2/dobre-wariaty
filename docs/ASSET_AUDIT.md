# Audyt materiałów graficznych — etapy 01A i 01C

Audyt z 2026-12-08 obejmuje wszystkie 37 zatwierdzonych oryginałów w frontend/src/assets. Nie zmieniono oryginałów, nie usuwano czarnych pikseli, nie wycinano tła i nie generowano nowych ilustracji. Aktualne szczegóły maszynowe (rozszerzone do 39 w 01C) wraz z SHA-256, wariantami i granicami widocznego obszaru: [audit.json](assets/audit.json). Historyczny podgląd 37 materiałów: [arkusz kontaktowy](assets/contact-sheet.jpg).

## Format, alfa i geometria

Wszystkie pliki mają rzeczywisty format PNG. 35 zawiera kanał alfa i rzeczywiste przezroczyste piksele; dwa pełne krajobrazy są obrazami RGB bez alfa, zgodnie ze swoją funkcją. Duża liczba częściowo przezroczystych pikseli obejmuje również wartości alfa bliskie 255 — sama obecność takich pikseli nie oznacza uszkodzenia grafiki. Bounding box w raporcie liczony jest dla alfa > 8, wyłącznie do pomiaru, nigdy do automatycznego cropu.

Przegląd arkusza oraz jasnych i ciemnych powierzchni nie wykazał pełnych czarnych prostokątów ani wrysowanej szachownicy w 35 grafikach z alfą. Cienkie obwódki i poświaty należą do dostarczonych ilustracji; nie były automatycznie usuwane. Jest to przegląd wizualny, nie gwarancja perfekcyjnego mattingu każdego piksela.

- Awers i rewers: oba 1254×1254, zachowane wspólne kwadratowe płótno. Granice widocznej treści nie są identyczne; poświaty i drobne detale mogą dawać niewielką różnicę optyczną podczas obrotu. Brak rozciągania lub niezależnego kadrowania.
- Lewy narożnik: para 1448×1086, kotwica lewy dół. Kompas / latarnia są elementami zatwierdzonych rysunków, nie osobnymi animowanymi obiektami.
- Prawy narożnik: para 1536×1024, kotwica prawy dół.
- Roślinność: para 2149×366, kotwica środek góry.
- Pary mają zgodne rozmiary płócien, ale nie identyczną geometrię skał, liści i światła. Krótki crossfade jest właściwy dla obecnego materiału; płynna animacja postaci wymaga nowych, zatwierdzonych klatek.
- Puchary i maskotki mają różne marginesy i proporcje. Prezentacja zachowuje wysokość wynikającą z proporcji, bez artystycznego normalizowania kształtu.

## Czytelność

Monety sprawdzane są w 20/32/48/64 px i większym podglądzie obrotu; mała moneta jest identyfikowalnym symbolem obok czytelnej wartości PS. Szczegóły twarzy i napis TJM wymagają większego podglądu. Odznaki i puchary mają przełącznik 64/96/128/160 px oraz podpisy: drobnych napisów w samych ilustracjach nie należy traktować jako jedynego źródła informacji. Logo ma osobny tekst alternatywny z centralnej marki. Ciemne fragmenty przedmiotów bywają mniej wyraźne na ciemnej powierzchni, dlatego galeria zachowuje odstępy, podpisy i możliwość większego podglądu; nie modyfikuje zatwierdzonych krawędzi.

## Optymalizacja

Oryginały: **38,951,661 B** (37.15 MiB). Wszystkie **106 wariantów WebP** razem: **4,981,734 B** (4.75 MiB), czyli o **87.2%** mniej niż zestaw 37 oryginałów. To porównanie całych zbiorów, nie obietnica transferu pojedynczej strony. Przeglądarka pobiera wariant wybrany z srcset, a galeria ładuje większość obrazów leniwie. Oryginały PNG nie są importowane do buildu.

Sharp 0.35.5: WebP quality 88 (krajobrazy 82), alphaQuality 100, effort 5, proporcjonalny resize bez powiększania i bez przycinania. Warianty: logo 320/640; moneta 64/128/256/512; kapucynki 192/384/640; krajobrazy 768/1280/1672; przedmioty, puchary i odznaki 96/192/384; narożniki 480/960; roślinność 1024/2149. `sizes` i `srcset` pozwalają wybrać ostrzejszy wariant dla DPR 2/3 w granicach rozdzielczości źródła.

Powtarzalne polecenie z katalogu repozytorium:

```bash
npm ci
npm run assets:optimize
npm run check
```

Skrypt regeneruje WebP, manifest i audit.json, zachowując oryginały. Przypięte wersje i lockfile stabilizują encoder. Aktualizacja Sharp/libvips może zmienić bajty kompresji i wymaga ponownego audytu. Dodanie materiałów wymaga jawnego uzupełnienia grup, opisów, szerokości i oczekiwanej liczby w skrypcie; nie jest to system zarządzania mediami.

## Inwentarz

Ścieżki względem frontend/src/assets. Rozmiary podano w KiB; kolumna „alfa / 0” oznacza obecność kanału i liczbę całkowicie przezroczystych pikseli. Ostatnia kolumna to suma wszystkich wariantów danego obrazu.

| Oryginał                                  | Wymiary   | PNG KiB | Alfa / 0      | WebP KiB |
| ----------------------------------------- | --------- | ------: | ------------- | -------: |
| brand/logo-dobre-wariaty.png              | 1754×897  |  1789.0 | tak / 687343  |     91.1 |
| currency/ps-capuchin-gold-reverse.png     | 1254×1254 |  2359.3 | tak / 370108  |     98.9 |
| currency/ps-capuchin-gold.png             | 1254×1254 |  2419.1 | tak / 426348  |    115.6 |
| mascot/capuchin-sad.png                   | 1312×1199 |  1684.7 | tak / 715169  |    157.3 |
| mascot/capuchin-welcome.png               | 1312×1199 |  1526.9 | tak / 870653  |    132.8 |
| mascot/capuchin-with-coin.png             | 1312×1199 |  1735.6 | tak / 692609  |    160.2 |
| mascot/capuchin-with-flame.png            | 1312×1199 |  1703.2 | tak / 665362  |    164.5 |
| mascot/capuchin-with-heart.png            | 1312×1199 |  1530.9 | tak / 714168  |    144.5 |
| mascot/capuchin-with-shield.png           | 1312×1199 |  1832.8 | tak / 617452  |    162.8 |
| backgrounds/landscape-day.png             | 1672×941  |  2679.1 | nie / 0       |    629.1 |
| backgrounds/landscape-night.png           | 1672×941  |  2454.6 | nie / 0       |    496.9 |
| items/streak-flame.png                    | 1312×1199 |  1001.4 | tak / 978886  |     47.4 |
| items/streak-restoration-potion.png       | 1312×1199 |  1357.9 | tak / 882040  |     52.4 |
| items/streak-shield.png                   | 1312×1199 |  1350.7 | tak / 888842  |     48.1 |
| achievements/badge-achievement.png        | 512×512   |   284.5 | tak / 105790  |     62.0 |
| achievements/badge-challenge.png          | 512×512   |   291.8 | tak / 104630  |     62.4 |
| achievements/badge-community.png          | 512×512   |   283.6 | tak / 108376  |     60.6 |
| achievements/badge-discipline.png         | 512×512   |   300.3 | tak / 101292  |     63.1 |
| achievements/badge-endurance.png          | 512×512   |   304.5 | tak / 102193  |     64.3 |
| achievements/badge-growth.png             | 512×512   |   277.6 | tak / 106187  |     59.0 |
| achievements/badge-health.png             | 512×512   |   280.0 | tak / 101387  |     61.2 |
| achievements/badge-project.png            | 512×512   |   287.1 | tak / 103264  |     61.5 |
| achievements/badge-publication.png        | 512×512   |   280.7 | tak / 106872  |     60.6 |
| achievements/badge-streak-30-days.png     | 512×512   |   345.4 | tak / 58197   |     82.2 |
| achievements/badge-streak.png             | 512×512   |   264.9 | tak / 115219  |     57.0 |
| achievements/badge-strength.png           | 512×512   |   278.9 | tak / 106589  |     58.5 |
| achievements/trophy-bronze.png            | 512×512   |   150.7 | tak / 196367  |     36.0 |
| achievements/trophy-champion.png          | 512×512   |   261.2 | tak / 146102  |     64.5 |
| achievements/trophy-diamond.png           | 512×512   |   223.2 | tak / 170773  |     53.3 |
| achievements/trophy-gold.png              | 512×512   |   186.6 | tak / 174592  |     46.6 |
| achievements/trophy-silver.png            | 512×512   |   178.3 | tak / 182870  |     37.4 |
| decorations/corner-bottom-left-day.png    | 1448×1086 |  1216.4 | tak / 1005227 |    178.4 |
| decorations/corner-bottom-left-night.png  | 1448×1086 |  1317.8 | tak / 991141  |    194.6 |
| decorations/corner-bottom-right-day.png   | 1536×1024 |  2016.9 | tak / 957743  |    186.5 |
| decorations/corner-bottom-right-night.png | 1536×1024 |  1922.9 | tak / 907726  |    190.9 |
| decorations/foliage-top-day.png           | 2149×366  |   728.1 | tak / 427228  |    301.6 |
| decorations/foliage-top-night.png         | 2149×366  |   932.2 | tak / 302541  |    321.5 |

## Rozszerzenie 01C — 2026-12-10

Dostarczono oba zatwierdzone PNG. Oryginały przeniesiono z `docs/assets/incoming/etap-01c/` do `frontend/src/assets/backgrounds/`; przed usunięciem duplikatów wejściowych porównano SHA-256. Pliki nie zostały przeskalowane ani przerysowane. Brak opcjonalnego pliku referencji przyszłego wyglądu; nie jest częścią biblioteki użytkowej.

| Oryginał                   | Wymiary  |   PNG (B) | WebP razem (B) | Alfa |
| -------------------------- | -------- | --------: | -------------: | ---- |
| gaming-landscape-light.png | 1404×440 | 1 098 944 |        336 548 | nie  |
| gaming-landscape-dark.png  | 1404×442 |   986 551 |        224 108 | nie  |

Każdy krajobraz ma warianty szerokości 768, 1280 i 1404 px. Nazwy i manifest opisują faktyczne rozmiary; żaden wariant nie przekracza oryginału. Nie ujednolicano różnicy wysokości 2 px; `object-fit: cover` w banerze zachowuje proporcje. Parametry kompresji istniejącego pipeline pozostały takie same.

Łącznie: **39 PNG, 41 037 156 B** i **112 WebP, 5 542 390 B**. Poprzednie 37 PNG i 106 WebP są identyczne bajtowo z zastanym stanem. Galeria ma oba nowe obrazy w sekcji 13, a test dekodowania sprawdza komplet 39 grafik. Krajobrazy używane są tylko dla gaming; istniejąca para nadal obsługuje adventure. Zrzuty obu motywów: [raport 01C](ETAP_01C_REPORT.md).

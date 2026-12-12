# Zrzuty etapu 01D.1.2

Rzeczywista aplikacja w Chromium. Przed/po: adventure dark, ten sam standardowy scenariusz, viewport 390/1440 × 1000 px. before-* wykonano przed zmianami; baza jest chroniona przed ponownym zapisem. after-* pokazuje finalną implementację. Pomiary w before-measurements.json i after-measurements.json.

Test challenge-path.spec.ts zapisuje cztery wyglądy desktop/mobile, kalendarze, pełną ścieżkę, korektę końca i izolowane scenariusze wysokich progów. Nie są to rzeczywiste wyniki TJM. Stare E2E zapisują bieżącą regresję do ignorowanego test-results/stage-01d1-1-regression. Historycznych materiałów nie nadpisano.

Plansze comparison-* zestawiają skalowane zrzuty; mogą przycinać dolne fragmenty. Pełne oryginalne zrzuty są dostępne osobno. Generowanie: node scripts/compose-challenge-path.mjs. Nowe zrzuty porównawcze: przy działającym dev node scripts/capture-challenge-path.mjs after. PLAYWRIGHT_BROWSERS_PATH zgodnie z README repozytorium.

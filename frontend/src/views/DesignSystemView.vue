<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowLeft, ArrowUpRight, Compass, Sparkles } from '@lucide/vue';
import { brand } from '../config/brand';
import { useThemeStore } from '../stores/theme';
import { skinLabels, themeLabels } from '../theme/preferences';
import { formatWarsawDateTime } from '../theme/solar';
import {
  achievementVariants,
  assetGroups,
  getAsset,
  mascotVariants,
  trophyVariants,
} from '../config/assets';
import AssetImage from '../components/portal/AssetImage.vue';
import BaseButton from '../components/BaseButton.vue';
import BaseCard from '../components/BaseCard.vue';
import BaseBadge from '../components/BaseBadge.vue';
import BaseProgressBar from '../components/BaseProgressBar.vue';
import BaseModal from '../components/BaseModal.vue';
import BaseTooltip from '../components/BaseTooltip.vue';
import ThemeSwitcher from '../components/ThemeSwitcher.vue';
import BrandLogo from '../components/portal/BrandLogo.vue';
import LandscapeBanner from '../components/portal/LandscapeBanner.vue';
import MascotImage from '../components/portal/MascotImage.vue';
import CurrencyIcon from '../components/portal/CurrencyIcon.vue';
import PointsAmount from '../components/portal/PointsAmount.vue';
import StreakIndicator from '../components/portal/StreakIndicator.vue';
import ItemImage from '../components/portal/ItemImage.vue';
import TrophyImage from '../components/portal/TrophyImage.vue';
import AchievementImage from '../components/portal/AchievementImage.vue';
import CoinDemo from '../components/portal/CoinDemo.vue';
import GallerySection from '../components/gallery/GallerySection.vue';
import PortalExamples from '../components/gallery/PortalExamples.vue';
import AppearanceComparison from '../components/gallery/AppearanceComparison.vue';
import SolarDemo from '../components/gallery/SolarDemo.vue';
import EnvironmentShowcase from '../components/gallery/EnvironmentShowcase.vue';
import NavigationShowcase from '../components/gallery/NavigationShowcase.vue';
const appearance = useThemeStore();
const modal = ref(false);
const progress = ref(64);
const awardSize = ref(96);
const demoClicks = ref(0);
const sections = [
  ['appearance', 'Wygląd'],
  ['typography', 'Typografia'],
  ['components', 'Komponenty'],
  ['brand', 'Marka'],
  ['currency', 'Moneta PS'],
  ['items', 'Serie i przedmioty'],
  ['awards', 'Puchary i odznaki'],
  ['examples', 'Karty portalu'],
  ['solar', 'Cykl dnia i nocy'],
  ['environment', 'Otoczenie'],
  ['comparison', 'Porównanie skórek'],
  ['navigation', 'Layout i nawigacja'],
  ['home-landscapes', 'Krajobrazy strony głównej'],
] as const;
const colors = [
  ['background', 'Tło'],
  ['surface', 'Powierzchnia'],
  ['primary', 'Podstawowy'],
  ['accent', 'Akcent'],
  ['gold', 'Złoto'],
  ['success', 'Sukces'],
  ['warning', 'Ostrzeżenie'],
  ['error', 'Błąd'],
] as const;
const buttonVariants = ['primary', 'secondary', 'gold', 'ghost', 'danger'] as const;
const badgeVariants = ['neutral', 'success', 'warning', 'error', 'info', 'gold'] as const;
const cardVariants = ['default', 'elevated', 'highlighted', 'reward'] as const;
</script>

<template>
  <div class="design-gallery grid gap-12 sm:gap-16">
    <header class="gallery-intro">
      <div class="mb-5 flex flex-wrap items-center justify-between gap-4">
        <RouterLink to="/" class="inline-flex items-center gap-2 text-sm font-semibold"
          ><ArrowLeft :size="16" aria-hidden="true" />Strona startowa</RouterLink
        ><BaseBadge>Warsztat wizualny · Etap 01A</BaseBadge>
      </div>
      <LandscapeBanner eager
        ><div class="flex flex-wrap items-center gap-4">
          <BrandLogo :size="160" eager /><span class="eyebrow-label">Nasz wspólny świat</span>
        </div>
        <h1 class="mt-3 text-3xl font-extrabold sm:text-5xl">Galeria systemu wizualnego</h1>
        <p class="mt-4 text-secondary">
          Dwie skórki. Rytm dnia i nocy. Jedna społeczność.
        </p></LandscapeBanner
      >
      <p class="mt-5 max-w-3xl text-sm text-secondary">
        Narzędzie do oceny wyglądu {{ brand.name }}. Wszystkie liczby, nagrody i aktywności poniżej
        są demonstracyjne. Komponenty prezentują formę, bez wykonywania operacji biznesowych.
      </p>
      <nav aria-label="Sekcje galerii" class="gallery-index mt-6 flex flex-wrap gap-2">
        <a v-for="(section, index) in sections" :key="section[0]" :href="`#${section[0]}`"
          ><span>{{ String(index + 1).padStart(2, '0') }}</span
          >{{ section[1] }}<ArrowUpRight :size="13" aria-hidden="true"
        /></a>
      </nav>
    </header>

    <GallerySection
      id="appearance"
      number="01"
      title="Wybierz swój klimat"
      description="Skórka i motyw są niezależne. Zmiany działają od razu i pozostają po odświeżeniu."
    >
      <BaseCard
        ><div class="grid gap-6 lg:grid-cols-2">
          <ThemeSwitcher :compact="false" />
          <div class="appearance-summary">
            <component
              :is="appearance.skin === 'adventure' ? Compass : Sparkles"
              :size="28"
              aria-hidden="true"
            />
            <p class="mt-3 text-xl font-bold" data-testid="active-appearance">
              {{ skinLabels[appearance.skin] }} ·
              {{ appearance.resolved === 'light' ? 'jasny' : 'ciemny' }}
            </p>
            <p class="mt-2 text-sm text-secondary">{{ themeLabels[appearance.preference] }}</p>
            <p
              v-if="appearance.preference === 'solar' && appearance.solar"
              class="mt-2 text-xs text-secondary"
            >
              Następna zmiana: {{ formatWarsawDateTime(appearance.solar.nextChange) }} · Warszawa
            </p>
            <p v-if="appearance.solarFallback" role="status" class="mt-2 text-sm">
              Obliczenia chwilowo niedostępne. Używamy motywu urządzenia.
            </p>
          </div>
        </div>
        <div class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          <div v-for="[token, label] in colors" :key="token" class="palette-cell">
            <span class="palette-swatch" :style="{ background: `var(--${token})` }" />
            <p>{{ label }}</p>
          </div>
        </div></BaseCard
      >
    </GallerySection>

    <GallerySection id="typography" number="02" title="Słowa też mają charakter">
      <BaseCard
        ><div class="grid gap-7 md:grid-cols-2">
          <div>
            <p class="eyebrow-label">Nagłówek i tekst główny</p>
            <h3 class="my-4 text-3xl font-bold">Każdego dnia o krok dalej</h3>
            <p>
              Systematyczność zaczyna się od jednego kroku. Wspólna droga daje więcej powodów, by
              zrobić następny.
            </p>
            <p class="mt-4 text-sm text-secondary">
              Tekst pomocniczy: zażółć gęślą jaźń. ĄĆĘŁŃÓŚŹŻ — ąćęłńóśźż.
            </p>
          </div>
          <div>
            <p class="eyebrow-label">Liczby i statystyki · demo</p>
            <p class="number-display mt-4 text-5xl">1 420</p>
            <p class="mt-3 text-secondary">
              Przestrzeń na czytelne liczby, krótkie opisy i najważniejsze informacje.
            </p>
            <p class="number-display mt-4 text-xl">127 dni · +2 PS · 64%</p>
          </div>
        </div></BaseCard
      >
    </GallerySection>

    <GallerySection
      id="components"
      number="03"
      title="Elementy wspólnego języka"
      description="Najedź, użyj Tab lub naciśnij przycisk, aby ocenić hover, focus i active."
    >
      <div class="grid gap-5">
        <BaseCard data-testid="button-showcase"
          ><h3 class="mb-4 text-xl font-bold">Przyciski</h3>
          <div class="flex flex-wrap gap-3">
            <BaseButton
              v-for="variant in buttonVariants"
              :key="variant"
              :variant="variant"
              @click="demoClicks++"
              >{{
                {
                  primary: 'Podstawowy',
                  secondary: 'Drugorzędny',
                  gold: 'Złoty',
                  ghost: 'Subtelny',
                  danger: 'Ostrzegawczy',
                }[variant]
              }}</BaseButton><BaseButton disabled>Niedostępny</BaseButton
            ><BaseButton loading>Ładowanie</BaseButton>
          </div>
          <p class="mt-4 text-sm text-secondary" role="status">
            Kliknięcia demonstracyjne: {{ demoClicks }}
          </p></BaseCard
        >
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <BaseCard v-for="variant in cardVariants" :key="variant" :variant="variant"
            ><p class="eyebrow-label">Karta</p>
            <h3 class="my-3 text-lg font-bold">
              {{
                {
                  default: 'Podstawowa',
                  elevated: 'Wyniesiona',
                  highlighted: 'Wyróżniona',
                  reward: 'Nagroda',
                }[variant]
              }}
            </h3>
            <p class="text-sm text-secondary">
              Ta sama struktura we wszystkich wariantach wyglądu.
            </p></BaseCard
          >
        </div>
        <BaseCard
          ><h3 class="mb-4 text-xl font-bold">Etykiety tekstowe</h3>
          <div class="flex flex-wrap gap-3">
            <BaseBadge v-for="variant in badgeVariants" :key="variant" :variant="variant">{{
              {
                neutral: 'Informacja',
                success: 'Gotowe',
                warning: 'Do sprawdzenia',
                error: 'Błąd',
                info: 'Wskazówka',
                gold: 'Wyróżnienie',
              }[variant]
            }}</BaseBadge>
          </div></BaseCard
        >
        <div class="grid gap-5 md:grid-cols-2">
          <BaseCard
            ><h3 class="mb-4 text-xl font-bold">Postęp</h3>
            <label class="mb-5 grid gap-2 text-sm"
              >Wartość demonstracyjna<input
                v-model.number="progress"
                type="range"
                min="0"
                max="100"
            /></label>
            <div class="grid gap-5">
              <BaseProgressBar :value="progress" label="Standardowy" /><BaseProgressBar
                :value="progress"
                variant="gold"
                label="Złoty"
              /><BaseProgressBar
                :value="progress"
                variant="reward"
                label="Nagroda"
              /></div></BaseCard
          ><BaseCard
            ><h3 class="mb-4 text-xl font-bold">Okna i wskazówki</h3>
            <p class="mb-5 text-sm text-secondary">
              Modal zatrzymuje fokus i przewijanie tła. Wskazówka działa klawiaturą oraz po
              dotknięciu.
            </p>
            <div class="flex flex-wrap items-center gap-4">
              <BaseButton @click="modal = true">Otwórz modal</BaseButton
              ><BaseTooltip
                label="Jak działa wskazówka?"
                text="To dostępna wskazówka. Zamkniesz ją klawiszem Escape lub dotknięciem poza kontrolką."
              /></div
          ></BaseCard>
        </div>
      </div>
    </GallerySection>

    <GallerySection
      id="brand"
      number="04"
      title="Marka i jej bohaterowie"
      description="Zatwierdzone materiały właściciela. Oryginały zachowano bez zmian artystycznych."
    >
      <div class="grid gap-5">
        <BaseCard class="flex flex-wrap items-center justify-around gap-6"
          ><BrandLogo :size="280" />
          <div class="max-w-md">
            <p class="eyebrow-label">{{ brand.name }}</p>
            <h3 class="my-3 text-2xl font-bold">Przygoda ma swoją twarz</h3>
            <p class="text-secondary">Logo z kompasem, złote akcenty i sześć odsłon kapucynki.</p>
          </div></BaseCard
        >
        <div class="grid grid-cols-2 gap-4 md:grid-cols-3">
          <BaseCard v-for="variant in mascotVariants" :key="variant" class="character-card"
            ><MascotImage :variant="variant" :size="192" />
            <p class="mt-3 text-sm font-semibold">
              {{ getAsset(assetGroups.mascot[variant]).alt }}
            </p></BaseCard
          >
        </div>
      </div>
    </GallerySection>

    <GallerySection
      id="currency"
      number="05"
      title="Punkty Stylu, dwie strony monety"
      description="Wyłącznie prezentacja wartości. Te komponenty nie przyznają ani nie wydają punktów."
    >
      <div class="grid gap-5 lg:grid-cols-2">
        <BaseCard variant="reward"
          ><div class="flex flex-wrap justify-around gap-5">
            <figure class="grid justify-items-center gap-3">
              <CurrencyIcon :size="128" />
              <figcaption class="text-sm">Awers · kapucynka</figcaption>
            </figure>
            <figure class="grid justify-items-center gap-3">
              <CurrencyIcon face="back" :size="128" />
              <figcaption class="text-sm">Rewers · TJM</figcaption>
            </figure>
          </div>
          <div class="my-6 flex flex-wrap items-center justify-around gap-4">
            <PointsAmount :amount="1420" :size="48" /><PointsAmount
              :amount="2"
              change
            /><PointsAmount :amount="-12" change />
          </div>
          <div class="flex flex-wrap items-end justify-center gap-5">
            <CurrencyIcon
              v-for="size in [20, 32, 48, 64]"
              :key="size"
              :size="size"
            /></div></BaseCard
        ><BaseCard><CoinDemo /></BaseCard>
      </div>
    </GallerySection>

    <GallerySection
      id="items"
      number="06"
      title="Ogień systematyczności"
      description="Przykłady serii i przedmiotów. Bez naliczania dni, ochrony i odnawiania serii."
    >
      <div class="grid gap-5 md:grid-cols-2">
        <BaseCard
          ><h3 class="mb-5 text-xl font-bold">Prezentacja serii</h3>
          <div class="grid gap-5">
            <StreakIndicator :days="127" /><StreakIndicator
              :days="0"
              :active="false"
            /></div></BaseCard
        ><BaseCard
          ><div class="flex flex-wrap justify-around gap-4">
            <figure
              v-for="variant in ['shield', 'potion', 'flame'] as const"
              :key="variant"
              class="item-example"
            >
              <ItemImage :variant="variant" :size="96" />
              <figcaption class="mt-2 text-center text-xs">
                {{ getAsset(assetGroups.items[variant]).alt }}
              </figcaption>
            </figure>
          </div></BaseCard
        >
      </div>
    </GallerySection>

    <GallerySection
      id="awards"
      number="07"
      title="Małe symbole wielkich kroków"
      description="Pięć pucharów i dwanaście odznak. Nie przypisujemy im progów ani warunków zdobycia."
    >
      <label class="mb-5 flex flex-wrap items-center gap-3 text-sm font-semibold"
        >Rozmiar pucharów i odznak<select v-model.number="awardSize">
          <option :value="64">64 px</option>
          <option :value="96">96 px</option>
          <option :value="128">128 px</option>
          <option :value="160">160 px</option>
        </select></label
      >
      <BaseCard class="mb-5"
        ><div class="award-grid">
          <figure v-for="variant in trophyVariants" :key="variant">
            <TrophyImage :variant="variant" :size="awardSize" />
            <figcaption>{{ getAsset(assetGroups.trophies[variant]).alt }}</figcaption>
          </figure>
        </div></BaseCard
      >
      <BaseCard
        ><div class="award-grid">
          <figure v-for="variant in achievementVariants" :key="variant">
            <AchievementImage :variant="variant" :size="awardSize" />
            <figcaption>{{ getAsset(assetGroups.badges[variant]).alt }}</figcaption>
          </figure>
        </div></BaseCard
      >
    </GallerySection>

    <GallerySection
      id="examples"
      number="08"
      title="Komponenty w dobrym towarzystwie"
      description="Siedem niezależnych przykładów. To nie jest dashboard ani zatwierdzenie przyszłych zasad biznesowych."
      ><PortalExamples
    /></GallerySection>
    <GallerySection
      id="solar"
      number="09"
      title="W rytmie polskiego dnia"
      description="Godziny wynikają z astronomii, nie ze stałego harmonogramu. Wszystkie obliczenia są lokalne, dla Warszawy."
      ><SolarDemo
    /></GallerySection>
    <GallerySection
      id="environment"
      number="10"
      title="Otoczenie, które żyje razem z nami"
      description="Lokalna scena do oceny krajobrazu, narożników, roślinności i bezpiecznej przestrzeni interfejsu."
      ><EnvironmentShowcase
    /></GallerySection>
    <GallerySection
      id="comparison"
      number="11"
      title="Cztery odsłony jednego świata"
      description="Te same komponenty i dane w każdej skórce. Podglądy nie zmieniają zapisanych preferencji."
    >
      <AppearanceComparison />
    </GallerySection>
    <GallerySection
      id="navigation"
      number="12"
      title="Drogi przez nasz świat"
      description="Komponenty nawigacji etapu 01B. Widok gościa i fikcyjnego użytkownika, bez prawdziwego logowania."
      ><NavigationShowcase
    /></GallerySection>
    <GallerySection
      id="home-landscapes"
      number="13"
      title="Krajobrazy gamingowe"
      description="Dwa zatwierdzone oryginały etapu 01C. Baner dobiera je do skórki i rozwiązanego motywu; stare krajobrazy pozostają w skórce przygodowej."
    >
      <div class="grid gap-5 md:grid-cols-2">
        <figure v-for="asset in assetGroups.gamingBackgrounds" :key="asset">
          <AssetImage :asset="asset" :size="1404" sizes="(min-width: 768px) 50vw, 100vw" />
          <figcaption class="mt-3 text-sm">{{ getAsset(asset).alt }}</figcaption>
        </figure>
      </div>
    </GallerySection>
    <p class="text-sm text-secondary">
      Warsztat systemu wizualnego, layoutu i strony głównej. Stany strony głównej są dostępne w
      narzędziach deweloperskich powyżej oraz w Ustawieniach.
    </p>
  </div>
  <BaseModal v-model="modal" title="Przykładowe okno"
    ><p class="mb-5 text-secondary">
      To tylko demonstracja komponentu. Escape zamyka okno, a fokus wraca do przycisku, który je
      otworzył.
    </p>
    <label class="mb-5 grid gap-2 text-sm"
      >Przykładowe pole<input placeholder="Wpisz kilka słów" /></label
    ><BaseButton @click="modal = false">Zamknij demonstrację</BaseButton></BaseModal
  >
</template>

<style scoped lang="scss">
.gallery-index a {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  min-height: 44px;
  padding: 0.5rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
  background: var(--surface);
  color: var(--text-primary);
  font-size: 0.75rem;
  text-decoration: none;
  span {
    color: var(--text-muted);
    font-variant-numeric: tabular-nums;
  }
  &:hover {
    border-color: var(--primary);
  }
}
.appearance-summary {
  padding: 1.25rem;
  border-radius: var(--radius-card);
  background: var(--gradient-accent);
}
.palette-cell {
  font-size: 0.7rem;
  font-weight: 650;
}
.palette-swatch {
  display: block;
  height: 3rem;
  margin-bottom: 0.5rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
}
.character-card {
  display: grid;
  justify-items: center;
  align-content: start;
  text-align: center;
}
.item-example {
  width: 7rem;
  display: grid;
  justify-items: center;
}
.award-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 8.5rem), 1fr));
  gap: 1.25rem;
  figure {
    min-width: 0;
    display: grid;
    justify-items: center;
    align-content: end;
    gap: 0.5rem;
  }
  figcaption {
    font-size: 0.75rem;
    text-align: center;
    color: var(--text-secondary);
  }
}
.gallery-intro :deep(h1) {
  font-weight: var(--heading-emphasis);
}
</style>

<style scoped lang="scss">
.character-card :deep(img) {
  filter: drop-shadow(var(--art-shadow));
}
.item-example {
  background: var(--art-halo);
}
.award-grid figure {
  background: var(--art-halo);
  padding: 0.5rem;
}
.award-grid :deep(img) {
  filter: drop-shadow(var(--art-shadow));
}
</style>

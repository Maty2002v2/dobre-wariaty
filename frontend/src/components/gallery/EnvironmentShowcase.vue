<script setup lang="ts">
import { ref } from 'vue';
import { useThemeStore } from '../../stores/theme';
import EnvironmentDecorations from '../environment/EnvironmentDecorations.vue';
import MascotImage from '../portal/MascotImage.vue';
import BaseCard from '../BaseCard.vue';
import BaseButton from '../BaseButton.vue';
import BaseModal from '../BaseModal.vue';
import BaseBadge from '../BaseBadge.vue';
import PointsAmount from '../portal/PointsAmount.vue';
const appearance = useThemeStore();
const decorations = ref(true);
const character = ref(false);
const modal = ref(false);
const actionCount = ref(0);
</script>
<template>
  <div class="mb-5 flex flex-wrap items-center gap-4">
    <label class="flex items-center gap-2"
      ><input v-model="decorations" type="checkbox" />Pokaż dekoracje</label
    ><BaseButton
      variant="secondary"
      :disabled="appearance.skin !== 'adventure' || !decorations"
      @click="character = !character"
      >{{ character ? 'Ukryj maskotkę za skałą' : 'Pokaż maskotkę za skałą' }}</BaseButton
    ><BaseButton
      variant="ghost"
      @click="appearance.setPreference(appearance.resolved === 'light' ? 'dark' : 'light')"
      >Przełącz dzień / noc</BaseButton
    >
  </div>
  <EnvironmentDecorations
    :skin="appearance.skin"
    :theme="appearance.resolved"
    :decorations="decorations"
  >
    <template #character
      ><div class="demo-character" :class="{ 'is-revealed': character }">
        <MascotImage :size="180" decorative /></div
    ></template>
    <div class="grid gap-4 sm:grid-cols-2">
      <BaseCard
        ><BaseBadge>Przestrzeń demonstracyjna</BaseBadge>
        <h3 class="my-3 text-xl font-bold">Miejsce na wspólną przygodę</h3>
        <p class="mb-4 text-sm text-secondary">
          Otoczenie pozostaje poza bezpiecznym obszarem treści.
        </p>
        <BaseButton @click="actionCount++">Test kliknięcia: {{ actionCount }}</BaseButton></BaseCard
      ><BaseCard variant="reward"
        ><p class="eyebrow-label">Przykładowe dane</p>
        <h3 class="my-3 text-xl font-bold">Każdy krok ma znaczenie</h3>
        <PointsAmount :amount="1420" :size="44" />
        <div class="mt-4">
          <BaseButton variant="gold" @click="modal = true">Otwórz okno nad otoczeniem</BaseButton>
        </div></BaseCard
      >
    </div>
  </EnvironmentDecorations>
  <p class="mt-4 text-sm text-secondary">
    Demonstracja warstw, nie finalna animacja postaci. Narożniki zachowują wspólne płótna dzień/noc;
    drobne różnice kształtów pochodzą z zatwierdzonych ilustracji. W skórce gamingowej otoczenie
    tworzą efekty CSS.
  </p>
  <BaseModal v-model="modal" title="Interfejs ponad otoczeniem"
    ><p class="mb-5">
      To test warstw. Dekoracje nie zasłaniają okna i nie przechwytują interakcji.
    </p>
    <BaseButton @click="modal = false">Zamknij podgląd</BaseButton></BaseModal
  >
</template>
<style scoped lang="scss">
.demo-character {
  position: absolute;
  width: 45%;
  bottom: 10%;
  left: 18%;
  transform: translateY(60%);
  opacity: 0;
  transition:
    transform var(--transition-environment),
    opacity var(--transition-environment);
  &.is-revealed {
    transform: translateY(-18%);
    opacity: 1;
  }
  :deep(img) {
    width: 100% !important;
  }
}
</style>

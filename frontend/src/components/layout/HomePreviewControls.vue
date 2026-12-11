<script setup lang="ts">
import { ref } from 'vue';
import { useDemoPreviewStore } from '../../stores/demo-preview';
import { homeScenarioLabels, homeSectionLabels, type HomeScenario } from '../../demo/home';
import type { HomeSectionId, SectionStatus } from '../../home/types';
import BaseButton from '../BaseButton.vue';
const preview = useDemoPreviewStore();
const section = ref<HomeSectionId>('ranking');
const status = ref<SectionStatus>('ready');
const ranking = ref<Parameters<typeof preview.rankingVariant>[0]>('standard');
const challenge = ref<Parameters<typeof preview.challengeVariant>[0]>('before');
const charity = ref<Parameters<typeof preview.charityVariant>[0]>('active');
const videoUrl = ref('');
const videoPlatform = ref<'YouTube' | 'TikTok'>('YouTube');
const thumbnail = ref(true);
</script>
<template>
  <details v-if="preview.enabled" class="home-preview-controls">
    <summary>Scenariusze strony głównej — narzędzia deweloperskie</summary>
    <div class="preview-fields grid gap-4">
      <label
        >Scenariusz strony głównej<select
          :value="preview.scenario"
          @change="preview.setScenario(($event.target as HTMLSelectElement).value as HomeScenario)"
        >
          <option v-for="(label, value) in homeScenarioLabels" :key="value" :value="value">
            {{ label }}
          </option>
        </select></label
      >
      <BaseButton variant="secondary" @click="preview.resetScenario"
        >Zresetuj bieżący scenariusz</BaseButton
      >
      <p>
        Wybór scenariusza resetuje fikcyjne dane. Odbiór nagrody zmienia tylko stan w pamięci
        aplikacji. Odświeżenie odtwarza parametry adresu. Wybierz powyżej użytkownika, aby sprawdzić
        stany osobiste.
      </p>
      <fieldset>
        <legend>Niezależne stany sekcji</legend>
        <label
          >Sekcja<select v-model="section">
            <option v-for="(label, value) in homeSectionLabels" :key="value" :value="value">
              {{ label }}
            </option>
          </select></label
        >
        <label
          >Stan danych<select v-model="status">
            <option value="ready">Dostępne dane</option>
            <option value="empty">Brak danych</option>
            <option value="loading">Ładowanie</option>
            <option value="error">Błąd</option>
          </select></label
        >
        <BaseButton variant="secondary" @click="preview.setSectionStatus(section, status)"
          >Zastosuj stan sekcji</BaseButton
        >
      </fieldset>
      <fieldset>
        <legend>Przypadki danych częściowych</legend>
        <label
          >Wariant rankingu<select v-model="ranking" @change="preview.rankingVariant(ranking)">
            <option value="standard">TOP 3 i własna pozycja poza nim</option>
            <option value="one">Jedna osoba</option>
            <option value="two">Dwie osoby</option>
            <option value="top">Własny użytkownik w TOP 3</option>
            <option value="unranked">Bez własnej pozycji</option>
          </select></label
        >
        <label
          >Wariant wyzwania<select
            v-model="challenge"
            @change="preview.challengeVariant(challenge)"
          >
            <option value="not-started">Przed rozpoczęciem wyzwania</option>
            <option value="before">Przed dzisiejszym treningiem</option>
            <option value="partial">Częściowo wykonany</option>
            <option value="complete">Wykonany</option>
            <option value="unknown">Wykonanie nieznane</option>
          </select></label
        >
        <label
          >Wariant pomagania<select v-model="charity" @change="preview.charityVariant(charity)">
            <option value="active">Aktywna inicjatywa</option>
            <option value="completed">Cel osiągnięty</option>
            <option value="closed">Zakończona przed celem</option>
            <option value="no-goal">Bez celu finansowego</option>
            <option value="exceeded">125% celu</option>
          </select></label
        >
      </fieldset>
      <fieldset>
        <legend>Materiał z opcjonalnym adresem</legend>
        <label
          >Platforma materiału<select v-model="videoPlatform">
            <option>YouTube</option>
            <option>TikTok</option>
          </select></label
        >
        <label
          >Adres materiału<input
            v-model="videoUrl"
            type="url"
            placeholder="Wklej adres zatwierdzonego materiału"
        /></label>
        <label class="thumbnail-option"
          ><input v-model="thumbnail" type="checkbox" />Pokaż ilustrację miniatury</label
        >
        <BaseButton
          variant="secondary"
          @click="preview.configureVideo(videoUrl, thumbnail, videoPlatform)"
          >Zastosuj podgląd filmu</BaseButton
        >
        <p>Bez pobierania danych platformy. Pusty lub niedozwolony adres nie tworzy odnośnika.</p>
      </fieldset>
    </div>
  </details>
</template>
<style scoped>
summary {
  min-height: 44px;
  padding: 0.75rem 0;
  cursor: pointer;
  font-weight: 700;
  font-size: 0.8rem;
}
.preview-fields {
  padding-top: 1rem;
}
label,
fieldset {
  display: grid;
  gap: 0.6rem;
  min-width: 0;
}
fieldset {
  padding: 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-control);
}
legend {
  font-size: 0.8rem;
  font-weight: 750;
  padding: 0 0.3rem;
}
label {
  font-size: 0.8rem;
}
p {
  color: var(--text-secondary);
  font-size: 0.75rem;
}
input,
select {
  width: 100%;
  min-width: 0;
}
.thumbnail-option {
  display: flex;
  align-items: center;
  min-height: 44px;
}
.thumbnail-option input {
  width: auto;
}
</style>

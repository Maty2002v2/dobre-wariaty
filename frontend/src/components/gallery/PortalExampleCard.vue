<script setup lang="ts">
import BaseCard from '../BaseCard.vue';
import { demoActivity } from '../../demo/fixtures';
import ItemImage from '../portal/ItemImage.vue';
withDefaults(defineProps<{ kind: 'challenge' | 'streak' | 'reward'; headingTag?: 'h2' | 'h3' }>(), {
  headingTag: 'h3',
});
</script>
<template>
  <BaseCard
    :variant="kind === 'reward' ? 'reward' : 'highlighted'"
    class="example-card"
    :class="`example-card--${kind}`"
    :data-example="kind"
  >
    <template v-if="kind === 'challenge'">
      <p class="eyebrow-label">Wspólna droga · demo</p>
      <component :is="headingTag" class="example-title">Wyzwanie TJM</component>
      <div class="challenge-day">
        <span>Dzień</span><strong class="number-display">{{ demoActivity.challengeDay }}</strong>
      </div>
      <dl class="challenge-stats">
        <div>
          <dt>Pompki</dt>
          <dd class="number-display">{{ demoActivity.pushups }}</dd>
        </div>
        <div>
          <dt>Podciągnięcia</dt>
          <dd class="number-display">{{ demoActivity.pullups }}</dd>
        </div>
      </dl>
      <p class="example-note">Przykładowe dane, bez ustalonego harmonogramu wyzwania.</p>
    </template>
    <template v-else-if="kind === 'streak'">
      <p class="eyebrow-label">Ogień systematyczności · demo</p>
      <component :is="headingTag" class="example-title">Aktywna seria</component>
      <div class="example-art example-art--flame"><ItemImage variant="flame" :size="128" /></div>
      <p class="streak-count">
        <strong class="number-display">{{ demoActivity.streakDays }}</strong><span
          >dni z rzędu</span
        >
      </p>
      <p class="example-note">Przykład wyglądu aktywnej serii. Bez naliczania dni.</p>
    </template>
    <template v-else>
      <p class="eyebrow-label">Przykładowa nagroda</p>
      <component :is="headingTag" class="example-title">Tarcza serii</component>
      <div class="example-art"><ItemImage variant="shield" :size="152" /></div>
      <p class="reward-caption">Przedmiot społeczności</p>
      <p class="example-note">Cena do ustalenia. Prezentacja bez zakupu i ekwipunku.</p>
    </template>
  </BaseCard>
</template>
<style scoped lang="scss">
.example-card {
  display: flex;
  flex-direction: column;
}
.example-title {
  margin: 0.75rem 0 1rem;
  font-size: 1.4rem;
  font-weight: 800;
}
.example-note {
  margin-top: auto;
  padding-top: 1rem;
  font-size: 0.75rem;
  color: var(--text-secondary);
}
.challenge-day {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-bottom: 1.25rem;
  span {
    color: var(--text-secondary);
    font-size: 1.15rem;
  }
  strong {
    font-size: 4.25rem;
    line-height: 1.1;
    color: var(--primary);
    letter-spacing: -0.07em;
  }
}
.challenge-stats {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
  div {
    padding: 0.75rem;
    background: var(--surface-elevated);
    border: 1px solid var(--stat-border);
    border-radius: var(--stat-radius);
    box-shadow: var(--stat-shadow);
  }
  dt {
    font-size: 0.75rem;
    color: var(--text-secondary);
  }
  dd {
    margin-top: 0.25rem;
    font-size: 1.75rem;
    line-height: 1.25;
  }
}
.example-art {
  display: grid;
  place-items: center;
  padding: 0.5rem;
  background: var(--art-halo);
  :deep(img) {
    filter: drop-shadow(var(--art-shadow));
  }
  &--flame {
    background: radial-gradient(ellipse, var(--streak-light), transparent 68%);
  }
}
.example-card--streak {
  border-color: var(--reward-border);
  background:
    radial-gradient(ellipse at 50% 30%, var(--streak-light), transparent 60%), var(--surface);
}
.streak-count {
  display: flex;
  align-items: baseline;
  justify-content: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.25rem;
  strong {
    font-size: 3rem;
    line-height: 1.2;
  }
  span {
    color: var(--text-secondary);
    font-size: 0.85rem;
  }
}
.reward-caption {
  text-align: center;
  margin-top: 0.75rem;
  font-weight: 750;
  color: var(--accent);
}
</style>

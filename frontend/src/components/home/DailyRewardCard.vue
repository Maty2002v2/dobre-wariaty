<script setup lang="ts">
import { computed } from 'vue';
import { useDemoPreviewStore } from '../../stores/demo-preview';
import { usePortalUiStore } from '../../stores/portal-ui';
import BaseButton from '../BaseButton.vue';
import CurrencyIcon from '../portal/CurrencyIcon.vue';
const preview = useDemoPreviewStore();
const ui = usePortalUiStore();
const description = computed(
  () =>
    ({
      returning: 'Mały krok, który buduje systematyczność.',
      new: 'Pierwszy krok jest przed Tobą. Zaczynamy spokojnie!',
      broken: 'Możesz zacząć ponownie. Każdy nowy dzień ma znaczenie.',
      protected: 'Twoja przykładowa seria pozostaje ochroniona.',
    })[preview.reward.context],
);
</script>
<template>
  <section
    class="daily-reward"
    data-home-section="reward"
    aria-labelledby="daily-reward-title"
    :aria-busy="preview.member && preview.reward.status === 'loading'"
  >
    <h2 id="daily-reward-title">Codzienna nagroda</h2>
    <template v-if="preview.member">
      <div class="reward-line">
        <CurrencyIcon :size="56" decorative eager />
        <div>
          <strong>+{{ preview.reward.amount }} PS</strong>
          <p>{{ description }}</p>
        </div>
      </div>
      <BaseButton
        :variant="preview.reward.status === 'claimed' ? 'secondary' : 'gold'"
        class="reward-button"
        :loading="preview.reward.status === 'loading'"
        :disabled="preview.reward.status === 'loading' || preview.reward.status === 'claimed'"
        @click="preview.claimReward"
      >
        {{
          preview.reward.status === 'claimed'
            ? 'Nagroda odebrana'
            : preview.reward.status === 'error'
              ? 'Ponów odbiór — demo'
              : preview.reward.status === 'loading'
                ? 'Sprawdzanie nagrody…'
                : 'Odbierz Punkty Stylu'
        }}
      </BaseButton>
      <p class="reward-feedback" role="status" aria-live="polite" aria-atomic="true">
        {{
          preview.reward.status === 'claimed'
            ? `Odebrano +${preview.reward.amount} PS w demonstracji. Dzisiejsza aktywność potwierdzona.`
            : preview.reward.status === 'error'
              ? 'Nie potwierdzono przyznania nagrody. Saldo i seria pozostały bez zmian. Spróbuj ponownie.'
              : preview.reward.status === 'loading'
                ? 'Czekamy na potwierdzenie. Odbiór jest chwilowo niedostępny.'
                : 'Nagroda dostępna · wyłącznie demonstracja'
        }}
      </p>
    </template>
    <template v-else>
      <div class="reward-line">
        <CurrencyIcon :size="48" decorative eager />
        <p>Punkty Stylu będą towarzyszyć Twojej aktywności w społeczności.</p>
      </div>
      <BaseButton
        variant="gold"
        class="reward-button"
        @click="ui.invite('odbierania Punktów Stylu')"
        >Dołącz po swoje PS</BaseButton
      >
      <p class="reward-feedback">Konta i odbiór punktów są w przygotowaniu.</p>
    </template>
  </section>
</template>
<style scoped>
h2 {
  font-size: 1.12rem;
  font-weight: 800;
}
.daily-reward {
  min-width: 0;
}
.reward-line {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin: 0.8rem 0;
}
.reward-line strong {
  font-size: 1.7rem;
  font-weight: 850;
}
.reward-line p {
  color: var(--text-secondary);
  font-size: 0.78rem;
  margin-top: 0.2rem;
}
.reward-button {
  width: 100%;
}
.reward-feedback {
  color: var(--text-secondary);
  font-size: 0.68rem;
  margin-top: 0.65rem;
}
</style>

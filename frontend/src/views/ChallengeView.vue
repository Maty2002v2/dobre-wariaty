<script setup lang="ts">
import { computed, ref } from 'vue';
import { useCommunityStore } from '../stores/community';
import { addDays, dateLabel } from '../community/calendar';
import { lifecycleLabels, nextIncrease } from '../community/lifecycle';
import { formatNumber } from '../home/presentation';
import BaseCard from '../components/BaseCard.vue';
import AssetImage from '../components/portal/AssetImage.vue';
import DataState from '../components/community/DataState.vue';
import ChallengeCalendar from '../components/community/ChallengeCalendar.vue';
import TrainingDayDetails from '../components/community/TrainingDayDetails.vue';
import ChallengeSimulator from '../components/community/ChallengeSimulator.vue';
import ChallengeMilestones from '../components/community/ChallengeMilestones.vue';
import ExerciseTile from '../components/community/ExerciseTile.vue';
const store = useCommunityStore();
const challenge = computed(() => store.state.challenge);
const ended = computed(() => store.lifecycle?.phase === 'ended');
const selected = ref(store.lifecycle?.endDate ?? challenge.value.today);
const next = computed(() => nextIncrease(store.stats?.days ?? 1));
</script>
<template>
  <div class="community-page challenge-journey" data-testid="challenge-page">
    <BaseCard variant="highlighted" class="challenge-hero" :class="{ 'challenge-finished': ended }">
      <div class="challenge-hero-copy">
        <p class="eyebrow-label">Jedno wyzwanie · jedna historia</p>
        <h1 tabindex="-1">Wyzwanie TJM</h1>
        <p class="journey-tagline">
          {{ ended ? 'To była wielka przygoda.' : 'Od jednego powtórzenia do czegoś wielkiego.' }}
        </p>
        <p v-if="store.lifecycle" class="lifecycle-status" data-testid="lifecycle-status">
          {{ lifecycleLabels[store.lifecycle.phase] }}
        </p>
        <p v-if="store.enabled" class="muted">
          Start: {{ dateLabel(challenge.start)
          }}<span v-if="store.lifecycle?.endDate">
            · Koniec: {{ dateLabel(store.lifecycle.endDate) }}</span
          >
        </p>
      </div>
      <div v-if="store.stats && store.stats.days" class="journey-day">
        <AssetImage v-if="ended" asset="trophy-gold" :size="100" decorative /><span>{{
          ended ? 'Zakończone w dniu' : 'Dzień'
        }}</span
        ><strong>{{ formatNumber(store.stats.days) }}</strong>
      </div>
      <p class="journey-rule">
        Każdego dnia pełny cel obu ćwiczeń. Potwierdzony niepełny dzień kończy wyzwanie — bez
        restartu.
      </p>
      <p v-if="store.enabled" class="demo-note">
        Dane demonstracyjne · zegar: {{ dateLabel(challenge.today) }}. Rzeczywisty start pozostaje
        do ustalenia.
      </p>
      <RouterLink v-if="store.enabled" class="workshop-link" :to="{ name: 'challenge-admin' }"
        >Warsztat administratora DEV</RouterLink
      >
    </BaseCard>
    <DataState :status="store.challengeStatus" @retry="store.challengeStatus = 'ready'">
      <template v-if="store.today && store.stats && store.lifecycle">
        <BaseCard
          v-if="!ended && store.stats.days > 0"
          variant="elevated"
          data-testid="today-training"
        >
          <div class="section-heading">
            <h2>Dzisiejszy trening</h2>
            <span class="muted"
              >Dzień {{ formatNumber(store.stats.days) }} · {{ dateLabel(challenge.today) }}</span
            >
          </div>
          <div class="exercise-grid">
            <ExerciseTile
              exercise="pushups"
              :done="store.today.record?.pushups"
              :goal="store.today.goal"
            /><ExerciseTile
              exercise="pullups"
              :done="store.today.record?.pullups"
              :goal="store.today.goal"
            />
          </div>
          <p class="next-increase">
            Kolejny krok za <strong>{{ next.inDays }} dni</strong> · dzień {{ next.day }} ({{
              dateLabel(addDays(challenge.start, next.day - 1))
            }}) · cel <strong>{{ next.goal }} / {{ next.goal }}</strong>
          </p>
          <p v-if="store.lifecycle.phase === 'pending'" class="demo-note">
            Dalszy przebieg wymaga potwierdzenia wcześniejszych wyników. Harmonogram kalendarzowy
            nie jest wstrzymany.
          </p>
        </BaseCard>
        <BaseCard v-if="ended" class="ending-summary" data-testid="ending-summary">
          <h2>Pamiątka wspólnej drogi</h2>
          <p>
            Potwierdzony niepełny cel: {{ store.lifecycle.reason }}. Ostatni obowiązujący cel:
            <strong>{{ store.lifecycle.goal }} / {{ store.lifecycle.goal }}</strong
            >.
          </p>
          <p v-if="store.lifecycle.completeHistory">
            Potwierdzony ciąg zaliczonych dni od startu:
            <strong>{{ store.lifecycle.confirmedRun }}</strong>.
          </p>
          <p v-else>
            Historia nie jest kompletna. Potwierdzony ciąg od startu:
            {{ store.lifecycle.confirmedRun }} dni. Uzupełnienie wcześniejszych wyników może
            skorygować datę zakończenia i sumy.
          </p>
          <p class="muted">
            Historia i materiały pozostają dostępne. Nie ma kolejnej edycji ani restartu.
          </p>
        </BaseCard>
        <BaseCard id="statystyki" class="journey-totals">
          <h2>Droga od początku</h2>
          <dl class="journey-stats">
            <div>
              <dt>{{ ended ? 'Czas trwania wyzwania' : 'Dni od rozpoczęcia' }}</dt>
              <dd>{{ formatNumber(store.stats.days) }} <small>dni</small></dd>
            </div>
            <div>
              <dt>Wykonane pompki</dt>
              <dd>{{ formatNumber(store.stats.pushups) }}</dd>
            </div>
            <div>
              <dt>Wykonane podciągnięcia</dt>
              <dd>{{ formatNumber(store.stats.pullups) }}</dd>
            </div>
          </dl>
          <p
            v-if="
              !store.lifecycle.completeHistory ||
              (!ended &&
                store.stats.days > 0 &&
                (store.today.record?.pushups === undefined ||
                  store.today.record?.pullups === undefined))
            "
            class="muted"
          >
            Sumy obejmują tylko znane wyniki{{ ended ? ' do dnia zakończenia włącznie' : '' }}. Brak
            danych nie oznacza zera.
          </p>
        </BaseCard>
        <div class="challenge-history-layout">
          <BaseCard class="calendar-card"
            ><ChallengeCalendar
              :challenge="challenge"
              :selected="selected"
              @select="selected = $event" /><TrainingDayDetails
              :challenge="challenge"
              :date="selected"
              :publications="store.state.publications"
          /></BaseCard>
          <BaseCard class="milestones-card"
            ><ChallengeMilestones :challenge="challenge"
          /></BaseCard>
        </div>
      </template>
    </DataState>
    <BaseCard class="journey-disclosure"
      ><details data-testid="simulator-disclosure">
        <summary>Jak daleko mogę zajść?</summary>
        <p v-if="ended" class="demo-note">
          Hipotetyczny przebieg pierwotnego planu. Wyzwanie pozostaje zakończone.
        </p>
        <ChallengeSimulator :start="store.enabled ? challenge.start : undefined" /></details
    ></BaseCard>
    <BaseCard class="journey-disclosure"
      ><details data-testid="rules-disclosure">
        <summary>Zasady wyzwania</summary>
        <p>
          To jedno niepowtarzalne przedsięwzięcie. Start od 1 pompki i 1 podciągnięcia; co 14 dni
          kalendarzowych cel obu ćwiczeń wzrasta o 1. Dni liczymy według Europe/Warsaw.
        </p>
        <p>
          Pełny cel obu ćwiczeń musi zostać wykonany każdego dnia. Potwierdzony brak pełnej
          realizacji zakończonego dnia kończy wyzwanie. Nadwyżka jednego ćwiczenia nie zastępuje
          drugiego i nie przechodzi na kolejne dni.
        </p>
        <p>
          Nie ma przerw, zamrożenia progresji, nadrabiania, restartu ani kolejnych edycji. Bieżący
          dzień pozostaje w trakcie, dopóki trwa. Brakujące dane wymagają potwierdzenia i nie są
          dowodem niewykonania.
        </p>
        <p>
          Portal dokumentuje fakty. Nie zachęca do treningu w chorobie, przy kontuzji ani kosztem
          zdrowia. Symulator jest matematyką, nie zaleceniem treningowym.
        </p>
      </details></BaseCard
    >
  </div>
</template>

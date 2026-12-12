<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useCommunityStore } from '../stores/community';
import { correctionImpact, lifecycleLabels } from '../community/lifecycle';
import BaseModal from '../components/BaseModal.vue';
import { dayNumber, trainingDay, target, type Result } from '../community/challenge';
import { publicationKey, syncLabels, auditLabels } from '../community/sync';
import { syncScenarios, type SyncScenario } from '../community/fixtures';
import BaseCard from '../components/BaseCard.vue';
import BaseButton from '../components/BaseButton.vue';
import TrainingDayDetails from '../components/community/TrainingDayDetails.vue';
const store = useCommunityStore();
const date = ref(store.state.challenge.today);
const day = computed(() =>
  dayNumber(store.state.challenge.start, date.value || store.state.challenge.today),
);
const pushups = ref<number | string>(''),
  pullups = ref<number | string>(''),
  note = ref(''),
  reason = ref('');
const message = ref(''),
  scenario = ref<SyncScenario>('full');
const confirmationOpen = ref(false);
const confirmationReason = ref('');
const pending = ref<{ day: number; result: Result; note: string; key?: string }>();
const impact = computed(() =>
  pending.value
    ? correctionImpact(store.state.challenge, pending.value.day, pending.value.result)
    : undefined,
);
function requestSave(result: Result, key?: string) {
  const selectedDay = key
    ? store.state.publications.find((p) => publicationKey(p) === key)?.candidateDay
    : day.value;
  if (!selectedDay) return;
  pending.value = {
    day: selectedDay,
    result: { ...result },
    note: key ? (store.state.challenge.records[selectedDay]?.note ?? '') : note.value,
    ...(key ? { key } : {}),
  };
  if (impact.value?.requiresConfirmation) {
    confirmationReason.value = reason.value;
    confirmationOpen.value = true;
  } else applySave(false, reason.value);
}
function applySave(confirmed: boolean, explanation: string) {
  const action = pending.value;
  if (!action || (confirmed && !explanation.trim())) return;
  const ok = action.key
    ? store.resolve(action.key, 'candidate', confirmed, explanation)
    : store.save(action.day, action.result, action.note, explanation, confirmed);
  message.value = ok
    ? 'Zapisano wynik demonstracyjny.'
    : 'Nie zapisano. Sprawdź liczby, datę i wymagane potwierdzenie zmiany zakończenia.';
  if (ok) {
    confirmationOpen.value = false;
    pending.value = undefined;
    load();
  }
}
function resolve(key: string, choice: 'keep' | 'candidate') {
  const publication = store.state.publications.find((p) => publicationKey(p) === key);
  if (choice === 'keep') {
    store.resolve(key, choice);
    load();
  } else if (publication?.candidate) requestSave(publication.candidate, key);
}
const validDay = computed(
  () =>
    !!date.value &&
    day.value > 0 &&
    date.value <= store.state.challenge.today &&
    (!store.lifecycle?.endDay ||
      day.value <= store.lifecycle.endDay ||
      !!store.state.challenge.records[day.value]),
);
function load() {
  const r = store.state.challenge.records[day.value];
  pushups.value = r?.pushups ?? '';
  pullups.value = r?.pullups ?? '';
  note.value = r?.note ?? '';
}
watch(day, load, { immediate: true });
function save() {
  if (pushups.value === '' || pullups.value === '') {
    message.value = 'Podaj obie liczby. Brak wyniku nie oznacza zera.';
    return;
  }
  requestSave({ pushups: Number(pushups.value), pullups: Number(pullups.value) });
}
function complete() {
  const previous = store.state.challenge.records[day.value];
  requestSave({
    pushups: Math.max(target(day.value), previous?.pushups ?? 0),
    pullups: Math.max(target(day.value), previous?.pullups ?? 0),
  });
}

function sync() {
  store.synchronize(scenario.value);
  message.value = 'Symulacja zakończona. Sprawdź status publikacji.';
  load();
}
const source = computed(() =>
  validDay.value ? trainingDay(store.state.challenge, date.value).record?.source : undefined,
);
</script>
<template>
  <div v-if="store.enabled" class="community-page" data-testid="challenge-admin">
    <BaseCard
      ><p class="eyebrow-label">Wyłącznie DEV · osobna rola demonstracyjna</p>
      <h1 tabindex="-1">Warsztat Wyzwania TJM</h1>
      <p>
        To symulator administratora, niezależny od konta Wariat01. Nie łączy się z platformami ani
        bazą.
      </p>
      <RouterLink :to="{ name: 'challenge' }">← Publiczne wyzwanie</RouterLink>
      <div class="mt-4">
        <BaseButton v-if="!store.admin" @click="store.setAdmin(true)"
          >Włącz demonstrację administratora</BaseButton
        ><BaseButton v-else variant="secondary" @click="store.setAdmin(false)"
          >Zakończ demonstrację administratora</BaseButton
        >
      </div></BaseCard
    >
    <template v-if="store.admin"
      ><BaseCard
        ><h2>Wynik dnia</h2>
        <label
          >Data treningu<input
            v-model="date"
            type="date"
            :min="store.state.challenge.start"
            :max="store.state.challenge.today"
        /></label>
        <p v-if="validDay">
          Dzień {{ day }} · Źródło:
          {{
            source === 'manual'
              ? 'ręczne potwierdzenie'
              : source === 'sync'
                ? 'synchronizacja'
                : source === 'fixture'
                  ? 'przykładowy zapis'
                  : 'brak zapisu'
          }}
        </p>
        <p v-else role="alert">
          Wybierz dzień od startu do dzisiaj. Po zakończeniu można korygować tylko zachowane zapisy;
          nie tworzymy kolejnych treningów.
        </p>
        <p class="lifecycle-warning">
          Niepełny wynik zakończonego dnia kończy wyzwanie. Brak danych nie jest zerem. Korekta
          zmieniająca zakończenie wymaga potwierdzenia i przyczyny.
        </p>
        <p v-if="store.lifecycle">
          Stan: <strong>{{ lifecycleLabels[store.lifecycle.phase] }}</strong><span
            v-if="store.lifecycle.endDate"
          >
            · {{ store.lifecycle.endDate }} · dzień {{ store.lifecycle.endDay }}</span
          >
        </p>
        <p v-if="store.lifecycle?.excludedDays.length" class="demo-note">
          Zachowano {{ store.lifecycle.excludedDays.length }} późniejszych zapisów poza
          statystykami: dni {{ store.lifecycle.excludedDays.slice(0, 25).join(', ')
          }}{{ store.lifecycle.excludedDays.length > 25 ? '…' : '' }}. Można je odczytać przez wybór
          daty. Nie zostały usunięte.
        </p>
        <form @submit.prevent="save">
          <div class="form-row">
            <label
              >Pompki wykonane<input
                v-model="pushups"
                type="number"
                min="0"
                step="1"
                required /></label
            ><label
              >Podciągnięcia wykonane<input
                v-model="pullups"
                type="number"
                min="0"
                step="1"
                required
            /></label>
          </div>
          <label>Notatka publiczna<textarea v-model="note" maxlength="1000" rows="2" /></label
          ><label>Przyczyna korekty (tylko audyt)<input v-model="reason" maxlength="500" /></label>
          <div class="button-row">
            <BaseButton :disabled="!validDay" type="submit">Zapisz całkowity wynik</BaseButton
            ><BaseButton :disabled="!validDay" variant="gold" @click="complete"
              >Zalicz pełny cel</BaseButton
            ><BaseButton
              :disabled="!validDay"
              variant="secondary"
              @click="
                pushups = 0;
                pullups = 0;
                save();
              "
              >Zapisz 0 / 0</BaseButton
            >
          </div>
        </form>
        <p role="status">{{ message }}</p>
        <TrainingDayDetails
          v-if="date"
          :challenge="store.state.challenge"
          :date="date"
          :publications="store.state.publications"
      /></BaseCard>
      <BaseCard id="synchronizacja"
        ><h2>Publikacje i synchronizacja</h2>
        <p>
          Połączenia: YouTube — symulator lokalny · TikTok — symulator lokalny. Brak OAuth, tokenów
          i żądań API.
        </p>
        <div class="form-row">
          <label
            >Scenariusz synchronizacji<select v-model="scenario">
              <option v-for="(label, key) in syncScenarios" :key="key" :value="key">
                {{ label }}
              </option>
            </select></label
          ><BaseButton @click="sync">Symuluj synchronizację</BaseButton>
        </div>
        <p class="muted">
          Najpierw importuj dzień 85, następnie sprawdź duplikat, drugą platformę i konflikt. Dane
          P/U oznaczają cały wynik dnia, nie przyrost.
        </p>
        <ul class="sync-list">
          <li v-for="publication in store.state.publications" :key="publicationKey(publication)">
            <h3>{{ publication.platform }} · {{ publication.id }}</h3>
            <p>
              <strong>{{ syncLabels[publication.status] }}</strong> · {{ publication.reason }}
            </p>
            <p>{{ publication.description }}</p>
            <p v-if="publication.day">Powiązany dzień: {{ publication.day }}</p>
            <p v-if="publication.status === 'conflict' && publication.candidate">
              Propozycja: dzień {{ publication.candidateDay }} ·
              {{ publication.candidate.pushups }} pompek /
              {{ publication.candidate.pullups }} podciągnięć.
            </p>
            <div
              v-if="publication.status === 'conflict' && publication.candidate"
              class="button-row"
            >
              <BaseButton
                variant="secondary"
                @click="
                  resolve(publicationKey(publication), 'keep');
                  load();
                "
                >Zachowaj zapisany wynik</BaseButton
              ><BaseButton
                @click="
                  resolve(publicationKey(publication), 'candidate');
                  load();
                "
                >Przyjmij wynik publikacji</BaseButton
              >
            </div>
          </li>
        </ul>
        <p v-if="!store.state.publications.length">Brak zaimportowanych publikacji.</p></BaseCard
      >
      <BaseCard
        ><h2>Historia zmian · audyt demonstracyjny</h2>
        <p>Autor, przyczyna i poprzednie wersje są dostępne tylko w warsztacie.</p>
        <ol class="audit-list">
          <li v-for="event in [...store.state.audit].reverse().slice(0, 100)" :key="event.id">
            <strong>{{ event.id }} · dzień {{ event.day }} · {{ auditLabels[event.kind] }}</strong>
            <p>
              {{
                event.previous
                  ? `${event.previous.pushups}/${event.previous.pullups}`
                  : 'Brak wyniku'
              }}
              → {{ event.next ? `${event.next.pushups}/${event.next.pullups}` : 'Brak wyniku' }}
            </p>
            <p>{{ event.author }} · {{ event.source }} · {{ event.at }}</p>
            <p v-if="event.lifecycle">
              Cykl życia: {{ lifecycleLabels[event.lifecycle.before.phase] }} (koniec:
              {{ event.lifecycle.before.endDate ?? 'brak' }}) →
              {{ lifecycleLabels[event.lifecycle.after.phase] }} (koniec:
              {{ event.lifecycle.after.endDate ?? 'brak' }}).
              {{
                event.lifecycle.confirmed
                  ? 'Administrator świadomie potwierdził zmianę zakończenia.'
                  : 'Bez zmiany daty zakończenia.'
              }}
            </p>
            <p v-if="event.reason">{{ event.reason }}</p>
          </li>
        </ol>
        <p v-if="!store.state.audit.length">Brak zmian.</p>
        <p v-if="store.state.audit.length > 100">
          Wyświetlono ostatnie 100 z {{ store.state.audit.length }} zdarzeń.
        </p></BaseCard
      ></template
    >
    <BaseModal v-model="confirmationOpen" title="Potwierdź zmianę zakończenia wyzwania">
      <p>
        To korekta zapisu tej samej historii, nie restart ani nowa edycja. Sprawdź rzeczywisty wynik
        przed potwierdzeniem.
      </p>
      <div v-if="impact" class="confirmation-summary">
        <p>
          Przed: {{ lifecycleLabels[impact.before.phase] }} · data końca
          {{ impact.before.endDate ?? 'brak' }}
        </p>
        <p>
          Po: {{ lifecycleLabels[impact.after.phase] }} · data końca
          {{ impact.after.endDate ?? 'brak' }}
        </p>
      </div>
      <form @submit.prevent="applySave(true, confirmationReason)">
        <label
          >Powód potwierdzonej korekty<textarea
            v-model="confirmationReason"
            required
            maxlength="500"
          />
        </label>
        <div class="button-row">
          <BaseButton type="submit" :disabled="!confirmationReason.trim()"
            >Potwierdzam zmianę zakończenia</BaseButton
          ><BaseButton variant="secondary" @click="confirmationOpen = false">Anuluj</BaseButton>
        </div>
      </form>
    </BaseModal>
  </div>
</template>

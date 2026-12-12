<script setup lang="ts">
import { computed, nextTick, ref, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useCommunityStore } from '../stores/community';
import { useDemoPreviewStore } from '../stores/demo-preview';
import { podium, rankingPage } from '../community/ranking';
import { monthLabel } from '../community/calendar';
import BaseCard from '../components/BaseCard.vue';
import BaseButton from '../components/BaseButton.vue';
import RankingPodium from '../components/community/RankingPodium.vue';
import DataState from '../components/community/DataState.vue';
import ListPagination from '../components/community/ListPagination.vue';
import { formatNumber } from '../home/presentation';
const store = useCommunityStore(),
  preview = useDemoPreviewStore();
const route = useRoute(),
  router = useRouter();
const monthly = computed(() => route.query.typ === 'miesieczny');
const month = computed(() =>
  typeof route.query.miesiac === 'string' ? route.query.miesiac : store.month,
);
const search = computed(() => (typeof route.query.szukaj === 'string' ? route.query.szukaj : ''));
const rows = computed(() => store.ranking(monthly.value ? month.value : undefined));
const page = computed(() =>
  rankingPage(rows.value ?? [], search.value, Number(route.query.strona ?? 1)),
);
const leaders = computed(() => podium(rows.value ?? []));
const own = computed(() =>
  preview.member ? rows.value?.find((p) => p.id === preview.user.id) : undefined,
);
const located = ref(false);
const scrollRegion = ref<HTMLElement>();
function query(change: Record<string, string | undefined>) {
  located.value = false;
  void router.replace({ query: { ...route.query, ...change } });
}
function profile(id: string) {
  return {
    name: 'public-profile',
    params: { id },
    query: {
      typ: monthly.value ? 'miesieczny' : undefined,
      miesiac: monthly.value ? month.value : undefined,
      szukaj: search.value || undefined,
      strona: String(page.value.page),
      wiersz: id,
    },
  };
}
async function findMe() {
  const index = rows.value?.findIndex((p) => p.id === preview.user.id) ?? -1;
  if (index < 0) return;
  await router.replace({
    query: {
      ...route.query,
      szukaj: undefined,
      strona: String(Math.floor(index / 25) + 1),
      wiersz: preview.user.id,
    },
  });
  located.value = true;
  await nextTick();
  const row = document.getElementById(`rank-${preview.user.id}`);
  row?.focus({ preventScroll: true });
  revealRow(preview.user.id);
}
function revealRow(id: string) {
  const row = document.getElementById(`rank-${id}`),
    region = scrollRegion.value;
  if (row && region)
    region.scrollTop +=
      row.getBoundingClientRect().top -
      region.getBoundingClientRect().top -
      region.clientHeight / 2 +
      row.clientHeight / 2;
}
onMounted(() => {
  if (typeof route.query.wiersz === 'string') revealRow(route.query.wiersz);
});
watch(
  () => page.value.page,
  () => {
    if (scrollRegion.value) scrollRegion.value.scrollTop = 0;
  },
);
</script>
<template>
  <div class="community-page" data-testid="ranking-page">
    <BaseCard variant="highlighted">
      <p class="eyebrow-label">Społeczność · wspólna droga</p>
      <h1 tabindex="-1">Ranking społeczności</h1>
      <p>Liczy się to, co zdobywasz. Wydane PS nie obniżają wyniku.</p>
      <p v-if="store.enabled" class="demo-note">
        Dane demonstracyjne · stan na 10 grudnia 2026. To nie są rzeczywiste wyniki.
      </p>
    </BaseCard>
    <BaseCard>
      <div class="form-row">
        <label
          >Rodzaj rankingu<select
            :value="monthly ? 'miesieczny' : 'ogolny'"
            @change="query({ typ: ($event.target as HTMLSelectElement).value, strona: '1' })"
          >
            <option value="ogolny">Ogólny</option>
            <option value="miesieczny">Miesięczny</option>
          </select></label
        >
        <label v-if="monthly"
          >Miesiąc rankingu<select
            :value="month"
            @change="query({ miesiac: ($event.target as HTMLSelectElement).value, strona: '1' })"
          >
            <option :value="store.month">{{ monthLabel(store.month) }} · bieżący</option>
            <option v-for="archive in store.archives" :key="archive.month" :value="archive.month">
              {{ monthLabel(archive.month) }} · zakończony
            </option>
          </select></label
        >
      </div>
      <p class="muted">
        {{
          monthly
            ? month === store.month
              ? 'Bieżący miesiąc · wynik może się zmieniać. Trofea nie zostały jeszcze przyznane.'
              : 'Archiwum · ostateczne wyniki zamkniętego miesiąca i pamiątkowe trofea.'
            : 'Łącznie zdobyte Punkty Stylu od początku konta.'
        }}
      </p>
      <DataState :status="store.rankingStatus" @retry="store.rankingStatus = 'ready'">
        <p v-if="!rows" role="status">Brak danych dla tego miesiąca.</p>
        <template v-else>
          <section aria-labelledby="podium-title">
            <h2 id="podium-title">Czołówka społeczności</h2>
            <RankingPodium :rows="leaders" :profile-link="profile" />
            <p v-if="!leaders.length">Nie ma jeszcze sklasyfikowanych uczestników.</p>
            <p class="muted">
              Remisy dzielą miejsce. Kolejne miejsce może zostać pominięte, np. 1, 2, 2, 4.
            </p>
          </section>
          <aside v-if="preview.member" class="own-summary" aria-label="Twoja pozycja">
            <h2>Twój wynik · {{ preview.user.name }}</h2>
            <p v-if="own">
              <strong>{{ own.position ? `${own.position}. miejsce` : 'Niesklasyfikowany' }}</strong>
              · {{ formatNumber(own.score) }} zdobytych PS
            </p>
            <p v-else>Nie uczestniczyłeś w tym zestawieniu.</p>
            <BaseButton v-if="own" variant="secondary" @click="findMe">Znajdź mnie</BaseButton>
          </aside>
          <div class="form-row">
            <label
              >Szukaj uczestnika<input
                type="search"
                :value="search"
                @input="
                  query({
                    szukaj: ($event.target as HTMLInputElement).value || undefined,
                    strona: '1',
                  })
                " /></label
            ><BaseButton
              v-if="search"
              variant="secondary"
              @click="query({ szukaj: undefined, strona: '1' })"
              >Wyczyść wyszukiwanie</BaseButton
            >
          </div>
          <p aria-live="polite">
            Uczestnicy: {{ rows.length }} · Wyniki wyszukiwania: {{ page.count }}
          </p>
          <p id="ranking-scroll-hint" class="muted">
            Przewiń wyniki w tabeli. Tab przechodzi do profili i dalej do paginacji.
          </p>
          <div
            ref="scrollRegion"
            class="ranking-scroll"
            role="region"
            aria-label="Przewijane wyniki rankingu"
            aria-describedby="ranking-scroll-hint"
            tabindex="0"
          >
            <table class="ranking-list">
              <caption class="visually-hidden">
                Wyniki rankingu
              </caption>
              <thead>
                <tr>
                  <th scope="col" aria-label="Miejsce">Poz.</th>
                  <th scope="col">Uczestnik</th>
                  <th scope="col">Zdobyte PS</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="person in page.rows"
                  :id="`rank-${person.id}`"
                  :key="person.id"
                  :class="{
                    'own-row': person.id === preview.user.id && preview.member,
                    'located-row': located && person.id === preview.user.id,
                  }"
                  tabindex="-1"
                >
                  <td class="rank-number">
                    {{ person.position ? `${person.position}.` : '—'
                    }}<span v-if="!person.position" class="visually-hidden">Niesklasyfikowany</span>
                  </td>
                  <td>
                    <RouterLink :to="profile(person.id)" class="participant-link"
                      ><span class="initial-avatar" aria-hidden="true">{{
                        person.name.slice(0, 2).toUpperCase()
                      }}</span
                      ><span
                        >{{ person.name
                        }}<small v-if="person.id === preview.user.id && preview.member">
                          · Ty</small
                        ></span
                      ></RouterLink
                    >
                  </td>
                  <td class="rank-score">
                    <strong>{{ formatNumber(person.score) }}</strong><span class="visually-hidden">
                      PS</span
                    >
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-if="!page.count" role="status">Brak wyników wyszukiwania.</p>
          <ListPagination
            :page="page.page"
            :pages="page.pages"
            label="Strony rankingu"
            @change="query({ strona: String($event) })"
          />
        </template>
      </DataState>
    </BaseCard>
  </div>
</template>

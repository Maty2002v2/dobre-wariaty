<script setup lang="ts">
import { useCommunityStore } from '../../stores/community';
const store = useCommunityStore();
</script>
<template>
  <fieldset v-if="store.enabled" class="community-preview">
    <legend>Etap 01D.1 · dane demonstracyjne</legend>
    <label
      >Stan danych rankingu<select v-model="store.rankingStatus" aria-label="Stan danych rankingu">
        <option value="ready">Dostępne</option>
        <option value="loading">Ładowanie</option>
        <option value="empty">Brak danych</option>
        <option value="error">Błąd</option>
      </select></label
    ><label
      >Przykład rankingu<select
        aria-label="Przykład rankingu"
        @change="
          store.setRankingCase(
            ($event.target as HTMLSelectElement).value as Parameters<
              typeof store.setRankingCase
            >[0],
          )
        "
      >
        <option value="standard">Standardowy</option>
        <option value="ties">Osiem osób na 1. miejscu</option>
        <option value="one">Jedna osoba</option>
        <option value="two">Dwie osoby</option>
        <option value="empty">Brak uczestników</option>
        <option value="top">Własna pozycja w czołówce</option>
        <option value="unranked">Własny wynik zero</option>
        <option value="milestone-first">Test progów · 1 000 pompek</option>
        <option value="milestone-different">Test progów · 5 000 pompek / 1 000 podciągnięć</option>
        <option value="milestone-high">Test wysokich progów · 5 000 potwierdzonych dni</option>
        <option value="milestone-final">Test końca katalogu · 10 020 potwierdzonych dni</option>
        <option value="long">Długie nazwy i duże liczby</option>
      </select></label
    ><label
      >Stan danych wyzwania<select
        v-model="store.challengeStatus"
        aria-label="Stan danych wyzwania"
      >
        <option value="ready">Dostępne</option>
        <option value="loading">Ładowanie</option>
        <option value="empty">Brak danych</option>
        <option value="error">Błąd</option>
      </select></label
    ><label
      >Przykład wyzwania<select
        aria-label="Przykład wyzwania"
        @change="
          store.setChallengeCase(
            ($event.target as HTMLSelectElement).value as Parameters<
              typeof store.setChallengeCase
            >[0],
          )
        "
      >
        <option value="active">W trakcie · potwierdzona historia</option>
        <option value="pending">Oczekuje na potwierdzenie dnia 85</option>
        <option value="ended">Zakończone · dzień 120</option>
        <option value="ended-zero">Zakończone · wynik 0/0</option>
        <option value="ended-pending">Zakończone · wcześniejsze braki danych</option>
        <option value="unknown">Nieznane wykonanie</option>
        <option value="partial-data">Częściowe dane · znane tylko pompki</option>
        <option value="before">Przed treningiem · 0/0</option>
        <option value="partial">Częściowe wykonanie · 7/4</option>
        <option value="complete">Cel wykonany · 10/10</option>
        <option value="not-started">Przed startem</option>
        <option value="milestone-first">Test progów · 1 000 pompek</option>
        <option value="milestone-different">Test progów · 5 000 pompek / 1 000 podciągnięć</option>
        <option value="milestone-high">Test wysokich progów · 5 000 potwierdzonych dni</option>
        <option value="milestone-final">Test końca katalogu · 10 020 potwierdzonych dni</option>
        <option value="long">Historia ponad 5000 dni</option>
      </select></label
    >
    <p>Zmiana przykładu odtwarza dane odpowiedniej domeny. Odświeżenie resetuje demonstrację.</p>
    <RouterLink :to="{ name: 'challenge-admin' }">Otwórz warsztat administratora DEV</RouterLink>
  </fieldset>
</template>

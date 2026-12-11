<script setup lang="ts">
import { computed, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { usePortalUiStore } from '../../stores/portal-ui';
import { useDemoPreviewStore } from '../../stores/demo-preview';
import { getPage, type PageId } from '../../config/navigation';
import BaseModal from '../BaseModal.vue';
import BaseButton from '../BaseButton.vue';
import NavigationLinks from '../navigation/NavigationLinks.vue';
import NavigationIcon from '../navigation/NavigationIcon.vue';
import PointsAmount from '../portal/PointsAmount.vue';
import StreakIndicator from '../portal/StreakIndicator.vue';
import MascotImage from '../portal/MascotImage.vue';
const ui = usePortalUiStore();
const preview = useDemoPreviewStore();
const titles = {
  menu: 'Nasz świat',
  wallet: 'Twój portfel · demo',
  streak: 'Twoja seria · demo',
  notifications: 'Powiadomienia · demo',
  user: 'Twoja droga · demo',
  join: 'Dobre rzeczy robimy razem',
};
const title = computed(() => (ui.panel ? titles[ui.panel] : 'Podgląd'));
const userLinks: PageId[] = ['profile', 'achievements', 'inventory', 'settings'];
watch(
  () => preview.member,
  () => ui.closePanel(),
);
</script>
<template>
  <BaseModal
    id="portal-overlay"
    :model-value="ui.panel !== null"
    :title="title"
    :placement="ui.panel === 'menu' ? 'drawer' : 'panel'"
    dismiss-on-backdrop
    @update:model-value="!$event && ui.closePanel()"
  >
    <template v-if="ui.panel === 'menu'">
      <nav aria-label="Wysuwane menu"><NavigationLinks @navigate="ui.closePanel" /></nav>
      <div v-if="preview.member" class="panel-links mt-5">
        <p class="eyebrow-label">Dane demonstracyjne</p>
        <RouterLink :to="{ name: 'points' }" @click="ui.closePanel"
          ><PointsAmount :amount="preview.user.points" :size="24" /> · Historia PS</RouterLink
        >
        <RouterLink :to="{ name: 'streak' }" @click="ui.closePanel"
          >{{ preview.user.streakDays }} dni · Szczegóły serii</RouterLink
        >
        <RouterLink :to="{ name: 'notifications' }" @click="ui.closePanel"
          >Powiadomienia</RouterLink
        >
      </div>
      <RouterLink v-else class="panel-link mt-4" :to="{ name: 'login' }" @click="ui.closePanel"
        >Przejdź do logowania</RouterLink
      >
    </template>
    <template v-else-if="ui.panel === 'wallet' && preview.member">
      <p class="eyebrow-label mb-4">Przykładowe saldo</p>
      <div class="text-3xl"><PointsAmount :amount="preview.user.points" :size="52" /></div>
      <p class="my-5 text-sm text-secondary">
        To fikcyjne dane podglądu. Odbiór na stronie głównej zmienia tylko demonstrację; nie
        przyznaje prawdziwych punktów.
      </p>
      <div class="panel-links">
        <RouterLink :to="{ name: 'points' }" @click="ui.closePanel"
          >Historia Punktów Stylu</RouterLink
        ><RouterLink :to="{ name: 'market' }" @click="ui.closePanel">Odwiedź targowisko</RouterLink>
      </div>
    </template>
    <template v-else-if="ui.panel === 'streak' && preview.member">
      <StreakIndicator :days="preview.user.streakDays" />
      <p class="my-5 text-sm text-secondary">
        Przykład aktywnej serii. Bez terminów, naliczania dni i zasad ochrony.
      </p>
      <RouterLink class="panel-link" :to="{ name: 'streak' }" @click="ui.closePanel"
        >Szczegóły serii</RouterLink
      >
    </template>
    <template v-else-if="ui.panel === 'notifications' && preview.member">
      <p class="font-bold">Spokojnie, nic Cię nie ominęło</p>
      <p class="my-4 text-secondary">
        To pusty podgląd. Rzeczywiste powiadomienia pojawią się w kolejnym etapie.
      </p>
      <RouterLink class="panel-link" :to="{ name: 'notifications' }" @click="ui.closePanel"
        >Strona powiadomień</RouterLink
      >
    </template>
    <template v-else-if="ui.panel === 'user' && preview.member">
      <p class="mb-1 text-xl font-bold">{{ preview.user.name }}</p>
      <p class="mb-5 text-sm text-secondary">Fikcyjny użytkownik podglądu</p>
      <nav class="panel-links" aria-label="Menu użytkownika">
        <RouterLink v-for="id in userLinks" :key="id" :to="{ name: id }" @click="ui.closePanel"
          ><NavigationIcon :icon="getPage(id)!.icon" />{{ getPage(id)!.label }}</RouterLink
        >
      </nav>
      <BaseButton class="mt-5" variant="secondary" @click="preview.setMode('guest')"
        >Wyloguj — zakończ podgląd</BaseButton
      >
    </template>
    <template v-else-if="ui.panel === 'join'">
      <div class="flex justify-center"><MascotImage variant="welcome" :size="120" /></div>
      <p class="my-4">Konto będzie potrzebne do {{ ui.joinContext }}.</p>
      <p class="mb-5 text-sm text-secondary">
        Portal jest w budowie. Konta nie są jeszcze dostępne, ale publiczną część możesz poznawać
        już teraz.
      </p>
      <div class="panel-links">
        <RouterLink :to="{ name: 'register' }" @click="ui.closePanel"
          >Dowiedz się o dołączeniu</RouterLink
        ><RouterLink :to="{ name: 'login' }" @click="ui.closePanel">Logowanie</RouterLink>
      </div>
      <BaseButton class="mt-4" variant="ghost" @click="ui.closePanel"
        >Wróć do przeglądania</BaseButton
      >
    </template>
  </BaseModal>
</template>
<style scoped lang="scss">
.panel-links {
  display: grid;
  gap: 0.6rem;
  a {
    display: flex;
    align-items: center;
    gap: 0.7rem;
    min-height: 46px;
    padding: 0.6rem 0.8rem;
    border: 1px solid var(--border);
    border-radius: var(--radius-control);
    text-decoration: none;
    background: var(--surface-elevated);
    font-weight: 650;
  }
}
.panel-link {
  display: flex;
  align-items: center;
  min-height: 44px;
  font-weight: 700;
}
</style>

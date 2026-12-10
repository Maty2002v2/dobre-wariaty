<script setup lang="ts">
import { RouterLink } from 'vue-router';
import DemoPreviewControls from '../layout/DemoPreviewControls.vue';
import PortalHeader from '../layout/PortalHeader.vue';
import PortalPanels from '../layout/PortalPanels.vue';
import NavigationLinks from '../navigation/NavigationLinks.vue';
import MobileNavigation from '../navigation/MobileNavigation.vue';
import BaseCard from '../BaseCard.vue';
const development = import.meta.env.DEV;
</script>
<template>
  <div class="grid gap-5">
    <DemoPreviewControls v-if="development" />
    <PortalHeader />
    <div class="navigation-samples">
      <BaseCard class="expanded-sample"
        ><h3 class="mb-5 text-lg font-bold">Menu rozwinięte</h3>
        <nav aria-label="Przykład pełnego menu"><NavigationLinks /></nav
      ></BaseCard>
      <BaseCard class="compact-sample"
        ><h3 class="mb-5 text-lg font-bold">Same ikony</h3>
        <nav aria-label="Przykład kompaktowego menu" class="compact-nav">
          <NavigationLinks compact /></nav
      ></BaseCard>
    </div>
    <BaseCard
      ><h3 class="mb-4 text-lg font-bold">Mobilne skróty</h3>
      <MobileNavigation preview />
      <p class="mt-5 text-sm text-secondary">
        „Więcej” otwiera rzeczywiste menu wysuwane. Nagłówek korzysta z tych samych paneli portfela,
        serii, powiadomień i użytkownika co portal. Linki prowadzą do właściwych podstron.
      </p></BaseCard
    >
    <div class="flex flex-wrap gap-6">
      <RouterLink to="/">Otwórz pełny layout portalu →</RouterLink
      ><RouterLink to="/design-system/fundament">Sprawdź fundament i połączenie z API →</RouterLink>
    </div>
    <PortalPanels />
  </div>
</template>
<style scoped>
.navigation-samples {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
}
.compact-nav {
  width: 48px;
}
.expanded-sample nav {
  max-width: 240px;
}
</style>

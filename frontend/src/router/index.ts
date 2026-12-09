import { createRouter, createWebHistory } from 'vue-router';
import HomeView from '../views/HomeView.vue';
import NotFoundView from '../views/NotFoundView.vue';
import { brand } from '../config/brand';

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: HomeView, meta: { title: 'W budowie' } },
    {
      path: '/design-system',
      component: () => import('../views/DesignSystemView.vue'),
      meta: { title: 'Galeria systemu wizualnego' },
    },
    { path: '/:pathMatch(.*)*', component: NotFoundView, meta: { title: 'Nie znaleziono strony' } },
  ],
  scrollBehavior: (_to, _from, saved) => saved ?? { top: 0 },
});
router.afterEach((to) => {
  document.title = `${String(to.meta.title)} · ${brand.name}`;
});

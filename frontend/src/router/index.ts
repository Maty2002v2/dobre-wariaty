import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import PortalLayout from '../layouts/PortalLayout.vue';
import AppLayout from '../layouts/AppLayout.vue';
import HomeView from '../views/HomeView.vue';
import NotFoundView from '../views/NotFoundView.vue';
import { brand } from '../config/brand';
import { navigation } from '../config/navigation';

export const portalRoutes: RouteRecordRaw[] = navigation
  .filter((page) => page.id !== 'design-system')
  .map((page) => ({
    path: page.path,
    name: page.id,
    component:
      page.id === 'home'
        ? HomeView
        : page.id === 'settings'
          ? () => import('../views/SettingsView.vue')
          : () => import('../views/PortalPageView.vue'),
    meta: { title: page.label },
  }));
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: PortalLayout,
      children: [
        ...portalRoutes,
        {
          path: '/:pathMatch(.*)*',
          name: 'not-found',
          component: NotFoundView,
          meta: { title: 'Nie znaleziono strony' },
        },
      ],
    },
    {
      path: '/design-system',
      component: AppLayout,
      children: [
        {
          path: '',
          name: 'design-system',
          component: () => import('../views/DesignSystemView.vue'),
          meta: { title: 'Galeria systemu wizualnego' },
        },
        {
          path: 'fundament',
          name: 'foundation',
          component: () => import('../views/FoundationView.vue'),
          meta: { title: 'Fundament techniczny' },
        },
      ],
    },
  ],
  scrollBehavior: (to, _from, saved) => saved ?? (to.hash ? { el: to.hash, top: 24 } : { top: 0 }),
});
router.afterEach((to) => {
  document.title = `${String(to.meta.title)} · ${brand.name}`;
});

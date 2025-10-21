import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router';
import { useAuthStore } from '@/stores/auth';

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/Login.vue'),
    meta: { requiresAuth: false },
  },
  {
    path: '/',
    component: () => import('@/components/layout/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Dashboard.vue'),
      },
      {
        path: '/funds',
        name: 'Funds',
        component: () => import('@/views/funds/FundsList.vue'),
      },
      {
        path: '/funds/:id',
        name: 'FundDetail',
        component: () => import('@/views/funds/FundDetail.vue'),
      },
      {
        path: '/investors',
        name: 'Investors',
        component: () => import('@/views/investors/InvestorsList.vue'),
      },
      {
        path: '/investors/:id',
        name: 'InvestorDetail',
        component: () => import('@/views/investors/InvestorDetail.vue'),
      },
      {
        path: '/investments',
        name: 'Investments',
        component: () => import('@/views/investments/InvestmentsList.vue'),
      },
      {
        path: '/investments/:id',
        name: 'InvestmentDetail',
        component: () => import('@/views/investments/InvestmentDetail.vue'),
      },
      {
        path: '/deals',
        name: 'Deals',
        component: () => import('@/views/deals/DealPipeline.vue'),
      },
      {
        path: '/reports',
        name: 'Reports',
        component: () => import('@/views/reports/Reports.vue'),
      },
      {
        path: '/documents',
        name: 'Documents',
        component: () => import('@/views/documents/Documents.vue'),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Navigation guard
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth !== false);

  if (requiresAuth && !authStore.isAuthenticated) {
    next({ name: 'Login', query: { redirect: to.fullPath } });
  } else if (to.name === 'Login' && authStore.isAuthenticated) {
    next({ name: 'Dashboard' });
  } else {
    next();
  }
});

export default router;

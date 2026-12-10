import { createPinia } from "pinia";
import { createApp } from "vue";
import { createRouter, createWebHistory } from "vue-router";
import App from "./App.vue";
import AuthView from "@/domains/auth/views/AuthView.vue";
import AppShell from "@/shared/components/AppShell.vue";
import { useAuthStore } from "@/domains/auth/stores/auth.store";
import "vue-sonner/style.css";
import "./styles.css";

const pinia = createPinia();

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/login", component: AuthView, meta: { guest: true } },
    { path: "/", component: AppShell, meta: { requiresAuth: true } },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
});

globalThis.addEventListener("app:unauthenticated", () => {
  const auth = useAuthStore(pinia);
  auth.user = null;
  auth.sessionRestored = true;
  void router.replace("/login");
});

router.beforeEach(async (to) => {
  const auth = useAuthStore(pinia);
  await auth.restoreSession();

  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return "/login";
  }
  if (to.meta.guest && auth.isAuthenticated) {
    return "/";
  }
  return true;
});

createApp(App).use(pinia).use(router).mount("#app");

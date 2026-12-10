<script setup lang="ts">
import { useRouter } from "vue-router";
import AppSidebar from "./AppSidebar.vue";
import ProductionOrdersView from "@/domains/production-order/views/ProductionOrdersView.vue";
import { useAuthStore } from "@/domains/auth/stores/auth.store";

const router = useRouter();
const auth = useAuthStore();

async function logout(): Promise<void> {
  await auth.logout();
  await router.replace("/login");
}
</script>

<template>
  <div class="min-h-screen grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)]">
    <AppSidebar :email="auth.user?.email" @logout="logout" />
    <main class="min-w-0">
      <ProductionOrdersView />
    </main>
  </div>
</template>

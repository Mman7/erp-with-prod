<script setup lang="ts">
import ProductionOrdersView from "@/domains/production-order/views/ProductionOrdersView.vue";
import AppSidebar from "@/shared/components/AppSidebar.vue";
</script>

<template>
  <div class="min-h-screen grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)]">
    <AppSidebar />
    <main class="min-w-0">
      <ProductionOrdersView />
    </main>
  </div>
</template>

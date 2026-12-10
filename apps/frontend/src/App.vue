<script setup lang="ts">
import { LoaderCircle } from "lucide-vue-next";
import { useAuthStore } from "@/domains/auth/stores/auth.store";

const auth = useAuthStore();
</script>

<template>
  <div
    v-if="auth.isRestoringSession"
    class="fixed inset-0 z-50 flex min-h-screen items-center justify-center bg-page-bg"
    role="status"
    aria-live="polite"
  >
    <div class="flex flex-col items-center gap-3 text-on-surface-variant">
      <LoaderCircle
        class="size-8 animate-spin text-primary"
        aria-hidden="true"
      />
      <span class="text-sm font-medium">Checking your session...</span>
    </div>
  </div>
  <RouterView v-else />
</template>

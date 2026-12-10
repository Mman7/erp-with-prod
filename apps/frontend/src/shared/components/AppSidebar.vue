<script setup lang="ts">
import { ClipboardList, LogOut } from "lucide-vue-next";

defineProps<{ email?: string }>();
const emit = defineEmits<{ logout: [] }>();
</script>

<template>
  <aside
    class="sticky top-0 z-20 flex h-14 w-full items-center justify-between border-b border-outline bg-surface lg:h-screen lg:flex-col lg:items-stretch lg:justify-between lg:border-b-0 lg:border-r"
  >
    <div class="contents lg:block">
      <div
        class="flex h-14 items-center gap-2 px-4 lg:border-b lg:border-outline lg:px-6"
      >
        <span
          class="grid size-6 place-items-center rounded-md bg-primary text-xs font-semibold text-white"
          aria-hidden="true"
          >S</span
        >
        <span class="text-[15px] font-semibold">SuDu AI</span>
      </div>
      <nav aria-label="Primary navigation" class="p-2 lg:p-2">
        <a
          href="#production-orders"
          class="flex h-10 items-center gap-2 rounded-md px-3 text-[13px] font-medium bg-surface text-primary lg:bg-primary-container lg:text-on-primary-container"
          aria-current="page"
        >
          <ClipboardList :size="16" aria-hidden="true" />
          <span>Production Orders</span>
        </a>
      </nav>
    </div>
    <button
      type="button"
      class="mr-3 grid size-9 place-items-center rounded-md text-on-surface-variant hover:bg-surface-hover lg:hidden"
      aria-label="Sign out"
      title="Sign out"
      @click="emit('logout')"
    >
      <LogOut :size="18" aria-hidden="true" />
    </button>
    <div class="hidden border-t border-outline p-4 lg:block">
      <p class="truncate text-xs text-on-surface-variant">
        {{ email || "Plant Operations" }}
      </p>
      <button
        type="button"
        class="mt-3 flex h-9 w-full items-center gap-2 rounded-md px-3 text-sm font-medium text-on-surface-variant hover:bg-surface-hover"
        @click="emit('logout')"
      >
        <LogOut :size="16" aria-hidden="true" />
        Sign out
      </button>
    </div>
  </aside>
</template>

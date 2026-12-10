<script setup lang="ts">
import type { HTMLAttributes } from "vue";
defineOptions({ name: "UiButton" });
import { cn } from "@/lib/utils";

const props = defineProps<{
  variant?: "primary" | "secondary" | "ghost";
  size?: "default" | "icon";
  type?: "button" | "submit" | "reset";
  class?: HTMLAttributes["class"];
}>();

function buttonClass(): string {
  if (props.variant === "secondary") {
    return "inline-flex min-h-9 items-center justify-center gap-2 rounded-md border border-outline bg-surface px-4 py-2 text-sm font-medium text-on-surface shadow-none transition-colors hover:bg-surface-hover";
  }
  if (props.variant === "ghost") {
    return "inline-grid size-8 place-items-center rounded-md border-0 bg-transparent p-0 text-on-surface-variant transition-colors hover:bg-surface-hover";
  }
  return "inline-flex min-h-9 items-center justify-center gap-2 rounded-md border border-primary bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-hover";
}
</script>

<template>
  <button
    :type="props.type ?? 'button'"
    :class="
      cn(buttonClass(), props.size === 'icon' && 'size-8 p-0', props.class)
    "
  >
    <slot />
  </button>
</template>

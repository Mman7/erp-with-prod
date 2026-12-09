<script setup lang="ts">
import type { HTMLAttributes } from "vue";
defineOptions({ name: "UiSeparator" });
import { cn } from "@/lib/utils";

const props = defineProps<{
  orientation?: "horizontal" | "vertical";
  class?: HTMLAttributes["class"];
}>();
</script>

<template>
  <div
    :class="
      cn(
        'shrink-0 bg-outline',
        props.orientation === 'vertical' ? 'h-full w-px' : 'h-px w-full',
        props.class,
      )
    "
    role="separator"
  />
</template>

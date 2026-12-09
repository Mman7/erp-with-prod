<script setup lang="ts">
import type { HTMLAttributes } from "vue";
defineOptions({ name: "UiBadge" });
import { cn } from "@/lib/utils";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
  <span
    :class="
      cn(
        'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium',
        props.class,
      )
    "
    ><slot
  /></span>
</template>

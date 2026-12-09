<script setup lang="ts">
import type { HTMLAttributes } from "vue";
defineOptions({ name: "UiLabel" });
import { cn } from "@/lib/utils";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
  <label
    :class="cn('text-sm font-medium leading-none text-on-surface', props.class)"
    ><slot
  /></label>
</template>

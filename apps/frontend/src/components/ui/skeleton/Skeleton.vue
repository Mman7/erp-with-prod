<script setup lang="ts">
import type { HTMLAttributes } from "vue";
defineOptions({ name: "UiSkeleton" });
import { cn } from "@/lib/utils";

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
</script>

<template>
  <div :class="cn('animate-pulse rounded-md bg-[#EAECF0]', props.class)" />
</template>

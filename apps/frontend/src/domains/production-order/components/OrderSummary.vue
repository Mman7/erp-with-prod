<script setup lang="ts">
import type { PropType } from "vue";

type Summary = {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
};

defineProps({
  summary: {
    type: Object as PropType<Summary>,
    required: true,
  },
});
</script>

<template>
  <section
    class="grid grid-cols-2 gap-2 lg:grid-cols-4 lg:gap-4"
    aria-label="Order summary"
  >
    <article
      class="min-h-[84px] rounded-lg border border-outline bg-surface p-3 lg:p-4"
    >
      <p class="text-[13px] font-medium text-on-surface-variant">
        Total orders
      </p>
      <strong class="mt-1 block text-2xl leading-8 tabular-nums">{{
        summary.total
      }}</strong>
    </article>
    <article
      class="min-h-[84px] rounded-lg border border-outline bg-surface p-3 lg:p-4"
    >
      <p
        class="flex items-center gap-2 text-[13px] font-medium text-on-surface-variant"
      >
        <span class="size-2 rounded-full bg-[#B7791F]" aria-hidden="true"></span
        >Pending
      </p>
      <strong class="mt-1 block text-2xl leading-8 tabular-nums">{{
        summary.pending
      }}</strong>
    </article>
    <article
      class="min-h-[84px] rounded-lg border border-outline bg-surface p-3 lg:p-4"
    >
      <p
        class="flex items-center gap-2 text-[13px] font-medium text-on-surface-variant"
      >
        <span class="size-2 rounded-full bg-[#2864B4]" aria-hidden="true"></span
        >In progress
      </p>
      <strong class="mt-1 block text-2xl leading-8 tabular-nums">{{
        summary.inProgress
      }}</strong>
    </article>
    <article
      class="min-h-[84px] rounded-lg border border-outline bg-surface p-3 lg:p-4"
    >
      <p
        class="flex items-center gap-2 text-[13px] font-medium text-on-surface-variant"
      >
        <span class="size-2 rounded-full bg-[#16805D]" aria-hidden="true"></span
        >Completed
      </p>
      <strong class="mt-1 block text-2xl leading-8 tabular-nums">{{
        summary.completed
      }}</strong>
    </article>
  </section>
</template>

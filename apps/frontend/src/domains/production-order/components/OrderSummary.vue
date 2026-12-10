<script setup lang="ts">
import type { OrderSummary } from "../types/order.types";

defineProps<{ summary: OrderSummary; filtered?: boolean }>();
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
        {{ filtered ? "Matching orders" : "Total orders" }}
      </p>
      <strong class="mt-1 block text-2xl leading-8 tabular-nums">{{
        summary.total
      }}</strong>
    </article>
    <article
      class="min-h-[84px] rounded-lg border border-[#E7C98A] bg-[#FEF7E6] p-3 text-[#8A580F] lg:p-4"
    >
      <p class="text-[13px] font-medium">Pending</p>
      <strong class="mt-1 block text-2xl leading-8 tabular-nums">{{
        summary.pending
      }}</strong>
    </article>
    <article
      class="min-h-[84px] rounded-lg border border-[#B8CEE8] bg-[#EFF6FF] p-3 text-[#1E4E8C] lg:p-4"
    >
      <p class="text-[13px] font-medium">In progress</p>
      <strong class="mt-1 block text-2xl leading-8 tabular-nums">{{
        summary.inProgress
      }}</strong>
    </article>
    <article
      class="min-h-[84px] rounded-lg border border-[#A7D7C2] bg-[#ECFDF5] p-3 text-[#11664A] lg:p-4"
    >
      <p class="text-[13px] font-medium">Completed</p>
      <strong class="mt-1 block text-2xl leading-8 tabular-nums">{{
        summary.completed
      }}</strong>
    </article>
  </section>
</template>

<script setup lang="ts">
import type { PropType } from "vue";
import Badge from "@/components/ui/badge/Badge.vue";
import { getStatusLabel } from "../utils/order.utils";
import { ORDER_STATUS, type OrderStatus } from "../types/order.types";

const props = defineProps({
  status: { type: String as PropType<OrderStatus>, required: true },
});

function badgeClass(status: OrderStatus): string {
  if (status === ORDER_STATUS.PENDING)
    return "inline-flex h-6 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-md border-0 px-2.5 text-xs font-medium bg-[#FEF7E6] text-[#8A580F]";
  if (status === ORDER_STATUS.IN_PROGRESS)
    return "inline-flex h-6 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-md border-0 px-2.5 text-xs font-medium bg-[#EFF6FF] text-[#1E4E8C]";
  return "inline-flex h-6 shrink-0 whitespace-nowrap items-center gap-1.5 rounded-md border-0 px-2.5 text-xs font-medium bg-[#ECFDF5] text-[#11664A]";
}
</script>

<template>
  <Badge :class="badgeClass(props.status)" role="status">
    <span class="size-1.5 rounded-full bg-current" aria-hidden="true"></span
    >{{ getStatusLabel(props.status) }}
  </Badge>
</template>

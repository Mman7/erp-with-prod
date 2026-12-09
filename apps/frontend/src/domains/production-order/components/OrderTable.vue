<script setup lang="ts">
import type { PropType } from "vue";
import Button from "@/components/ui/button/Button.vue";
import Table from "@/components/ui/table/Table.vue";
import TableHeader from "@/components/ui/table/TableHeader.vue";
import TableBody from "@/components/ui/table/TableBody.vue";
import TableRow from "@/components/ui/table/TableRow.vue";
import TableHead from "@/components/ui/table/TableHead.vue";
import TableCell from "@/components/ui/table/TableCell.vue";
import { getNextStatusAction, formatOrderDate } from "../utils/order.utils";
import type { ProductionOrder } from "../types/order.types";
import OrderStatusBadge from "./OrderStatusBadge.vue";

const props = defineProps({
  orders: { type: Array as PropType<ProductionOrder[]>, required: true },
  updatingOrderId: { type: String as PropType<string | null>, default: null },
});
const emit = defineEmits<{ updateStatus: [id: string] }>();

function actionLabel(order: ProductionOrder): string | null {
  return getNextStatusAction(order.status);
}
</script>

<template>
  <div class="xl:hidden">
    <article
      v-for="order in props.orders"
      :key="order.id"
      class="border-b border-outline px-4 py-4 last:border-b-0"
    >
      <div class="flex items-start justify-between gap-3">
        <p class="text-xs tabular-nums text-on-surface-variant">
          {{ order.orderNumber }}
        </p>
        <OrderStatusBadge :status="order.status" />
      </div>
      <p class="mt-2 text-[15px] font-semibold text-on-surface">
        {{ order.productName }}
      </p>
      <div class="mt-3 flex items-center justify-between gap-3">
        <p class="text-xs tabular-nums text-on-surface-variant">
          Qty {{ order.quantity }} <span aria-hidden="true"> · </span>
          <span class="whitespace-nowrap">{{
            formatOrderDate(order.dueDate)
          }}</span>
        </p>
        <Button
          v-if="actionLabel(order)"
          variant="secondary"
          class="h-8 shrink-0 px-3 text-xs"
          :disabled="props.updatingOrderId !== null"
          @click="emit('updateStatus', order.id)"
          >{{
            props.updatingOrderId === order.id
              ? "Updating..."
              : actionLabel(order)
          }}</Button
        >
        <span
          v-else
          class="text-xs text-[#98A2B3]"
          aria-label="No further action"
          >-</span
        >
      </div>
    </article>
  </div>

  <div class="hidden xl:block">
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead scope="col">Order ID</TableHead>
          <TableHead scope="col">Product</TableHead>
          <TableHead scope="col" class="text-right">Quantity</TableHead>
          <TableHead scope="col">Status</TableHead>
          <TableHead scope="col">Due date</TableHead>
          <TableHead scope="col" class="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="order in props.orders" :key="order.id">
          <TableCell
            class="whitespace-nowrap tabular-nums text-on-surface-variant"
            >{{ order.orderNumber }}</TableCell
          >
          <TableCell class="text-sm font-medium text-on-surface">{{
            order.productName
          }}</TableCell>
          <TableCell class="text-right tabular-nums">{{
            order.quantity
          }}</TableCell>
          <TableCell><OrderStatusBadge :status="order.status" /></TableCell>
          <TableCell
            class="whitespace-nowrap tabular-nums text-on-surface-variant"
            >{{ formatOrderDate(order.dueDate) }}</TableCell
          >
          <TableCell class="text-right whitespace-nowrap">
            <Button
              v-if="actionLabel(order)"
              variant="secondary"
              class="h-8 px-3 text-xs"
              :disabled="props.updatingOrderId !== null"
              @click="emit('updateStatus', order.id)"
              >{{
                props.updatingOrderId === order.id
                  ? "Updating..."
                  : actionLabel(order)
              }}</Button
            >
            <span v-else class="text-[#98A2B3]" aria-label="No further action"
              >-</span
            >
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>

<script setup lang="ts">
import { Pencil, Trash2 } from "lucide-vue-next";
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

const props = withDefaults(
  defineProps<{
    orders: ProductionOrder[];
    updatingOrderId?: string | null;
  }>(),
  { updatingOrderId: null },
);
const emit = defineEmits<{
  updateStatus: [id: string];
  view: [order: ProductionOrder];
  edit: [order: ProductionOrder];
  delete: [order: ProductionOrder];
}>();

function actionLabel(order: ProductionOrder): string | null {
  return getNextStatusAction(order.status);
}

function stopAndRun(event: MouseEvent, action: () => void): void {
  event.stopPropagation();
  action();
}

function openFromKeyboard(event: KeyboardEvent, order: ProductionOrder): void {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    emit("view", order);
  }
}
</script>

<template>
  <div class="xl:hidden">
    <article
      v-for="order in props.orders"
      :key="order.id"
      class="cursor-pointer border-b border-outline px-4 py-4 transition-colors hover:bg-surface-hover last:border-b-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary"
      role="button"
      tabindex="0"
      @click="emit('view', order)"
      @keydown="openFromKeyboard($event, order)"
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
        <div class="flex shrink-0 items-center justify-end gap-1">
          <Button
            v-if="order.status !== 'COMPLETED'"
            variant="ghost"
            size="icon"
            aria-label="Edit order"
            title="Edit order"
            @click="stopAndRun($event, () => emit('edit', order))"
            ><Pencil :size="16" aria-hidden="true"
          /></Button>
          <Button
            v-if="order.status === 'PENDING'"
            variant="ghost"
            size="icon"
            aria-label="Delete order"
            title="Delete order"
            @click="stopAndRun($event, () => emit('delete', order))"
            ><Trash2 :size="16" aria-hidden="true"
          /></Button>
          <Button
            v-if="actionLabel(order)"
            variant="secondary"
            class="h-8 shrink-0 px-3 text-xs"
            :disabled="props.updatingOrderId !== null"
            @click="stopAndRun($event, () => emit('updateStatus', order.id))"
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
        <TableRow
          v-for="order in props.orders"
          :key="order.id"
          class="cursor-pointer transition-colors hover:bg-surface-hover"
          tabindex="0"
          @click="emit('view', order)"
          @keydown="openFromKeyboard($event, order)"
        >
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
            <div class="flex items-center justify-end gap-1">
              <Button
                v-if="order.status !== 'COMPLETED'"
                variant="ghost"
                size="icon"
                aria-label="Edit order"
                title="Edit order"
                @click="stopAndRun($event, () => emit('edit', order))"
                ><Pencil :size="16" aria-hidden="true"
              /></Button>
              <Button
                v-if="order.status === 'PENDING'"
                variant="ghost"
                size="icon"
                aria-label="Delete order"
                title="Delete order"
                @click="stopAndRun($event, () => emit('delete', order))"
                ><Trash2 :size="16" aria-hidden="true"
              /></Button>
              <Button
                v-if="actionLabel(order)"
                variant="secondary"
                class="h-8 px-3 text-xs"
                :disabled="props.updatingOrderId !== null"
                @click="
                  stopAndRun($event, () => emit('updateStatus', order.id))
                "
                >{{
                  props.updatingOrderId === order.id
                    ? "Updating..."
                    : actionLabel(order)
                }}</Button
              >
              <span v-else class="text-[#98A2B3]" aria-label="No further action"
                >-</span
              >
            </div>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </div>
</template>

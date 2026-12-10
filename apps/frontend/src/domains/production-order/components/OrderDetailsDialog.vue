<script setup lang="ts">
import { X } from "lucide-vue-next";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
} from "@/components/ui/dialog";
import Button from "@/components/ui/button/Button.vue";
import OrderStatusBadge from "./OrderStatusBadge.vue";
import { formatCreatedAt, formatOrderDate } from "../utils/order.utils";
import type { ProductionOrder } from "../types/order.types";

const props = defineProps<{ order: ProductionOrder | null }>();
const open = defineModel<boolean>("open", { default: false });
</script>

<template>
  <Dialog v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-40 bg-[rgba(24,34,48,0.45)]" />
      <DialogContent
        class="fixed left-1/2 top-1/2 z-50 w-[calc(100%-32px)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-md border border-outline bg-surface p-0 text-on-surface shadow-lg"
      >
        <header
          class="flex items-start justify-between gap-4 border-b border-outline px-4 py-4 lg:px-6 lg:pt-6"
        >
          <div>
            <DialogTitle class="text-base font-semibold"
              >Order details</DialogTitle
            >
            <DialogDescription class="mt-1 text-sm text-on-surface-variant">
              View production order information.
            </DialogDescription>
          </div>
          <DialogClose as-child>
            <Button variant="ghost" size="icon" aria-label="Close dialog">
              <X :size="16" aria-hidden="true" />
            </Button>
          </DialogClose>
        </header>

        <dl v-if="props.order" class="grid gap-4 px-4 py-6 lg:px-6">
          <div class="flex items-center justify-between gap-4">
            <dt class="text-sm text-on-surface-variant">Order number</dt>
            <dd class="text-sm font-medium tabular-nums">
              {{ props.order.orderNumber }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-sm text-on-surface-variant">Product</dt>
            <dd class="text-right text-sm font-medium">
              {{ props.order.productName }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-sm text-on-surface-variant">Quantity</dt>
            <dd class="text-sm tabular-nums">{{ props.order.quantity }}</dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-sm text-on-surface-variant">Status</dt>
            <dd><OrderStatusBadge :status="props.order.status" /></dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-sm text-on-surface-variant">Due date</dt>
            <dd class="text-sm tabular-nums">
              {{ formatOrderDate(props.order.dueDate) }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-sm text-on-surface-variant">Created by</dt>
            <dd class="text-right text-sm font-medium">
              {{ props.order.createdBy.email }}
            </dd>
          </div>
          <div class="flex items-center justify-between gap-4">
            <dt class="text-sm text-on-surface-variant">Created date</dt>
            <dd class="text-sm tabular-nums">
              {{ formatCreatedAt(props.order.createdAt) }}
            </dd>
          </div>
        </dl>

        <footer
          class="flex justify-end border-t border-outline bg-page-bg px-4 py-3 lg:px-6"
        >
          <DialogClose as-child>
            <Button variant="secondary" type="button">Close</Button>
          </DialogClose>
        </footer>
      </DialogContent>
    </DialogPortal>
  </Dialog>
</template>

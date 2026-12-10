<script setup lang="ts">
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
import type { ProductionOrder } from "../types/order.types";

const emit = defineEmits<{ confirm: [] }>();
const props = defineProps<{
  order: ProductionOrder | null;
  isDeleting: boolean;
}>();
const open = defineModel<boolean>("open", { default: false });
</script>

<template>
  <Dialog v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-40 bg-[rgba(24,34,48,0.45)]" />
      <DialogContent
        class="fixed left-1/2 top-1/2 z-50 w-[calc(100%-32px)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-md border border-outline bg-surface p-0 text-on-surface shadow-lg"
      >
        <header class="border-b border-outline px-4 py-4 lg:px-6 lg:pt-6">
          <DialogTitle class="text-base font-semibold"
            >Delete production order</DialogTitle
          >
          <DialogDescription class="mt-1 text-sm text-on-surface-variant">
            This action cannot be undone.
          </DialogDescription>
        </header>
        <div v-if="props.order" class="px-4 py-6 lg:px-6">
          <p class="text-sm text-on-surface-variant">Delete order</p>
          <p class="mt-1 font-semibold">
            {{ props.order.orderNumber }} - {{ props.order.productName }}
          </p>
        </div>
        <footer
          class="flex justify-end gap-2 border-t border-outline bg-page-bg px-4 py-3 lg:px-6"
        >
          <DialogClose as-child>
            <Button variant="secondary" type="button">Cancel</Button>
          </DialogClose>
          <Button
            variant="secondary"
            type="button"
            :disabled="props.isDeleting"
            @click="emit('confirm')"
          >
            {{ props.isDeleting ? "Deleting..." : "Delete order" }}
          </Button>
        </footer>
      </DialogContent>
    </DialogPortal>
  </Dialog>
</template>

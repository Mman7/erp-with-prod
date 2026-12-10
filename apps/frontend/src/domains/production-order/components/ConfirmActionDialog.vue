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

const emit = defineEmits<{ confirm: [] }>();
const props = defineProps<{
  title: string;
  description: string;
  confirmLabel: string;
  isProcessing?: boolean;
}>();
const open = defineModel<boolean>("open", { default: false });
</script>

<template>
  <Dialog v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-[rgba(24,34,48,0.45)]" />
      <DialogContent
        class="fixed left-1/2 top-1/2 z-50 w-[calc(100%-32px)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-md border border-outline bg-surface p-0 text-on-surface shadow-lg"
      >
        <header class="border-b border-outline px-4 py-4 lg:px-6 lg:pt-6">
          <DialogTitle class="text-base font-semibold">{{
            props.title
          }}</DialogTitle>
          <DialogDescription class="mt-1 text-sm text-on-surface-variant">
            {{ props.description }}
          </DialogDescription>
        </header>
        <footer
          class="flex justify-end gap-2 border-t border-outline bg-page-bg px-4 py-3 lg:px-6"
        >
          <DialogClose as-child>
            <Button variant="secondary" type="button">Cancel</Button>
          </DialogClose>
          <Button
            type="button"
            :disabled="props.isProcessing"
            @click="emit('confirm')"
          >
            {{ props.isProcessing ? "Please wait..." : props.confirmLabel }}
          </Button>
        </footer>
      </DialogContent>
    </DialogPortal>
  </Dialog>
</template>

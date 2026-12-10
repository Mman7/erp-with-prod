<script setup lang="ts">
import {
  CalendarDate,
  getLocalTimeZone,
  type DateValue,
} from "@internationalized/date";
import { reactive, ref, watch } from "vue";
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
import Calendar from "@/components/ui/calendar/DateCalendar.vue";
import Input from "@/components/ui/input/Input.vue";
import Label from "@/components/ui/label/Label.vue";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  createOrderSchema,
  type CreateOrderFormValues,
} from "../schemas/create-order.schema";
import type { ProductionOrder } from "../types/order.types";
import ConfirmActionDialog from "./ConfirmActionDialog.vue";

const emit = defineEmits<{ submit: [payload: CreateOrderFormValues] }>();
const props = defineProps<{
  order: ProductionOrder | null;
  isEditing: boolean;
}>();
const open = defineModel<boolean>("open", { default: false });

const form = reactive<CreateOrderFormValues>({
  productName: "",
  quantity: 1,
  dueDate: "",
});
const errors = ref<Record<string, string>>({});
const datePickerOpen = ref(false);
const confirmOpen = ref(false);
const pendingPayload = ref<CreateOrderFormValues | null>(null);
const selectedDate = ref<CalendarDate | undefined>();

function setFormFromOrder(order: ProductionOrder): void {
  form.productName = order.productName;
  form.quantity = order.quantity;
  form.dueDate = order.dueDate;
  const [year, month, day] = order.dueDate.split("-").map(Number);
  selectedDate.value =
    year && month && day ? new CalendarDate(year, month, day) : undefined;
}

watch([open, () => props.order], ([isOpen, order]) => {
  if (isOpen && order) setFormFromOrder(order);
});

function displayDate(): string {
  if (!selectedDate.value) return "Select a date";
  return selectedDate.value
    .toDate(getLocalTimeZone())
    .toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
}

function setSelectedDate(date: DateValue | undefined): void {
  selectedDate.value = date
    ? new CalendarDate(date.year, date.month, date.day)
    : undefined;
  form.dueDate = selectedDate.value
    ? `${String(selectedDate.value.year).padStart(4, "0")}-${String(selectedDate.value.month).padStart(2, "0")}-${String(selectedDate.value.day).padStart(2, "0")}`
    : "";
  datePickerOpen.value = false;
}

function submit(): void {
  errors.value = {};
  const result = createOrderSchema.safeParse(form);
  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = String(issue.path[0] ?? "form");
      errors.value[field] = issue.message;
    }
    return;
  }
  pendingPayload.value = result.data;
  confirmOpen.value = true;
}

function confirmEdit(): void {
  if (!pendingPayload.value) return;
  emit("submit", pendingPayload.value);
  pendingPayload.value = null;
  confirmOpen.value = false;
}

function closeAfterSuccess(): void {
  open.value = false;
  confirmOpen.value = false;
  pendingPayload.value = null;
  errors.value = {};
}

defineExpose({ closeAfterSuccess });
</script>

<template>
  <Dialog v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-40 bg-[rgba(24,34,48,0.45)]" />
      <DialogContent
        class="fixed left-1/2 top-1/2 z-50 w-[calc(100%-32px)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-md border border-outline bg-surface p-0 text-on-surface shadow-lg"
      >
        <form novalidate @submit.prevent="submit">
          <header
            class="flex items-start justify-between gap-4 border-b border-outline px-4 py-4 lg:px-6 lg:pt-6"
          >
            <div>
              <DialogTitle class="text-base font-semibold"
                >Edit production order</DialogTitle
              >
              <DialogDescription class="mt-1 text-sm text-on-surface-variant"
                >Update the product, quantity, and due date.</DialogDescription
              >
            </div>
            <DialogClose as-child>
              <Button variant="ghost" size="icon" aria-label="Close dialog"
                ><X :size="16" aria-hidden="true"
              /></Button>
            </DialogClose>
          </header>
          <div class="grid gap-4 px-4 py-6 lg:px-6">
            <div class="grid gap-1.5">
              <Label for="edit-product-name">Product name</Label>
              <Input
                id="edit-product-name"
                v-model="form.productName"
                type="text"
                :aria-invalid="Boolean(errors.productName)"
              />
              <span
                v-if="errors.productName"
                class="field-error"
                role="alert"
                >{{ errors.productName }}</span
              >
            </div>
            <div class="grid gap-1.5">
              <Label for="edit-quantity">Quantity</Label>
              <Input
                id="edit-quantity"
                v-model="form.quantity"
                type="number"
                min="1"
                step="1"
                :aria-invalid="Boolean(errors.quantity)"
              />
              <span v-if="errors.quantity" class="field-error" role="alert">{{
                errors.quantity
              }}</span>
            </div>
            <div class="grid gap-1.5">
              <Label for="edit-due-date">Due date</Label>
              <Popover v-model:open="datePickerOpen">
                <PopoverTrigger as-child>
                  <Button
                    id="edit-due-date"
                    variant="secondary"
                    class="w-full justify-start font-normal"
                    aria-haspopup="dialog"
                    >{{ displayDate() }}</Button
                  >
                </PopoverTrigger>
                <PopoverContent
                  class="w-auto border border-outline bg-surface p-0"
                  align="start"
                >
                  <Calendar
                    :model-value="selectedDate"
                    :placeholder="selectedDate"
                    @update:model-value="setSelectedDate"
                  />
                </PopoverContent>
              </Popover>
              <span v-if="errors.dueDate" class="field-error" role="alert">{{
                errors.dueDate
              }}</span>
            </div>
          </div>
          <footer
            class="flex justify-end gap-2 border-t border-outline bg-page-bg px-4 py-3 lg:px-6"
          >
            <DialogClose as-child
              ><Button variant="secondary" type="button"
                >Cancel</Button
              ></DialogClose
            >
            <Button type="submit" :disabled="props.isEditing">{{
              props.isEditing ? "Saving..." : "Save changes"
            }}</Button>
          </footer>
        </form>
      </DialogContent>
    </DialogPortal>
  </Dialog>
  <ConfirmActionDialog
    v-model:open="confirmOpen"
    title="Confirm order changes"
    :description="
      props.order
        ? `Save changes to ${props.order.orderNumber}?`
        : 'Save changes to this production order?'
    "
    confirm-label="Confirm save"
    :is-processing="props.isEditing"
    @confirm="confirmEdit"
  />
</template>

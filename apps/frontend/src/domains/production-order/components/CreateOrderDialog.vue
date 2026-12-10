<script setup lang="ts">
import {
  CalendarDate,
  getLocalTimeZone,
  type DateValue,
} from "@internationalized/date";
import { reactive, ref } from "vue";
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

const emit = defineEmits<{ submit: [payload: CreateOrderFormValues] }>();
const props = defineProps({
  isCreating: { type: Boolean, default: false },
});
const open = defineModel<boolean>("open", { default: false });

const form = reactive<CreateOrderFormValues>({
  productName: "",
  quantity: 1,
  dueDate: "",
});
const errors = ref<Record<string, string>>({});
const datePickerOpen = ref(false);
const selectedDate = ref<CalendarDate | undefined>();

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
  if (errors.value.dueDate) delete errors.value.dueDate;
  datePickerOpen.value = false;
}

function emitSubmitClose(): void {
  open.value = false;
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
  emit("submit", result.data);
}

function resetAfterSuccess(): void {
  form.productName = "";
  form.quantity = 1;
  form.dueDate = "";
  selectedDate.value = undefined;
  datePickerOpen.value = false;
  errors.value = {};
  emitSubmitClose();
}

defineExpose({ resetAfterSuccess });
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
                >Create production order</DialogTitle
              >
              <DialogDescription class="mt-1 text-sm text-on-surface-variant"
                >Enter the product, quantity, and due date.</DialogDescription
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
              <Label for="product-name">Product name</Label
              ><Input
                id="product-name"
                v-model="form.productName"
                type="text"
                placeholder="e.g. Industrial Water Pump"
                :aria-invalid="Boolean(errors.productName)"
              /><span
                v-if="errors.productName"
                class="text-xs text-[#C93636]"
                role="alert"
                >{{ errors.productName }}</span
              >
            </div>
            <div class="grid gap-1.5">
              <Label for="quantity">Quantity</Label
              ><Input
                id="quantity"
                v-model="form.quantity"
                type="number"
                min="1"
                step="1"
                inputmode="numeric"
                :aria-invalid="Boolean(errors.quantity)"
              /><span v-if="errors.quantity" class="field-error" role="alert">{{
                errors.quantity
              }}</span>
            </div>
            <div class="grid gap-1.5">
              <Label for="due-date">Due date</Label>
              <Popover v-model:open="datePickerOpen">
                <PopoverTrigger as-child>
                  <Button
                    id="due-date"
                    variant="secondary"
                    class="w-full justify-start font-normal"
                    :class="!selectedDate && 'text-on-surface-variant'"
                    :aria-invalid="Boolean(errors.dueDate)"
                    aria-haspopup="dialog"
                  >
                    {{ displayDate() }}
                  </Button>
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
            <Button type="submit" :disabled="props.isCreating">{{
              props.isCreating ? "Creating..." : "Create order"
            }}</Button>
          </footer>
        </form>
      </DialogContent>
    </DialogPortal>
  </Dialog>
</template>

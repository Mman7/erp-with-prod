<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Check, ChevronDown } from "lucide-vue-next";
import {
  SelectContent,
  SelectIcon,
  SelectItem,
  SelectItemIndicator,
  SelectItemText,
  SelectPortal,
  SelectRoot,
  SelectTrigger,
  SelectValue,
  SelectViewport,
} from "reka-ui";
import { cn } from "@/lib/utils";

defineOptions({ name: "UiSelect" });

const props = defineProps<{
  class?: HTMLAttributes["class"];
  options: { label: string; value: string }[];
  ariaLabel?: string;
}>();

const model = defineModel<string>({ default: "ALL" });

function selectedLabel(): string {
  return (
    props.options.find((option) => option.value === model.value)?.label ??
    "All statuses"
  );
}
</script>

<template>
  <SelectRoot v-model="model">
    <SelectTrigger
      :aria-label="props.ariaLabel"
      :class="
        cn(
          'status-select-trigger flex h-9 w-36 items-center justify-between rounded-md border border-outline bg-surface px-3 text-sm text-on-surface outline-none transition-colors focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20',
          props.class,
        )
      "
    >
      <SelectValue :placeholder="selectedLabel()" />
      <SelectIcon as-child>
        <ChevronDown
          :size="16"
          class="text-on-surface-variant"
          aria-hidden="true"
        />
      </SelectIcon>
    </SelectTrigger>
    <SelectPortal>
      <SelectContent
        position="popper"
        :side-offset="4"
        class="status-select-content z-50 w-36 overflow-hidden rounded-md border border-outline bg-surface p-1 text-on-surface shadow-lg"
      >
        <SelectViewport class="p-0">
          <SelectItem
            v-for="option in props.options"
            :key="option.value"
            :value="option.value"
            class="status-select-item relative flex h-9 cursor-default select-none items-center rounded-sm px-8 pr-2 text-sm outline-none data-[highlighted]:bg-primary-container data-[highlighted]:text-on-primary-container"
          >
            <span
              class="absolute left-2 flex size-4 items-center justify-center"
            >
              <SelectItemIndicator
                ><Check :size="14" aria-hidden="true"
              /></SelectItemIndicator>
            </span>
            <SelectItemText>{{ option.label }}</SelectItemText>
          </SelectItem>
        </SelectViewport>
      </SelectContent>
    </SelectPortal>
  </SelectRoot>
</template>

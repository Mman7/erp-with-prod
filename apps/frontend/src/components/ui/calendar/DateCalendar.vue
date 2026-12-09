<script setup lang="ts">
import type { DateValue } from "@internationalized/date";
import {
  CalendarCell,
  CalendarCellTrigger,
  CalendarGrid,
  CalendarGridBody,
  CalendarGridHead,
  CalendarGridRow,
  CalendarHeadCell,
  CalendarHeader,
  CalendarHeading,
  CalendarNext,
  CalendarPrev,
  CalendarRoot,
} from "reka-ui";
import { ChevronLeft, ChevronRight } from "lucide-vue-next";
import { cn } from "@/lib/utils";

const props = defineProps<{ class?: string; placeholder?: DateValue }>();
const modelValue = defineModel<DateValue | undefined>({ default: undefined });
</script>

<template>
  <CalendarRoot
    v-slot="{ grid, weekDays }"
    v-model="modelValue"
    :placeholder="props.placeholder"
    :class="cn('w-fit p-3', props.class)"
    initial-focus
  >
    <CalendarHeader class="flex items-center justify-between">
      <CalendarPrev
        class="inline-grid size-8 place-items-center rounded-md text-on-surface-variant hover:bg-surface-hover"
      >
        <ChevronLeft :size="16" aria-hidden="true" />
      </CalendarPrev>
      <CalendarHeading class="text-sm font-semibold" />
      <CalendarNext
        class="inline-grid size-8 place-items-center rounded-md text-on-surface-variant hover:bg-surface-hover"
      >
        <ChevronRight :size="16" aria-hidden="true" />
      </CalendarNext>
    </CalendarHeader>
    <div class="mt-3 flex flex-col gap-4 sm:flex-row">
      <CalendarGrid
        v-for="month in grid"
        :key="month.value.toString()"
        class="w-full border-collapse"
      >
        <CalendarGridHead>
          <CalendarGridRow class="flex">
            <CalendarHeadCell
              v-for="day in weekDays"
              :key="day"
              class="w-9 text-center text-xs font-medium text-on-surface-variant"
            >
              {{ day }}
            </CalendarHeadCell>
          </CalendarGridRow>
        </CalendarGridHead>
        <CalendarGridBody>
          <CalendarGridRow
            v-for="(week, index) in month.rows"
            :key="`week-${index}`"
            class="mt-1 flex w-full"
          >
            <CalendarCell
              v-for="day in week"
              :key="day.toString()"
              :date="day"
              :month="month.value"
              class="relative p-0 text-center text-sm"
            >
              <CalendarCellTrigger
                :day="day"
                :month="month.value"
                class="inline-grid size-9 place-items-center rounded-md text-on-surface hover:bg-surface-hover data-[selected]:bg-primary data-[selected]:text-white data-[disabled]:pointer-events-none data-[disabled]:opacity-40 data-[outside-view]:text-on-surface-variant"
              />
            </CalendarCell>
          </CalendarGridRow>
        </CalendarGridBody>
      </CalendarGrid>
    </div>
  </CalendarRoot>
</template>
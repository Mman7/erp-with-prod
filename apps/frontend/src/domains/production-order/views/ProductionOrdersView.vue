<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { Plus, Search } from "lucide-vue-next";
import { toast, Toaster } from "vue-sonner";
import Button from "@/components/ui/button/Button.vue";
import Input from "@/components/ui/input/Input.vue";
import Select from "@/components/ui/select/Select.vue";
import Skeleton from "@/components/ui/skeleton/Skeleton.vue";
import { useOrderStore } from "../stores/order.store";
import type { CreateOrderFormValues } from "../schemas/create-order.schema";
import OrderSummary from "../components/OrderSummary.vue";
import OrderTable from "../components/OrderTable.vue";
import CreateOrderDialog from "../components/CreateOrderDialog.vue";

const store = useOrderStore();
const dialogRef = ref<{ resetAfterSuccess: () => void } | null>(null);
const dialogOpen = ref(false);
const pageSizeOption = ref(String(store.pageSize));
let searchTimer: ReturnType<typeof setTimeout> | null = null;

const pageSizeOptions = [
  { label: "10", value: "10" },
  { label: "20", value: "20" },
  { label: "50", value: "50" },
];

const statusOptions = [
  { label: "All statuses", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "In progress", value: "IN_PROGRESS" },
  { label: "Completed", value: "COMPLETED" },
];

const hasActiveFilters = computed(
  () => Boolean(store.searchText.trim()) || store.statusFilter !== "ALL",
);

const listHeading = computed(() =>
  hasActiveFilters.value
    ? "Filtered production orders"
    : "All production orders",
);

const pageRange = computed(() => {
  if (store.pagination.total === 0) return "0 orders";
  const start = (store.pagination.page - 1) * store.pagination.pageSize + 1;
  const end = Math.min(
    store.pagination.page * store.pagination.pageSize,
    store.pagination.total,
  );
  return [start, "-", end, " of ", store.pagination.total].join("");
});

onMounted(() => {
  void store.fetchOrders();
});

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer);
});

watch(pageSizeOption, changePageSize);

watch([() => store.searchText, () => store.statusFilter], () => {
  if (searchTimer) clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    store.page = 1;
    void store.fetchOrders();
  }, 300);
});

async function createOrder(payload: CreateOrderFormValues): Promise<void> {
  const success = await store.createOrder(payload);
  if (success) {
    dialogRef.value?.resetAfterSuccess();
    toast.success("Production order created.");
  } else if (store.mutationError) {
    toast.error(store.mutationError.message);
  }
}

async function updateStatus(id: string): Promise<void> {
  const success = await store.updateOrderStatus(id);
  if (success) toast.success("Order status updated.");
  else if (store.mutationError) toast.error(store.mutationError.message);
}

function clearFilters(): void {
  store.searchText = "";
  store.statusFilter = "ALL";
  store.page = 1;
  void store.fetchOrders();
}

function previousPage(): void {
  if (store.page <= 1) return;
  store.page -= 1;
  void store.fetchOrders();
}

function nextPage(): void {
  const lastPage = Math.ceil(store.pagination.total / store.pageSize);
  if (store.page >= lastPage) return;
  store.page += 1;
  void store.fetchOrders();
}

function changePageSize(value: string): void {
  const pageSize = Number(value);
  if (!Number.isInteger(pageSize) || pageSize === store.pageSize) return;
  store.pageSize = pageSize;
  store.page = 1;
  void store.fetchOrders();
}

function openDialog(): void {
  dialogOpen.value = true;
}
</script>

<template>
  <div
    id="production-orders"
    class="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8 lg:py-6"
  >
    <Toaster position="bottom-right" />
    <header
      class="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center"
    >
      <div>
        <h1
          class="text-[22px] font-semibold leading-7 lg:text-[24px] lg:leading-8"
        >
          Production Orders
        </h1>
        <p class="mt-1 text-sm text-on-surface-variant">
          Manage and track orders moving through production.
        </p>
      </div>
      <Button class="w-full shrink-0 sm:w-auto" @click="openDialog">
        <Plus :size="16" aria-hidden="true" />Create order
      </Button>
    </header>

    <OrderSummary :summary="store.summary" :filtered="hasActiveFilters" />

    <section
      class="mt-6 overflow-hidden rounded-lg border border-outline bg-surface"
      aria-label="Production orders list"
    >
      <div
        class="flex min-h-16 flex-col items-start justify-between gap-4 border-b border-outline px-4 py-3 sm:flex-row sm:items-center lg:px-6"
      >
        <div class="flex items-center gap-2">
          <h2 class="text-base font-semibold">{{ listHeading }}</h2>
          <span
            class="grid size-6 place-items-center rounded-md border border-outline bg-page-bg text-xs tabular-nums text-on-surface-variant"
            role="status"
            >{{ store.pagination.total }}</span
          >
        </div>
        <div class="flex w-full flex-wrap items-center gap-2 md:w-auto">
          <label
            class="flex h-9 w-full items-center gap-2 rounded-md border border-outline bg-surface pl-3 text-on-surface-variant md:w-52 lg:w-60"
            ><span class="sr-only">Search orders</span
            ><Search :size="16" class="shrink-0" aria-hidden="true" /><Input
              v-model="store.searchText"
              type="search"
              class="h-9 min-w-0 border-0 bg-transparent px-2 shadow-none focus-visible:border-0 focus-visible:ring-0"
              placeholder="Search order ID or product..."
          /></label>
          <div class="w-full md:w-auto">
            <Select
              v-model="store.statusFilter"
              :options="statusOptions"
              aria-label="Filter by status"
              class="w-full sm:w-36"
            />
          </div>
        </div>
      </div>

      <div v-if="store.isLoading" class="px-4 py-4 lg:px-6">
        <Skeleton v-for="row in 5" :key="row" class="mb-2 h-10 w-full" />
      </div>
      <div
        v-else-if="store.listError"
        class="flex min-h-55 flex-col items-center justify-center px-8 py-8 text-center"
        role="alert"
      >
        <h3>Could not load production orders</h3>
        <p>{{ store.listError.message }}</p>
        <Button variant="secondary" @click="store.fetchOrders">
          Try again
        </Button>
      </div>
      <template v-else-if="store.pagination.total === 0 && !hasActiveFilters">
        <div
          class="flex min-h-55 flex-col items-center justify-center px-8 py-8 text-center"
        >
          <h3 class="text-base font-semibold">No production orders yet</h3>
          <p>Create the first order to start tracking production.</p>
        </div>
      </template>
      <template v-else-if="store.pagination.total === 0 && hasActiveFilters">
        <div
          class="flex min-h-55 flex-col items-center justify-center px-8 py-8 text-center"
        >
          <h3 class="text-base font-semibold">No orders match your search</h3>
          <Button variant="secondary" @click="clearFilters">
            Clear filters
          </Button>
        </div>
      </template>
      <OrderTable
        v-else
        :orders="store.filteredOrders"
        :updating-order-id="store.updatingOrderId"
        @update-status="updateStatus"
      />

      <div
        v-if="store.orders.length > 0"
        class="flex min-h-14 flex-wrap items-center justify-between gap-3 border-t border-outline px-4 py-3 text-sm lg:px-6"
      >
        <p class="text-on-surface-variant tabular-nums">{{ pageRange }}</p>
        <div class="flex items-center gap-2">
          <div class="flex items-center gap-2 text-on-surface-variant">
            <span class="sr-only">Orders per page</span>
            <Select
              v-model="pageSizeOption"
              :options="pageSizeOptions"
              aria-label="Orders per page"
              class="w-20"
            />
          </div>
          <Button
            variant="secondary"
            :disabled="store.isLoading || store.page <= 1"
            @click="previousPage"
          >
            Previous
          </Button>
          <Button
            variant="secondary"
            :disabled="
              store.isLoading ||
              store.page >= Math.ceil(store.pagination.total / store.pageSize)
            "
            @click="nextPage"
          >
            Next
          </Button>
        </div>
      </div>
    </section>

    <CreateOrderDialog
      ref="dialogRef"
      v-model:open="dialogOpen"
      :is-creating="store.isCreating"
      @submit="createOrder"
    />
  </div>
</template>

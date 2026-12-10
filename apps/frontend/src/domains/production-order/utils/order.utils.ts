import { ORDER_STATUS, type OrderStatus } from "../types/order.types";

export function formatOrderDate(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatCreatedAt(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getStatusLabel(status: OrderStatus): string {
  if (status === ORDER_STATUS.PENDING) return "Pending";
  if (status === ORDER_STATUS.IN_PROGRESS) return "In progress";
  return "Completed";
}

export function getNextStatus(status: OrderStatus): OrderStatus | null {
  if (status === ORDER_STATUS.PENDING) return ORDER_STATUS.IN_PROGRESS;
  if (status === ORDER_STATUS.IN_PROGRESS) return ORDER_STATUS.COMPLETED;
  return null;
}

export function getNextStatusAction(status: OrderStatus): string | null {
  if (status === ORDER_STATUS.PENDING) return "Start order";
  if (status === ORDER_STATUS.IN_PROGRESS) return "Mark completed";
  return null;
}

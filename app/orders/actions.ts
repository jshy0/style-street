"use server";

import { db } from "@/lib/db";
import { orders, orderItems } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/admin";

const ORDER_STATUSES = ["pending", "processing", "shipped", "delivered"];

export async function updateOrderStatus(orderId: number, status: string) {
  await requireAdmin();

  if (!ORDER_STATUSES.includes(status)) {
    throw new Error("Invalid order status");
  }

  return await db
    .update(orders)
    .set({ status })
    .where(eq(orders.id, orderId))
    .returning();
}

export async function getAllOrders() {
  return await db.query.orders.findMany({
    orderBy: desc(orders.createdAt),
    with: { items: true },
  });
}

export async function getUserOrders(userId: string) {
  return await db.query.orders.findMany({
    where: eq(orders.userId, userId),
    orderBy: desc(orders.createdAt),
    with: { items: true },
  });
}

export async function getOrderById(orderId: number) {
  return await db.query.orders.findFirst({
    where: eq(orders.id, orderId),
  });
}

export async function getOrderItems(orderId: number) {
  return await db.query.orderItems.findMany({
    where: eq(orderItems.orderId, orderId),
  });
}

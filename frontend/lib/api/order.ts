import { orderApi } from "./client";
import type { Order, CreateOrderRequest } from "@/types/order";

export async function createOrder(request: CreateOrderRequest): Promise<Order> {
  const response = await orderApi.post<Order>("/api/orders", request);
  return response.data;
}

export async function getAllOrders(): Promise<Order[]> {
  const response = await orderApi.get<Order[]>("/api/orders");
  return response.data;
}

export async function getOrder(orderId: string): Promise<Order> {
  const response = await orderApi.get<Order>(`/api/orders/${orderId}`);
  return response.data;
}

export async function markAsDelivered(orderId: string): Promise<Order> {
  const response = await orderApi.put<Order>(`/api/orders/${orderId}/deliver`);
  return response.data;
}

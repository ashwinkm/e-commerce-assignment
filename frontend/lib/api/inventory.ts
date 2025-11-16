import { inventoryApi } from "./client";
import type { Product } from "@/types/product";

export async function getProducts(): Promise<Product[]> {
  const response = await inventoryApi.get<Product[]>("/api/products");
  return response.data;
}

export async function getProduct(productId: string): Promise<Product> {
  const response = await inventoryApi.get<Product>(
    `/api/products/${productId}`
  );
  return response.data;
}

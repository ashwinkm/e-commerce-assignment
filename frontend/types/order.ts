export type Order = {
  id: string;
  productId: string;
  quantity: number;
  status: "Pending" | "Confirmed" | "Rejected" | "Delivered";
  createdAt: string;
  updatedAt: string;
};

export type CreateOrderRequest = {
  productId: string;
  quantity: number;
  idempotencyKey?: string;
};

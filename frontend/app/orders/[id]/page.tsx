"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export const dynamic = "force-dynamic";
import Link from "next/link";
import Image from "next/image";
import { getOrder } from "@/lib/api/order";
import { getProduct } from "@/lib/api/inventory";
import type { Order } from "@/types/order";
import type { Product } from "@/types/product";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  Package,
} from "lucide-react";

export default function OrderTrackingPage() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let pollInterval: NodeJS.Timeout;

    async function fetchOrder() {
      try {
        setError(null);
        const orderData = await getOrder(orderId);
        setOrder(orderData);

        // Fetch product details if we have the productId
        if (orderData.productId && !product) {
          try {
            const productData = await getProduct(orderData.productId);
            setProduct(productData);
          } catch (err) {
            console.error("Error fetching product:", err);
          }
        }

        // Stop polling if order is confirmed or rejected
        if (
          orderData.status === "Confirmed" ||
          orderData.status === "Rejected"
        ) {
          if (pollInterval) {
            clearInterval(pollInterval);
          }
        }
      } catch (err: any) {
        setError(
          err.response?.status === 404
            ? "Order not found"
            : "Failed to load order. Please try again."
        );
        console.error("Error fetching order:", err);
      } finally {
        setLoading(false);
      }
    }

    // Initial fetch
    fetchOrder();

    // Poll every 2 seconds if order is still pending
    pollInterval = setInterval(() => {
      if (order?.status === "Pending") {
        fetchOrder();
      }
    }, 2000);

    return () => {
      if (pollInterval) {
        clearInterval(pollInterval);
      }
    };
  }, [orderId, order?.status, product]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "Confirmed":
        return (
          <Badge className="bg-success/20 text-success border-success/30 hover:bg-success/20">
            <CheckCircle2 className="mr-1 h-3 w-3" />
            Confirmed
          </Badge>
        );
      case "Delivered":
        return (
          <Badge className="bg-info/20 text-info border-info/30 hover:bg-info/20">
            <Package className="mr-1 h-3 w-3" />
            Delivered
          </Badge>
        );
      case "Rejected":
        return (
          <Badge variant="destructive">
            <XCircle className="mr-1 h-3 w-3" />
            Rejected
          </Badge>
        );
      case "Pending":
        return (
          <Badge className="bg-warning/20 text-warning border-warning/30 hover:bg-warning/20">
            <Clock className="mr-1 h-3 w-3" />
            Pending
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (loading && !order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-muted via-background to-muted flex items-center justify-center">
        <Card className="w-full max-w-2xl">
          <CardHeader>
            <Skeleton className="h-8 w-48 mb-4" />
            <Skeleton className="h-4 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error && !order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-muted via-background to-muted flex items-center justify-center">
        <Card className="max-w-md w-full">
          <CardHeader>
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </CardHeader>
          <CardContent>
            <Link href="/products" className="cursor-pointer">
              <Button className="w-full">Back to Products</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!order) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-muted via-background to-muted py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-foreground">Order Details</h1>
          <Link href="/products" className="cursor-pointer">
            <Button variant="ghost">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Products
            </Button>
          </Link>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl">
                  Order #{order.id.substring(0, 8)}
                </CardTitle>
                <CardDescription className="mt-1">
                  Created: {new Date(order.createdAt).toLocaleString()}
                </CardDescription>
              </div>
              {getStatusBadge(order.status)}
            </div>

            {order.status === "Pending" && (
              <Alert className="mt-4">
                <Clock className="h-4 w-4" />
                <AlertDescription>
                  Order is being processed. This page will update
                  automatically...
                </AlertDescription>
              </Alert>
            )}
          </CardHeader>

          <CardContent className="space-y-6">
            {product && (
              <Card className="bg-muted overflow-hidden">
                <div className="flex gap-4">
                  <div className="relative w-32 h-32 flex-shrink-0 bg-neutral-200 overflow-hidden rounded-lg">
                    <Image
                      src={product.imageUrl}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="128px"
                      unoptimized
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src =
                          "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=200&h=200&fit=crop";
                      }}
                    />
                  </div>
                  <div className="flex-1">
                    <CardHeader className="pb-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Package className="h-5 w-5 text-info flex-shrink-0" />
                        <CardTitle className="text-lg">
                          {product.name}
                        </CardTitle>
                        <Badge variant="secondary">{product.category}</Badge>
                      </div>
                      {product.description && (
                        <CardDescription className="mt-1">
                          {product.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      <p className="text-lg font-semibold text-info">
                        ${product.price.toFixed(2)} each
                      </p>
                    </CardContent>
                  </div>
                </div>
              </Card>
            )}

            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Quantity:</span>
                <span className="font-semibold text-foreground">
                  {order.quantity}
                </span>
              </div>

              {product && (
                <>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Unit Price:</span>
                    <span className="font-semibold text-foreground">
                      ${product.price.toFixed(2)}
                    </span>
                  </div>

                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">Total:</span>
                    <span className="font-bold text-xl text-foreground">
                      ${(product.price * order.quantity).toFixed(2)}
                    </span>
                  </div>
                </>
              )}

              <div className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">Last Updated:</span>
                <span className="font-semibold text-foreground">
                  {new Date(order.updatedAt).toLocaleString()}
                </span>
              </div>
            </div>

            {order.status === "Rejected" && (
              <Alert variant="destructive">
                <XCircle className="h-4 w-4" />
                <AlertDescription>
                  This order was rejected due to insufficient stock. Please try
                  ordering a different quantity or product.
                </AlertDescription>
              </Alert>
            )}

            {order.status === "Confirmed" && (
              <Alert className="bg-success/20 border-success/30">
                <CheckCircle2 className="h-4 w-4 text-success" />
                <AlertDescription className="text-success">
                  Your order has been confirmed! Stock has been reserved.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

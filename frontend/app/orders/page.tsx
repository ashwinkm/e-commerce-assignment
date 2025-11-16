"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { getAllOrders, markAsDelivered } from "@/lib/api/order";
import { getProducts } from "@/lib/api/inventory";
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
  ShoppingCart,
  MoreVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const dynamic = "force-dynamic";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Map<string, Product>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        setError(null);

        // Fetch orders and products in parallel
        const [ordersData, productsData] = await Promise.all([
          getAllOrders(),
          getProducts(),
        ]);

        setOrders(ordersData);

        // Create a map of productId -> Product for quick lookup
        const productsMap = new Map<string, Product>();
        productsData.forEach((product) => {
          productsMap.set(product.id, product);
        });
        setProducts(productsMap);
      } catch (err) {
        setError("Failed to load orders. Please try again.");
        console.error("Error fetching data:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  function getStatusBadge(status: string) {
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
  }

  async function handleMarkAsDelivered(orderId: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    try {
      const updatedOrder = await markAsDelivered(orderId);
      setOrders((prevOrders) =>
        prevOrders.map((order) => (order.id === orderId ? updatedOrder : order))
      );
    } catch (err) {
      console.error("Error marking order as delivered:", err);
      setError("Failed to mark order as delivered. Please try again.");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-muted via-background to-muted py-8">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="flex justify-between items-center mb-8">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-8 w-32" />
          </div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <Card key={i}>
                <CardHeader>
                  <Skeleton className="h-6 w-3/4 mb-2" />
                  <Skeleton className="h-4 w-1/2" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-10 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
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
            <Button onClick={() => window.location.reload()} className="w-full">
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-muted via-background to-muted py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-foreground">All Orders</h1>
          <div className="flex gap-2">
            <Link href="/products">
              <Button variant="ghost" className="cursor-pointer">
                <ShoppingCart className="mr-2 h-4 w-4" />
                View Products
              </Button>
            </Link>
            <Link href="/">
              <Button variant="ghost" className="cursor-pointer">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </div>
        </div>

        {orders.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-8">
                <Package className="h-12 w-12 text-neutral-400 mx-auto mb-4" />
                <p className="text-muted-foreground text-lg mb-2">
                  No orders found
                </p>
                <p className="text-muted-foreground/80 text-sm mb-4">
                  Create your first order from the products page
                </p>
                <Link href="/products">
                  <Button className="cursor-pointer">
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    View Products
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const product = products.get(order.productId);
              const totalPrice = product
                ? product.price * order.quantity
                : null;

              const defaultOrderImage =
                "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=200&h=200&fit=crop";

              return (
                <Card
                  key={order.id}
                  className="hover:shadow-lg transition-shadow relative overflow-hidden"
                >
                  <div className="flex gap-4">
                    {/* Order Image */}
                    <div className="relative w-32 h-32 flex-shrink-0 bg-neutral-100 overflow-hidden">
                      {product ? (
                        <Image
                          src={product.imageUrl}
                          alt={product.name}
                          fill
                          className="object-cover"
                          sizes="128px"
                          unoptimized
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = defaultOrderImage;
                          }}
                        />
                      ) : (
                        <Image
                          src={defaultOrderImage}
                          alt="Order"
                          fill
                          className="object-cover"
                          sizes="128px"
                          unoptimized
                        />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <CardHeader className="relative pb-2">
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/orders/${order.id}`}
                            className="flex-1 min-w-0"
                          >
                            <CardTitle className="text-xl mb-1 truncate">
                              Order #{order.id.substring(0, 8)}
                            </CardTitle>
                            <CardDescription className="text-xs">
                              Created:{" "}
                              {new Date(order.createdAt).toLocaleString()}
                            </CardDescription>
                          </Link>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            {getStatusBadge(order.status)}
                            {order.status === "Confirmed" && (
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon-sm"
                                    className="h-8 w-8"
                                  >
                                    <MoreVertical className="h-4 w-4" />
                                    <span className="sr-only">Open menu</span>
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={(e) => {
                                      handleMarkAsDelivered(order.id, e);
                                    }}
                                  >
                                    <CheckCircle2 className="mr-2 h-4 w-4" />
                                    Mark as Delivered
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <Link href={`/orders/${order.id}`}>
                        <CardContent>
                          <div className="space-y-3">
                            {product && (
                              <div className="flex items-center gap-2 text-foreground">
                                <Package className="h-4 w-4 text-info flex-shrink-0" />
                                <span className="font-medium truncate">
                                  {product.name}
                                </span>
                                <Badge
                                  variant="outline"
                                  className="text-xs flex-shrink-0"
                                >
                                  {product.category}
                                </Badge>
                              </div>
                            )}

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t">
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  Quantity
                                </p>
                                <p className="font-semibold text-foreground">
                                  {order.quantity}
                                </p>
                              </div>
                              {product && (
                                <>
                                  <div>
                                    <p className="text-sm text-muted-foreground">
                                      Unit Price
                                    </p>
                                    <p className="font-semibold text-foreground">
                                      ${product.price.toFixed(2)}
                                    </p>
                                  </div>
                                  <div>
                                    <p className="text-sm text-muted-foreground">
                                      Total
                                    </p>
                                    <p className="font-bold text-lg text-foreground">
                                      ${totalPrice?.toFixed(2)}
                                    </p>
                                  </div>
                                </>
                              )}
                              <div>
                                <p className="text-sm text-muted-foreground">
                                  Last Updated
                                </p>
                                <p className="font-semibold text-foreground text-sm">
                                  {new Date(order.updatedAt).toLocaleString()}
                                </p>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Link>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

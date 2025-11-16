"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";

export const dynamic = "force-dynamic";
import Link from "next/link";
import { getProducts } from "@/lib/api/inventory";
import { createOrder } from "@/lib/api/order";
import type { Product } from "@/types/product";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, ArrowLeft, Loader2, ShoppingCart } from "lucide-react";

function CreateOrderPageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const productIdParam = searchParams.get("productId");

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError(null);
        const data = await getProducts();
        setProducts(data);

        // If productId is in URL, select that product
        if (productIdParam) {
          const product = data.find((p) => p.id === productIdParam);
          if (product) {
            setSelectedProduct(product);
          }
        }
      } catch (err) {
        setError("Failed to load products. Please try again.");
        console.error("Error fetching products:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [productIdParam]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!selectedProduct) {
      setError("Please select a product");
      return;
    }

    if (quantity < 1) {
      setError("Quantity must be at least 1");
      return;
    }

    if (quantity > selectedProduct.stock) {
      setError(`Only ${selectedProduct.stock} items available in stock`);
      return;
    }

    try {
      setSubmitting(true);
      setError(null);

      const idempotencyKey = `${selectedProduct.id}-${Date.now()}`;
      const order = await createOrder({
        productId: selectedProduct.id,
        quantity,
        idempotencyKey,
      });

      // Redirect to order tracking page
      router.push(`/orders/${order.id}`);
    } catch (err: any) {
      setError(
        err.response?.data?.error || "Failed to create order. Please try again."
      );
      console.error("Error creating order:", err);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-muted via-background to-muted flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <Skeleton className="h-8 w-48 mb-4" />
            <Skeleton className="h-4 w-full" />
          </CardHeader>
          <CardContent className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-muted via-background to-muted py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-foreground">Create Order</h1>
          <div className="flex gap-2">
            <Link href="/orders" className="cursor-pointer">
              <Button variant="ghost">View Orders</Button>
            </Link>
            <Link href="/products" className="cursor-pointer">
              <Button variant="ghost">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Products
              </Button>
            </Link>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Order Details</CardTitle>
            <CardDescription>
              Select a product and quantity to create a new order
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="product">Select Product</Label>
                <Select
                  value={selectedProduct?.id || ""}
                  onValueChange={(value) => {
                    const product = products.find((p) => p.id === value);
                    setSelectedProduct(product || null);
                    setQuantity(1);
                  }}
                  required
                >
                  <SelectTrigger id="product">
                    <SelectValue placeholder="Choose a product..." />
                  </SelectTrigger>
                  <SelectContent>
                    {products.map((product) => (
                      <SelectItem
                        key={product.id}
                        value={product.id}
                        disabled={product.stock === 0}
                      >
                        {product.name} - ${product.price.toFixed(2)} (
                        {product.stock > 0
                          ? `${product.stock} in stock`
                          : "Out of stock"}
                        )
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedProduct && (
                <Card className="bg-info/10">
                  <CardHeader>
                    <CardTitle className="text-lg">
                      {selectedProduct.name}
                    </CardTitle>
                    {selectedProduct.description && (
                      <CardDescription>
                        {selectedProduct.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-semibold text-info">
                        ${selectedProduct.price.toFixed(2)}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {selectedProduct.stock} available
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              <div className="space-y-2">
                <Label htmlFor="quantity">Quantity</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  max={selectedProduct?.stock || 1}
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
                  required
                  disabled={!selectedProduct || selectedProduct.stock === 0}
                />
                {selectedProduct && (
                  <p className="text-sm text-muted-foreground">
                    Maximum: {selectedProduct.stock} items
                  </p>
                )}
              </div>

              {selectedProduct && (
                <Card className="bg-muted">
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-medium text-foreground">
                        Total:
                      </span>
                      <span className="text-2xl font-bold text-foreground">
                        ${(selectedProduct.price * quantity).toFixed(2)}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={
                  !selectedProduct || submitting || selectedProduct.stock === 0
                }
              >
                {submitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating Order...
                  </>
                ) : (
                  <>
                    <ShoppingCart className="mr-2 h-4 w-4" />
                    Create Order
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function CreateOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gradient-to-br from-muted via-background to-muted flex items-center justify-center">
          <Card className="w-full max-w-md">
            <CardHeader>
              <Skeleton className="h-8 w-48 mb-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-10 w-full mb-4" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        </div>
      }
    >
      <CreateOrderPageContent />
    </Suspense>
  );
}

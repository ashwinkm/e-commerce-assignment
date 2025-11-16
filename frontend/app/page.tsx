import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShoppingCart, Package } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-muted via-background to-muted">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-foreground mb-4">
            E-Commerce System
          </h1>
          <p className="text-xl text-muted-foreground">
            Simplified e-commerce with event-driven architecture
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <Card className="hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <Package className="h-8 w-8 text-info" />
                <CardTitle className="text-2xl">View Products</CardTitle>
              </div>
              <CardDescription>
                Browse available products and check inventory levels
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/products">
                <Button className="w-full cursor-pointer" size="lg">
                  Browse Products
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-xl transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <ShoppingCart className="h-8 w-8 text-info" />
                <CardTitle className="text-2xl">View Orders</CardTitle>
              </div>
              <CardDescription>
                View all your orders and track their status
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/orders">
                <Button className="w-full cursor-pointer" size="lg">
                  View Orders
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

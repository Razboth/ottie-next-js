"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, ShoppingBag } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/useCartStore";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number | string;
    compareAt?: number | string | null;
    images: Array<{
      url: string;
      alt?: string | null;
      isPrimary: boolean;
    }>;
    stock: number;
    featured?: boolean;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const primaryImage = product.images.find((img) => img.isPrimary);
  const secondaryImage = product.images.find((img) => !img.isPrimary);

  const price = typeof product.price === "string"
    ? parseFloat(product.price)
    : product.price;

  const compareAt = product.compareAt
    ? (typeof product.compareAt === "string"
      ? parseFloat(product.compareAt)
      : product.compareAt)
    : null;

  const discount = compareAt ? Math.round(((compareAt - price) / compareAt) * 100) : 0;
  const isOutOfStock = product.stock === 0;

  const handleQuickAdd = () => {
    if (isOutOfStock) {
      toast.error("Product is out of stock");
      return;
    }

    addItem({
      id: product.id,
      productId: product.id,
      name: product.name,
      price: price,
      image: primaryImage?.url || "",
      sku: product.slug,
      maxStock: product.stock,
    });
  };

  const handleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    toast.success(
      isWishlisted ? "Removed from wishlist" : "Added to wishlist"
    );
  };

  return (
    <Card className="group relative border-0 shadow-none">
      <Link href={`/products/${product.slug}`}>
        <CardContent className="p-0">
          <div
            className="relative aspect-[2/3] overflow-hidden bg-muted rounded-lg"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            {primaryImage && (
              <Image
                src={primaryImage.url}
                alt={primaryImage.alt || product.name}
                fill
                className="object-cover transition-opacity duration-300"
                style={{ opacity: isHovered && secondaryImage ? 0 : 1 }}
              />
            )}
            {secondaryImage && (
              <Image
                src={secondaryImage.url}
                alt={secondaryImage.alt || product.name}
                fill
                className="object-cover transition-opacity duration-300"
                style={{ opacity: isHovered ? 1 : 0 }}
              />
            )}

            {/* Badges */}
            <div className="absolute top-2 left-2 z-10 flex flex-col gap-1">
              {isOutOfStock && (
                <Badge variant="secondary">Sold Out</Badge>
              )}
              {discount > 0 && !isOutOfStock && (
                <Badge variant="destructive">-{discount}%</Badge>
              )}
              {product.featured && !isOutOfStock && !discount && (
                <Badge>Featured</Badge>
              )}
            </div>

            {/* Wishlist Button */}
            <Button
              variant="secondary"
              size="icon"
              className="absolute top-2 right-2 z-10 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={(e) => {
                e.preventDefault();
                handleWishlist();
              }}
            >
              <Heart
                className="h-4 w-4"
                fill={isWishlisted ? "currentColor" : "none"}
              />
            </Button>

            {/* Quick Add Button */}
            {!isOutOfStock && (
              <div className="absolute bottom-4 left-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={(e) => {
                    e.preventDefault();
                    handleQuickAdd();
                  }}
                >
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  Quick Add
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Link>

      <CardFooter className="flex flex-col items-start p-4 pb-0">
        <h3 className="font-medium text-sm lowercase">{product.name}</h3>
        <div className="flex items-center gap-2 mt-1">
          {compareAt && (
            <span className="text-sm text-muted-foreground line-through">
              {formatPrice(compareAt)}
            </span>
          )}
          <span className={`text-sm font-medium ${discount > 0 ? "text-destructive" : ""}`}>
            {formatPrice(price)}
          </span>
        </div>
      </CardFooter>
    </Card>
  );
}
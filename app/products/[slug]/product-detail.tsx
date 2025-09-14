"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Heart, Minus, Plus, ShoppingBag, Star, Truck } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { useCartStore } from "@/store/useCartStore";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface ProductDetailProps {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string;
    price: string;
    compareAt?: string | null;
    sku: string;
    stock: number;
    featured: boolean;
    category: {
      id: string;
      name: string;
      slug: string;
    };
    images: Array<{
      id: string;
      url: string;
      alt?: string | null;
      isPrimary: boolean;
    }>;
    variants: Array<{
      id: string;
      name: string;
      value: string;
      price?: string | null;
      stock: number;
      sku: string;
    }>;
    tags: Array<{
      tag: {
        id: string;
        name: string;
        slug: string;
      };
    }>;
    reviews: Array<{
      id: string;
      rating: number;
      title?: string | null;
      comment?: string | null;
      isVerified: boolean;
      createdAt: Date;
      user: {
        name?: string | null;
        image?: string | null;
      };
    }>;
    avgRating: number;
    reviewCount: number;
  };
}

export default function ProductDetail({ product }: ProductDetailProps) {
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<string | null>(
    product.variants.length > 0 ? product.variants[0].id : null
  );
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const variant = product.variants.find(v => v.id === selectedVariant);
  const price = variant?.price ? parseFloat(variant.price) : parseFloat(product.price);
  const compareAt = product.compareAt ? parseFloat(product.compareAt) : null;
  const discount = compareAt ? Math.round(((compareAt - price) / compareAt) * 100) : 0;
  const stock = variant ? variant.stock : product.stock;
  const isOutOfStock = stock === 0;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      toast.error("Product is out of stock");
      return;
    }

    addItem({
      id: variant ? `${product.id}-${variant.id}` : product.id,
      productId: product.id,
      variantId: variant?.id,
      name: product.name,
      variant: variant ? `${variant.name}: ${variant.value}` : undefined,
      price,
      image: product.images[0]?.url || "",
      sku: variant?.sku || product.sku,
      maxStock: stock,
    }, quantity);
  };

  const handleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    toast.success(
      isWishlisted ? "Removed from wishlist" : "Added to wishlist"
    );
  };

  const handleQuantityChange = (delta: number) => {
    const newQuantity = quantity + delta;
    if (newQuantity >= 1 && newQuantity <= stock) {
      setQuantity(newQuantity);
    }
  };

  const handleImageNavigation = (direction: "prev" | "next") => {
    if (direction === "prev") {
      setSelectedImage((prev) =>
        prev === 0 ? product.images.length - 1 : prev - 1
      );
    } else {
      setSelectedImage((prev) =>
        prev === product.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-[2/3] overflow-hidden bg-muted rounded-lg">
              {product.images.length > 0 && (
                <>
                  <Image
                    src={product.images[selectedImage].url}
                    alt={product.images[selectedImage].alt || product.name}
                    fill
                    className="object-cover"
                    priority
                  />
                  {product.images.length > 1 && (
                    <>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="absolute left-4 top-1/2 -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity"
                        onClick={() => handleImageNavigation("prev")}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="secondary"
                        size="icon"
                        className="absolute right-4 top-1/2 -translate-y-1/2 opacity-0 hover:opacity-100 transition-opacity"
                        onClick={() => handleImageNavigation("next")}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </>
                  )}
                </>
              )}
              {/* Badges */}
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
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
            </div>

            {/* Thumbnail Gallery */}
            {product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.map((image, index) => (
                  <button
                    key={image.id}
                    onClick={() => setSelectedImage(index)}
                    className={cn(
                      "relative aspect-[2/3] overflow-hidden bg-muted rounded-md border-2 transition-colors",
                      selectedImage === index ? "border-primary" : "border-transparent"
                    )}
                  >
                    <Image
                      src={image.url}
                      alt={image.alt || `${product.name} ${index + 1}`}
                      fill
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <a href="/" className="hover:text-foreground">Home</a>
              <span>/</span>
              <a href="/products" className="hover:text-foreground">Products</a>
              <span>/</span>
              <a href={`/products?category=${product.category.slug}`} className="hover:text-foreground">
                {product.category.name}
              </a>
            </div>

            {/* Title & Rating */}
            <div>
              <h1 className="text-3xl font-light lowercase mb-2">{product.name}</h1>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={cn(
                        "h-4 w-4",
                        i < Math.floor(product.avgRating)
                          ? "fill-primary text-primary"
                          : "fill-muted text-muted-foreground"
                      )}
                    />
                  ))}
                  <span className="text-sm text-muted-foreground ml-2">
                    ({product.reviewCount} reviews)
                  </span>
                </div>
                <span className="text-sm text-muted-foreground">
                  SKU: {variant?.sku || product.sku}
                </span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              {compareAt && (
                <span className="text-2xl text-muted-foreground line-through">
                  {formatPrice(compareAt)}
                </span>
              )}
              <span className={cn(
                "text-3xl font-light",
                discount > 0 && "text-destructive"
              )}>
                {formatPrice(price)}
              </span>
              {discount > 0 && (
                <Badge variant="destructive">Save {discount}%</Badge>
              )}
            </div>

            <Separator />

            {/* Variants */}
            {product.variants.length > 0 && (
              <div className="space-y-3">
                <Label className="text-base">Options</Label>
                <RadioGroup
                  value={selectedVariant || ""}
                  onValueChange={setSelectedVariant}
                >
                  {product.variants.map((v) => (
                    <div key={v.id} className="flex items-center space-x-2">
                      <RadioGroupItem value={v.id} id={v.id} />
                      <Label htmlFor={v.id} className="cursor-pointer flex-1">
                        <span>{v.name}: {v.value}</span>
                        {v.price && (
                          <span className="text-sm text-muted-foreground ml-2">
                            ({formatPrice(v.price)})
                          </span>
                        )}
                        {v.stock === 0 && (
                          <span className="text-sm text-destructive ml-2">(Out of stock)</span>
                        )}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              </div>
            )}

            {/* Quantity & Add to Cart */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex items-center border rounded-md">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="px-4 py-2 min-w-[60px] text-center">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleQuantityChange(1)}
                    disabled={quantity >= stock}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <span className="text-sm text-muted-foreground">
                  {stock > 0 ? `${stock} in stock` : "Out of stock"}
                </span>
              </div>

              <div className="flex gap-3">
                <Button
                  className="flex-1"
                  size="lg"
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                >
                  <ShoppingBag className="h-4 w-4 mr-2" />
                  {isOutOfStock ? "Out of Stock" : "Add to Cart"}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleWishlist}
                >
                  <Heart
                    className={cn(
                      "h-4 w-4",
                      isWishlisted && "fill-current"
                    )}
                  />
                </Button>
              </div>
            </div>

            {/* Shipping Info */}
            <div className="bg-muted/30 rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">Free shipping on orders over Rp 500.000</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Estimated delivery: 3-5 business days
              </p>
            </div>

            {/* Tags */}
            {product.tags.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {product.tags.map(({ tag }) => (
                  <Badge key={tag.id} variant="secondary">
                    {tag.name}
                  </Badge>
                ))}
              </div>
            )}

            <Separator />

            {/* Product Details Tabs */}
            <Tabs defaultValue="description" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="reviews">Reviews ({product.reviewCount})</TabsTrigger>
              </TabsList>
              <TabsContent value="description" className="space-y-4 mt-4">
                <p className="text-sm leading-relaxed whitespace-pre-wrap">
                  {product.description}
                </p>
              </TabsContent>
              <TabsContent value="details" className="space-y-4 mt-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Category</span>
                    <span>{product.category.name}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">SKU</span>
                    <span>{variant?.sku || product.sku}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Stock</span>
                    <span>{stock} units</span>
                  </div>
                  {product.tags.length > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Tags</span>
                      <span>{product.tags.map(t => t.tag.name).join(", ")}</span>
                    </div>
                  )}
                </div>
              </TabsContent>
              <TabsContent value="reviews" className="space-y-4 mt-4">
                {product.reviews.length > 0 ? (
                  <div className="space-y-4">
                    {product.reviews.map((review) => (
                      <div key={review.id} className="space-y-2 pb-4 border-b last:border-0">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {review.user.name || "Anonymous"}
                            </span>
                            {review.isVerified && (
                              <Badge variant="secondary" className="text-xs">
                                Verified Purchase
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={cn(
                                  "h-3 w-3",
                                  i < review.rating
                                    ? "fill-primary text-primary"
                                    : "fill-muted text-muted-foreground"
                                )}
                              />
                            ))}
                          </div>
                        </div>
                        {review.title && (
                          <p className="font-medium text-sm">{review.title}</p>
                        )}
                        {review.comment && (
                          <p className="text-sm text-muted-foreground">
                            {review.comment}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    No reviews yet. Be the first to review this product!
                  </p>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </div>
    </div>
  );
}
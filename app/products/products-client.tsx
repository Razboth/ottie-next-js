"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ProductCard from "@/components/products/ProductCard";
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductsClientProps {
  initialData: {
    products: any[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
  };
  categories: any[];
  tags: any[];
  searchParams: any;
}

export default function ProductsClient({
  initialData,
  categories,
  tags,
  searchParams,
}: ProductsClientProps) {
  const router = useRouter();
  const currentSearchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.search || "");
  const [priceRange, setPriceRange] = useState({
    min: searchParams.minPrice || "",
    max: searchParams.maxPrice || "",
  });

  const updateSearchParams = (key: string, value: string | null) => {
    const params = new URLSearchParams(currentSearchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    // Reset to page 1 when filters change
    if (key !== "page") {
      params.set("page", "1");
    }
    router.push(`/products?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateSearchParams("search", searchQuery || null);
  };

  const handlePriceFilter = () => {
    if (priceRange.min) {
      updateSearchParams("minPrice", priceRange.min);
    } else {
      updateSearchParams("minPrice", null);
    }
    if (priceRange.max) {
      updateSearchParams("maxPrice", priceRange.max);
    } else {
      updateSearchParams("maxPrice", null);
    }
  };

  const toggleTag = (tagSlug: string) => {
    const currentTags = searchParams.tags?.split(",") || [];
    const newTags = currentTags.includes(tagSlug)
      ? currentTags.filter((t: string) => t !== tagSlug)
      : [...currentTags, tagSlug];
    updateSearchParams("tags", newTags.length > 0 ? newTags.join(",") : null);
  };

  const clearFilters = () => {
    router.push("/products");
  };

  const selectedTags = searchParams.tags?.split(",") || [];
  const hasActiveFilters =
    searchParams.category ||
    searchParams.search ||
    searchParams.minPrice ||
    searchParams.maxPrice ||
    searchParams.tags;

  const FilterContent = () => (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <Label htmlFor="search" className="text-sm font-medium mb-2">
          Search
        </Label>
        <form onSubmit={handleSearch} className="flex gap-2">
          <Input
            id="search"
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" size="icon" variant="outline">
            <Search className="h-4 w-4" />
          </Button>
        </form>
      </div>

      <Separator />

      {/* Categories */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Categories</Label>
        <div className="space-y-2">
          <Button
            variant={!searchParams.category ? "default" : "ghost"}
            size="sm"
            className="w-full justify-start"
            onClick={() => updateSearchParams("category", null)}
          >
            All Categories
          </Button>
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={
                searchParams.category === category.slug ? "default" : "ghost"
              }
              size="sm"
              className="w-full justify-start"
              onClick={() => updateSearchParams("category", category.slug)}
            >
              {category.name}
            </Button>
          ))}
        </div>
      </div>

      <Separator />

      {/* Price Range */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Price Range</Label>
        <div className="space-y-2">
          <Input
            type="number"
            placeholder="Min price"
            value={priceRange.min}
            onChange={(e) =>
              setPriceRange({ ...priceRange, min: e.target.value })
            }
          />
          <Input
            type="number"
            placeholder="Max price"
            value={priceRange.max}
            onChange={(e) =>
              setPriceRange({ ...priceRange, max: e.target.value })
            }
          />
          <Button
            onClick={handlePriceFilter}
            variant="outline"
            size="sm"
            className="w-full"
          >
            Apply Price Filter
          </Button>
        </div>
      </div>

      <Separator />

      {/* Tags */}
      <div>
        <Label className="text-sm font-medium mb-3 block">Tags</Label>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Badge
              key={tag.id}
              variant={selectedTags.includes(tag.slug) ? "default" : "outline"}
              className="cursor-pointer"
              onClick={() => toggleTag(tag.slug)}
            >
              {tag.name}
            </Badge>
          ))}
        </div>
      </div>

      {hasActiveFilters && (
        <>
          <Separator />
          <Button
            onClick={clearFilters}
            variant="outline"
            className="w-full"
          >
            Clear All Filters
          </Button>
        </>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Desktop Filters */}
      <aside className="hidden lg:block">
        <div className="sticky top-20">
          <h2 className="text-lg font-medium mb-4">Filters</h2>
          <FilterContent />
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-3">
        {/* Mobile Filter & Sort Bar */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            {/* Mobile Filter */}
            <Sheet>
              <SheetTrigger asChild className="lg:hidden">
                <Button variant="outline" size="sm">
                  <Filter className="h-4 w-4 mr-2" />
                  Filters
                  {hasActiveFilters && (
                    <Badge variant="secondary" className="ml-2">
                      Active
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                </SheetHeader>
                <div className="mt-6">
                  <FilterContent />
                </div>
              </SheetContent>
            </Sheet>

            <p className="text-sm text-muted-foreground">
              {initialData.totalCount} products
            </p>
          </div>

          {/* Sort */}
          <Select
            value={searchParams.sort || "newest"}
            onValueChange={(value) => updateSearchParams("sort", value)}
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="name-asc">Name: A to Z</SelectItem>
              <SelectItem value="name-desc">Name: Z to A</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Products Grid */}
        {initialData.products.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {initialData.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {/* Pagination */}
            {initialData.totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    updateSearchParams(
                      "page",
                      String(Math.max(1, initialData.currentPage - 1))
                    )
                  }
                  disabled={initialData.currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <div className="flex gap-1">
                  {[...Array(initialData.totalPages)].map((_, i) => {
                    const page = i + 1;
                    // Show first, last, and nearby pages
                    if (
                      page === 1 ||
                      page === initialData.totalPages ||
                      Math.abs(page - initialData.currentPage) <= 1
                    ) {
                      return (
                        <Button
                          key={page}
                          variant={
                            page === initialData.currentPage
                              ? "default"
                              : "outline"
                          }
                          size="icon"
                          onClick={() => updateSearchParams("page", String(page))}
                        >
                          {page}
                        </Button>
                      );
                    } else if (
                      page === initialData.currentPage - 2 ||
                      page === initialData.currentPage + 2
                    ) {
                      return <span key={page}>...</span>;
                    }
                    return null;
                  })}
                </div>

                <Button
                  variant="outline"
                  size="icon"
                  onClick={() =>
                    updateSearchParams(
                      "page",
                      String(
                        Math.min(
                          initialData.totalPages,
                          initialData.currentPage + 1
                        )
                      )
                    )
                  }
                  disabled={initialData.currentPage === initialData.totalPages}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No products found</p>
            {hasActiveFilters && (
              <Button onClick={clearFilters} variant="outline">
                Clear Filters
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
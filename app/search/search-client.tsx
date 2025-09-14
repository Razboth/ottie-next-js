"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { debounce } from "lodash";
import ProductCard from "@/components/products/ProductCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface SearchClientProps {
  initialResults: {
    products: any[];
    totalCount: number;
    currentPage: number;
    totalPages: number;
  };
  categories: any[];
  popularSearches: string[];
  searchParams: any;
}

export default function SearchClient({
  initialResults,
  categories,
  popularSearches,
  searchParams,
}: SearchClientProps) {
  const router = useRouter();
  const currentSearchParams = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(searchParams.q || "");
  const [isSearching, setIsSearching] = useState(false);

  const updateSearchParams = useCallback(
    (key: string, value: string | null) => {
      const params = new URLSearchParams(currentSearchParams.toString());
      if (value) {
        params.set(key, value);
      } else {
        params.delete(key);
      }
      // Reset to page 1 when search changes
      if (key === "q") {
        params.set("page", "1");
      }
      router.push(`/search?${params.toString()}`);
    },
    [currentSearchParams, router]
  );

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce((query: string) => {
      setIsSearching(false);
      updateSearchParams("q", query || null);
    }, 500),
    [updateSearchParams]
  );

  const handleSearchInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value;
    setSearchQuery(query);
    if (query.length >= 2 || query.length === 0) {
      setIsSearching(true);
      debouncedSearch(query);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    debouncedSearch.cancel();
    setIsSearching(false);
    updateSearchParams("q", searchQuery || null);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    updateSearchParams("q", null);
  };

  const handlePopularSearch = (term: string) => {
    setSearchQuery(term);
    updateSearchParams("q", term);
  };

  const handlePagination = (page: number) => {
    updateSearchParams("page", String(page));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-8">
      {/* Search Bar */}
      <div className="max-w-2xl mx-auto">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search for products..."
            value={searchQuery}
            onChange={handleSearchInput}
            className="pl-12 pr-12 h-12 text-base"
            autoFocus
          />
          {searchQuery && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2"
              onClick={handleClearSearch}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </form>

        {/* Popular Searches */}
        {!searchQuery && popularSearches.length > 0 && (
          <div className="mt-4">
            <p className="text-sm text-muted-foreground mb-2">Popular searches:</p>
            <div className="flex flex-wrap gap-2">
              {popularSearches.map((term) => (
                <Badge
                  key={term}
                  variant="secondary"
                  className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors"
                  onClick={() => handlePopularSearch(term)}
                >
                  {term}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Filters and Sort */}
      {searchQuery && initialResults.totalCount > 0 && (
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
          <div className="flex items-center gap-4">
            <Select
              value={searchParams.category || "all"}
              onValueChange={(value) =>
                updateSearchParams("category", value === "all" ? null : value)
              }
            >
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.slug}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <p className="text-sm text-muted-foreground">
              {initialResults.totalCount} results
            </p>
          </div>

          <Select
            value={searchParams.sort || "relevance"}
            onValueChange={(value) =>
              updateSearchParams("sort", value === "relevance" ? null : value)
            }
          >
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="relevance">Relevance</SelectItem>
              <SelectItem value="newest">Newest</SelectItem>
              <SelectItem value="price-asc">Price: Low to High</SelectItem>
              <SelectItem value="price-desc">Price: High to Low</SelectItem>
              <SelectItem value="name-asc">Name: A to Z</SelectItem>
              <SelectItem value="name-desc">Name: Z to A</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Search Results */}
      {isSearching ? (
        <div className="text-center py-12">
          <div className="inline-flex items-center gap-2">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
            <span className="text-muted-foreground">Searching...</span>
          </div>
        </div>
      ) : searchQuery && initialResults.products.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {initialResults.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Pagination */}
          {initialResults.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-12">
              <Button
                variant="outline"
                onClick={() => handlePagination(initialResults.currentPage - 1)}
                disabled={initialResults.currentPage === 1}
              >
                Previous
              </Button>

              <div className="flex gap-1">
                {[...Array(initialResults.totalPages)].map((_, i) => {
                  const page = i + 1;
                  if (
                    page === 1 ||
                    page === initialResults.totalPages ||
                    Math.abs(page - initialResults.currentPage) <= 1
                  ) {
                    return (
                      <Button
                        key={page}
                        variant={
                          page === initialResults.currentPage
                            ? "default"
                            : "outline"
                        }
                        size="icon"
                        onClick={() => handlePagination(page)}
                      >
                        {page}
                      </Button>
                    );
                  } else if (
                    page === initialResults.currentPage - 2 ||
                    page === initialResults.currentPage + 2
                  ) {
                    return <span key={page}>...</span>;
                  }
                  return null;
                })}
              </div>

              <Button
                variant="outline"
                onClick={() => handlePagination(initialResults.currentPage + 1)}
                disabled={initialResults.currentPage === initialResults.totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      ) : searchQuery ? (
        <div className="text-center py-12">
          <p className="text-lg text-muted-foreground mb-2">
            No results found for "{searchQuery}"
          </p>
          <p className="text-sm text-muted-foreground mb-6">
            Try adjusting your search or browse our categories
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={handleClearSearch}>
              Clear Search
            </Button>
            <Button asChild>
              <a href="/products">Browse All Products</a>
            </Button>
          </div>
        </div>
      ) : (
        <div className="text-center py-12">
          <Search className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-lg text-muted-foreground mb-2">
            Start typing to search
          </p>
          <p className="text-sm text-muted-foreground">
            Search for products by name, description, or category
          </p>
        </div>
      )}
    </div>
  );
}
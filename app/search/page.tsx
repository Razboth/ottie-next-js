import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import SearchClient from "./search-client";
import { Skeleton } from "@/components/ui/skeleton";

interface SearchPageProps {
  searchParams: {
    q?: string;
    category?: string;
    sort?: string;
    page?: string;
  };
}

async function searchProducts(query: string, filters: any = {}) {
  if (!query || query.length < 2) {
    return {
      products: [],
      totalCount: 0,
      currentPage: 1,
      totalPages: 0,
    };
  }

  const page = parseInt(filters.page || "1");
  const limit = 12;
  const skip = (page - 1) * limit;

  const where: any = {
    isActive: true,
    OR: [
      { name: { contains: query, mode: "insensitive" } },
      { description: { contains: query, mode: "insensitive" } },
      { sku: { contains: query, mode: "insensitive" } },
      {
        tags: {
          some: {
            tag: {
              name: { contains: query, mode: "insensitive" },
            },
          },
        },
      },
    ],
  };

  // Category filter
  if (filters.category) {
    const category = await prisma.category.findUnique({
      where: { slug: filters.category },
    });
    if (category) {
      where.categoryId = category.id;
    }
  }

  // Sort options
  let orderBy: any = { _relevance: { fields: ["name"], search: query, sort: "desc" } };
  switch (filters.sort) {
    case "price-asc":
      orderBy = { price: "asc" };
      break;
    case "price-desc":
      orderBy = { price: "desc" };
      break;
    case "name-asc":
      orderBy = { name: "asc" };
      break;
    case "name-desc":
      orderBy = { name: "desc" };
      break;
    case "newest":
      orderBy = { createdAt: "desc" };
      break;
  }

  const [products, totalCount] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: limit,
      include: {
        images: {
          orderBy: { order: "asc" },
        },
        category: true,
      },
    }),
    prisma.product.count({ where }),
  ]);

  // Convert Decimal to string for serialization
  const serializedProducts = products.map((product) => ({
    ...product,
    price: product.price.toString(),
    compareAt: product.compareAt?.toString() || null,
  }));

  return {
    products: serializedProducts,
    totalCount,
    currentPage: page,
    totalPages: Math.ceil(totalCount / limit),
  };
}

async function getCategories() {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
  });
  return categories;
}

async function getPopularSearches() {
  // In a real app, this would track actual search queries
  return [
    "minimal tee",
    "organic cotton",
    "linen shirt",
    "summer collection",
    "essentials",
    "sustainable",
  ];
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = searchParams.q || "";
  const [searchResults, categories, popularSearches] = await Promise.all([
    searchProducts(query, searchParams),
    getCategories(),
    getPopularSearches(),
  ]);

  return (
    <div className="min-h-screen">
      <div className="bg-muted/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-light lowercase">search</h1>
          {query && (
            <p className="text-muted-foreground mt-2">
              {searchResults.totalCount} results for "{query}"
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Suspense
          fallback={
            <div className="space-y-8">
              <Skeleton className="h-12 w-full max-w-2xl mx-auto" />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="space-y-4">
                    <Skeleton className="aspect-[2/3] w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            </div>
          }
        >
          <SearchClient
            initialResults={searchResults}
            categories={categories}
            popularSearches={popularSearches}
            searchParams={searchParams}
          />
        </Suspense>
      </div>
    </div>
  );
}
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import ProductsClient from "./products-client";
import { Skeleton } from "@/components/ui/skeleton";

interface ProductsPageProps {
  searchParams: {
    category?: string;
    sort?: string;
    search?: string;
    page?: string;
    minPrice?: string;
    maxPrice?: string;
    tags?: string;
  };
}

async function getProducts(searchParams: ProductsPageProps["searchParams"]) {
  const page = parseInt(searchParams.page || "1");
  const limit = 12;
  const skip = (page - 1) * limit;

  const where: any = {
    isActive: true,
  };

  // Category filter
  if (searchParams.category) {
    const category = await prisma.category.findUnique({
      where: { slug: searchParams.category },
    });
    if (category) {
      where.categoryId = category.id;
    }
  }

  // Search filter
  if (searchParams.search) {
    where.OR = [
      { name: { contains: searchParams.search, mode: "insensitive" } },
      { description: { contains: searchParams.search, mode: "insensitive" } },
    ];
  }

  // Price filter
  if (searchParams.minPrice || searchParams.maxPrice) {
    where.price = {};
    if (searchParams.minPrice) {
      where.price.gte = parseFloat(searchParams.minPrice);
    }
    if (searchParams.maxPrice) {
      where.price.lte = parseFloat(searchParams.maxPrice);
    }
  }

  // Tags filter
  if (searchParams.tags) {
    const tagSlugs = searchParams.tags.split(",");
    where.tags = {
      some: {
        tag: {
          slug: { in: tagSlugs },
        },
      },
    };
  }

  // Sort options
  let orderBy: any = { createdAt: "desc" };
  switch (searchParams.sort) {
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
        tags: {
          include: {
            tag: true,
          },
        },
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

async function getTags() {
  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
  });
  return tags;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const [data, categories, tags] = await Promise.all([
    getProducts(searchParams),
    getCategories(),
    getTags(),
  ]);

  return (
    <div className="min-h-screen">
      <div className="bg-muted/30 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-light lowercase">all products</h1>
          <p className="text-muted-foreground mt-2">
            Discover our complete collection of minimalist essentials
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Suspense
          fallback={
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="space-y-4">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-40 w-full" />
                <Skeleton className="h-40 w-full" />
              </div>
              <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(9)].map((_, i) => (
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
          <ProductsClient
            initialData={data}
            categories={categories}
            tags={tags}
            searchParams={searchParams}
          />
        </Suspense>
      </div>
    </div>
  );
}
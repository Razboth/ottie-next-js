import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductDetail from "./product-detail";
import ProductRecommendations from "./product-recommendations";

interface ProductPageProps {
  params: {
    slug: string;
  };
}

async function getProduct(slug: string) {
  const product = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: {
        orderBy: { order: "asc" },
      },
      category: true,
      variants: {
        orderBy: { createdAt: "asc" },
      },
      tags: {
        include: {
          tag: true,
        },
      },
      reviews: {
        include: {
          user: {
            select: {
              name: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!product) {
    notFound();
  }

  // Calculate average rating
  const avgRating = product.reviews.length > 0
    ? product.reviews.reduce((acc, review) => acc + review.rating, 0) / product.reviews.length
    : 0;

  // Convert Decimal to string for serialization
  return {
    ...product,
    price: product.price.toString(),
    compareAt: product.compareAt?.toString() || null,
    variants: product.variants.map(variant => ({
      ...variant,
      price: variant.price?.toString() || null,
    })),
    avgRating,
    reviewCount: product.reviews.length,
  };
}

async function getRelatedProducts(categoryId: string, currentProductId: string) {
  const products = await prisma.product.findMany({
    where: {
      categoryId,
      id: { not: currentProductId },
      isActive: true,
    },
    include: {
      images: {
        orderBy: { order: "asc" },
      },
    },
    take: 4,
  });

  return products.map(product => ({
    ...product,
    price: product.price.toString(),
    compareAt: product.compareAt?.toString() || null,
  }));
}

export async function generateMetadata({ params }: ProductPageProps) {
  const product = await getProduct(params.slug);

  return {
    title: `${product.name} | OTTIE`,
    description: product.description,
    openGraph: {
      title: product.name,
      description: product.description,
      images: product.images[0]?.url ? [product.images[0].url] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await getProduct(params.slug);
  const relatedProducts = await getRelatedProducts(product.categoryId, product.id);

  return (
    <>
      <ProductDetail product={product} />
      {relatedProducts.length > 0 && (
        <ProductRecommendations products={relatedProducts} />
      )}
    </>
  );
}
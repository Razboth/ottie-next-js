import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const featured = searchParams.get("featured") === "true";
    const categorySlug = searchParams.get("category");
    const limit = parseInt(searchParams.get("limit") || "12");

    const where: any = {
      isActive: true,
    };

    if (featured) {
      where.featured = true;
    }

    if (categorySlug) {
      const category = await prisma.category.findUnique({
        where: { slug: categorySlug },
      });
      if (category) {
        where.categoryId = category.id;
      }
    }

    const products = await prisma.product.findMany({
      where,
      take: limit,
      include: {
        images: {
          orderBy: { order: "asc" },
        },
        category: true,
        variants: true,
        tags: {
          include: {
            tag: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: "Failed to fetch products" },
      { status: 500 }
    );
  }
}
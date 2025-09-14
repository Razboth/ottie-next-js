import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const admin = await prisma.user.upsert({
    where: { email: "admin@ottie.com" },
    update: {},
    create: {
      email: "admin@ottie.com",
      name: "Admin User",
      password: adminPassword,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });

  // Create test user
  const userPassword = await bcrypt.hash("user123", 10);
  const user = await prisma.user.upsert({
    where: { email: "user@ottie.com" },
    update: {},
    create: {
      email: "user@ottie.com",
      name: "Test User",
      password: userPassword,
      role: "USER",
      emailVerified: new Date(),
    },
  });

  // Create categories
  const womenCategory = await prisma.category.upsert({
    where: { slug: "women" },
    update: {},
    create: {
      name: "Women",
      slug: "women",
      description: "Women's clothing collection",
      order: 1,
      isActive: true,
    },
  });

  const topsCategory = await prisma.category.upsert({
    where: { slug: "tops" },
    update: {},
    create: {
      name: "Tops",
      slug: "tops",
      description: "Shirts, blouses, and t-shirts",
      parentId: womenCategory.id,
      order: 1,
      isActive: true,
    },
  });

  const bottomsCategory = await prisma.category.upsert({
    where: { slug: "bottoms" },
    update: {},
    create: {
      name: "Bottoms",
      slug: "bottoms",
      description: "Pants, skirts, and shorts",
      parentId: womenCategory.id,
      order: 2,
      isActive: true,
    },
  });

  const dressesCategory = await prisma.category.upsert({
    where: { slug: "dresses" },
    update: {},
    create: {
      name: "Dresses",
      slug: "dresses",
      description: "Dresses and jumpsuits",
      parentId: womenCategory.id,
      order: 3,
      isActive: true,
    },
  });

  // Create tags
  const tags = await Promise.all([
    prisma.tag.upsert({
      where: { slug: "organic" },
      update: {},
      create: { name: "Organic", slug: "organic" },
    }),
    prisma.tag.upsert({
      where: { slug: "sustainable" },
      update: {},
      create: { name: "Sustainable", slug: "sustainable" },
    }),
    prisma.tag.upsert({
      where: { slug: "new-arrival" },
      update: {},
      create: { name: "New Arrival", slug: "new-arrival" },
    }),
    prisma.tag.upsert({
      where: { slug: "best-seller" },
      update: {},
      create: { name: "Best Seller", slug: "best-seller" },
    }),
    prisma.tag.upsert({
      where: { slug: "limited-edition" },
      update: {},
      create: { name: "Limited Edition", slug: "limited-edition" },
    }),
  ]);

  // Create products
  const products = [
    {
      name: "Structured Blazer",
      slug: "structured-blazer",
      description: "A timeless structured blazer crafted from premium wool blend. Features a tailored fit with notched lapels and single-button closure. Perfect for both professional and casual occasions.",
      price: 2450000,
      sku: "BLZ-001",
      stock: 50,
      categoryId: topsCategory.id,
      featured: true,
    },
    {
      name: "Organic Cotton Tee",
      slug: "organic-cotton-tee",
      description: "Essential organic cotton t-shirt with a relaxed fit. Made from 100% GOTS certified organic cotton. Soft, breathable, and perfect for everyday wear.",
      price: 650000,
      sku: "TEE-001",
      stock: 100,
      categoryId: topsCategory.id,
      featured: true,
    },
    {
      name: "Wide Leg Trousers",
      slug: "wide-leg-trousers",
      description: "Contemporary wide-leg trousers with a high waist and flowing silhouette. Made from sustainable viscose blend for ultimate comfort and style.",
      price: 1850000,
      sku: "TRS-001",
      stock: 30,
      categoryId: bottomsCategory.id,
      featured: true,
    },
    {
      name: "Silk Slip Dress",
      slug: "silk-slip-dress",
      description: "Elegant silk slip dress with adjustable straps and bias cut. Luxuriously soft 100% mulberry silk that drapes beautifully.",
      price: 2950000,
      compareAt: 4200000,
      sku: "DRS-001",
      stock: 20,
      categoryId: dressesCategory.id,
      featured: true,
    },
    {
      name: "Linen Shirt",
      slug: "linen-shirt",
      description: "Classic linen shirt with mother-of-pearl buttons. Breathable and perfect for warm weather. Features a relaxed fit and curved hem.",
      price: 1450000,
      sku: "SHT-001",
      stock: 40,
      categoryId: topsCategory.id,
    },
    {
      name: "Midi Skirt",
      slug: "midi-skirt",
      description: "Versatile midi skirt with side zipper closure. Made from a comfortable stretch fabric that moves with you.",
      price: 1650000,
      sku: "SKT-001",
      stock: 35,
      categoryId: bottomsCategory.id,
    },
  ];

  for (const productData of products) {
    const product = await prisma.product.create({
      data: {
        ...productData,
        images: {
          create: [
            {
              url: `https://images.unsplash.com/photo-${Math.random() > 0.5 ? '1551028719-00167b16eac5' : '1583744946564-b52ac1c389c8'}?w=800&h=1200&fit=crop`,
              alt: productData.name,
              isPrimary: true,
              order: 0,
            },
            {
              url: `https://images.unsplash.com/photo-${Math.random() > 0.5 ? '1591047139829-d91aecb6caea' : '1521572163474-6864f9cf17ab'}?w=800&h=1200&fit=crop`,
              alt: `${productData.name} - Alternative view`,
              isPrimary: false,
              order: 1,
            },
          ],
        },
        variants: {
          create: [
            { name: "Size", value: "XS", stock: 10, sku: `${productData.sku}-XS` },
            { name: "Size", value: "S", stock: 15, sku: `${productData.sku}-S` },
            { name: "Size", value: "M", stock: 20, sku: `${productData.sku}-M` },
            { name: "Size", value: "L", stock: 15, sku: `${productData.sku}-L` },
            { name: "Size", value: "XL", stock: 10, sku: `${productData.sku}-XL` },
          ],
        },
      },
    });

    // Add tags to products
    if (productData.name.includes("Organic")) {
      await prisma.productTag.create({
        data: {
          productId: product.id,
          tagId: tags.find(t => t.slug === "organic")!.id,
        },
      });
    }

    if (productData.featured) {
      await prisma.productTag.create({
        data: {
          productId: product.id,
          tagId: tags.find(t => t.slug === "best-seller")!.id,
        },
      });
    }

    await prisma.productTag.create({
      data: {
        productId: product.id,
        tagId: tags.find(t => t.slug === "sustainable")!.id,
      },
    });
  }

  // Create hero slides
  await prisma.heroSlide.createMany({
    data: [
      {
        title: "Essential Minimalism",
        subtitle: "Timeless pieces for the modern wardrobe",
        imageUrl: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&h=900&fit=crop",
        linkUrl: "/collections",
        linkText: "Explore Collection",
        order: 0,
        isActive: true,
      },
      {
        title: "New Arrivals",
        subtitle: "Discover the latest additions to our collection",
        imageUrl: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600&h=900&fit=crop",
        linkUrl: "/products/new",
        linkText: "Shop Now",
        order: 1,
        isActive: true,
      },
      {
        title: "Summer Collection",
        subtitle: "Light, breathable fabrics for warm days",
        imageUrl: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1600&h=900&fit=crop",
        linkUrl: "/collections/summer",
        linkText: "View Collection",
        order: 2,
        isActive: true,
      },
    ],
  });

  // Create featured sections
  await prisma.featuredSection.createMany({
    data: [
      {
        title: "Best Sellers",
        subtitle: "Our most loved pieces",
        type: "products",
        config: { productIds: [], limit: 4 },
        order: 0,
        isActive: true,
      },
      {
        title: "Shop by Category",
        subtitle: "Find what you're looking for",
        type: "categories",
        config: { categoryIds: [], showImages: true },
        order: 1,
        isActive: true,
      },
    ],
  });

  // Create discount codes
  await prisma.discount.createMany({
    data: [
      {
        code: "WELCOME10",
        description: "10% off for new customers",
        type: "PERCENTAGE",
        value: 10,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year
        isActive: true,
      },
      {
        code: "SUMMER20",
        description: "Summer sale - 20% off",
        type: "PERCENTAGE",
        value: 20,
        minPurchase: 1000000,
        validFrom: new Date(),
        validTo: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days
        isActive: true,
      },
    ],
  });

  console.log("✅ Database seeded successfully!");
  console.log("\n📧 Test accounts created:");
  console.log("Admin: admin@ottie.com / admin123");
  console.log("User: user@ottie.com / user123");
}

main()
  .catch((e) => {
    console.error("Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
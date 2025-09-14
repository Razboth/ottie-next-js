import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import ProductCard from "@/components/products/ProductCard";
import { Button } from "@/components/ui/button";

async function getFeaturedProducts() {
  const products = await prisma.product.findMany({
    where: {
      featured: true,
      isActive: true,
    },
    include: {
      images: {
        orderBy: { order: "asc" },
      },
    },
    take: 4,
  });

  // Convert Decimal to string for serialization
  return products.map(product => ({
    ...product,
    price: product.price.toString(),
    compareAt: product.compareAt?.toString() || null,
  }));
}

async function getHeroSlides() {
  const slides = await prisma.heroSlide.findMany({
    where: { isActive: true },
    orderBy: { order: "asc" },
    take: 1,
  });
  return slides;
}

export default async function Home() {
  const [featuredProducts, heroSlides] = await Promise.all([
    getFeaturedProducts(),
    getHeroSlides(),
  ]);

  const heroSlide = heroSlides[0];

  return (
    <>
      {/* Hero Section */}
      <section className="relative h-[90vh] min-h-[600px] overflow-hidden">
        <Image
          src={heroSlide?.imageUrl || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600&h=900&fit=crop"}
          alt="Hero"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 flex items-center justify-center text-center text-white">
          <div className="max-w-2xl px-4">
            <h1 className="text-5xl md:text-6xl font-light mb-4 tracking-wider lowercase">
              {heroSlide?.title || "Essential Minimalism"}
            </h1>
            <p className="text-lg md:text-xl mb-8 font-light">
              {heroSlide?.subtitle || "Timeless pieces for the modern wardrobe"}
            </p>
            <Button asChild size="lg" variant="secondary">
              <Link href={heroSlide?.linkUrl || "/collections"}>
                {heroSlide?.linkText || "explore collection"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: "new arrivals",
                image: "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&h=800&fit=crop",
                href: "/products/new",
              },
              {
                title: "essentials",
                image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600&h=800&fit=crop",
                href: "/collections/essentials",
              },
              {
                title: "limited edition",
                image: "https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&h=800&fit=crop",
                href: "/collections/limited",
              },
            ].map((category) => (
              <Link
                key={category.title}
                href={category.href}
                className="group relative overflow-hidden rounded-lg"
              >
                <div className="aspect-[3/4] relative">
                  <Image
                    src={category.image}
                    alt={category.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-0 left-0 p-6 text-white">
                    <h3 className="text-2xl font-light mb-2">{category.title}</h3>
                    <span className="text-sm border-b border-white pb-1">
                      shop now
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Best Sellers / Featured Products */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-3xl font-light lowercase">best sellers</h2>
            <Button variant="link" asChild>
              <Link href="/products">view all</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Lookbook Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-light mb-6 lowercase">
                lookbook ss24
              </h2>
              <p className="text-muted-foreground mb-8 leading-relaxed">
                Discover our latest collection inspired by minimalist aesthetics
                and sustainable practices. Each piece is thoughtfully designed to
                transcend seasons and trends.
              </p>
              <Button variant="outline" asChild>
                <Link href="/lookbook">
                  view lookbook
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <Image
                src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=500&fit=crop"
                alt="Lookbook 1"
                width={400}
                height={500}
                className="w-full h-auto rounded-lg"
              />
              <Image
                src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=400&h=500&fit=crop"
                alt="Lookbook 2"
                width={400}
                height={500}
                className="w-full h-auto rounded-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-light text-center mb-12 lowercase">
            our values
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="w-16 h-16 mx-auto mb-4 border-2 border-primary rounded-full flex items-center justify-center">
                <span className="text-2xl">✓</span>
              </div>
              <h3 className="text-lg font-medium mb-2">Sustainable</h3>
              <p className="text-sm text-muted-foreground">
                Ethically sourced materials and responsible production
              </p>
            </div>
            <div>
              <div className="w-16 h-16 mx-auto mb-4 border-2 border-primary rounded-full flex items-center justify-center">
                <span className="text-2xl">♻</span>
              </div>
              <h3 className="text-lg font-medium mb-2">Timeless</h3>
              <p className="text-sm text-muted-foreground">
                Classic designs that transcend seasonal trends
              </p>
            </div>
            <div>
              <div className="w-16 h-16 mx-auto mb-4 border-2 border-primary rounded-full flex items-center justify-center">
                <span className="text-2xl">✦</span>
              </div>
              <h3 className="text-lg font-medium mb-2">Quality</h3>
              <p className="text-sm text-muted-foreground">
                Premium materials and expert craftsmanship
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
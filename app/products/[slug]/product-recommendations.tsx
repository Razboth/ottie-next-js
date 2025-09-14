import ProductCard from "@/components/products/ProductCard";

interface ProductRecommendationsProps {
  products: Array<{
    id: string;
    name: string;
    slug: string;
    price: string;
    compareAt?: string | null;
    stock: number;
    featured: boolean;
    images: Array<{
      url: string;
      alt?: string | null;
      isPrimary: boolean;
    }>;
  }>;
}

export default function ProductRecommendations({ products }: ProductRecommendationsProps) {
  return (
    <section className="py-16 bg-muted/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-light lowercase mb-8">you might also like</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
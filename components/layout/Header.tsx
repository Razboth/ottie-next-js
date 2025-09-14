"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { useCartStore } from "@/store/useCartStore";
import { Search, Heart, ShoppingBag, Menu, X, User } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Header() {
  const { data: session } = useSession();
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const { getTotalItems, toggleCart } = useCartStore();
  const cartItemCount = getTotalItems();

  const navigation = [
    { name: "new arrivals", href: "/products/new" },
    { name: "collections", href: "/collections" },
    { name: "sale", href: "/products/sale" },
    { name: "about", href: "/about" },
    { name: "lookbook", href: "/lookbook" },
  ];

  return (
    <>
      <div className="bg-gray-50 text-center py-2 text-sm">
        <p>Free shipping on orders over Rp 1.500.000</p>
      </div>

      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2"
            >
              {isMobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <Link href="/" className="text-2xl font-light tracking-widest">
              OTTIE
            </Link>

            <div className="hidden lg:flex items-center space-x-8 flex-1 justify-center">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="text-sm tracking-wide hover:text-gray-600 transition lowercase"
                >
                  {item.name}
                </Link>
              ))}
            </div>

            <div className="flex items-center space-x-4">
              <Link
                href="/search"
                className="p-2 hover:bg-gray-100 rounded-full transition"
              >
                <Search className="h-5 w-5" />
              </Link>

              {session ? (
                <div className="relative group">
                  <button className="p-2 hover:bg-gray-100 rounded-full transition">
                    <User className="h-5 w-5" />
                  </button>
                  <div className="absolute right-0 mt-2 w-48 bg-white border rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    <Link
                      href="/account"
                      className="block px-4 py-2 text-sm hover:bg-gray-100"
                    >
                      My Account
                    </Link>
                    <Link
                      href="/account/orders"
                      className="block px-4 py-2 text-sm hover:bg-gray-100"
                    >
                      Orders
                    </Link>
                    {session.user?.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        className="block px-4 py-2 text-sm hover:bg-gray-100"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={() => signOut()}
                      className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-100"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  href="/auth/signin"
                  className="p-2 hover:bg-gray-100 rounded-full transition"
                >
                  <User className="h-5 w-5" />
                </Link>
              )}

              <Link
                href="/wishlist"
                className="p-2 hover:bg-gray-100 rounded-full transition"
              >
                <Heart className="h-5 w-5" />
              </Link>

              <button
                onClick={toggleCart}
                className="relative p-2 hover:bg-gray-100 rounded-full transition"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-black text-white text-xs flex items-center justify-center">
                    {cartItemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </nav>

        {/* Mobile Menu */}
        <div
          className={cn(
            "lg:hidden fixed inset-0 top-16 bg-white z-40 transform transition-transform",
            isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          )}
        >
          <nav className="p-4 space-y-4">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className="block py-2 text-lg lowercase"
              >
                {item.name}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      {/* Quick Search Modal */}
      {isSearchOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center pt-20">
          <div className="bg-white w-full max-w-2xl p-6 rounded-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl">Quick Search</h2>
              <button
                onClick={() => setIsSearchOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery) {
                  router.push(`/search?q=${encodeURIComponent(searchQuery)}`);
                  setIsSearchOpen(false);
                  setSearchQuery("");
                }
              }}
            >
              <input
                type="text"
                placeholder="Search for products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-black"
                autoFocus
              />
            </form>
            <div className="mt-4">
              <p className="text-sm text-gray-500 mb-2">Popular searches:</p>
              <div className="flex flex-wrap gap-2">
                {["minimal tee", "organic cotton", "linen shirt", "essentials"].map(
                  (term) => (
                    <button
                      key={term}
                      onClick={() => {
                        router.push(`/search?q=${encodeURIComponent(term)}`);
                        setIsSearchOpen(false);
                        setSearchQuery("");
                      }}
                      className="px-3 py-1 border rounded-full text-sm hover:bg-gray-100"
                    >
                      {term}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
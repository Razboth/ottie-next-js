import Link from "next/link";
import { Instagram, Facebook, Twitter, Mail } from "lucide-react";

export default function Footer() {
  const footerLinks = {
    shop: [
      { name: "New Arrivals", href: "/products/new" },
      { name: "Collections", href: "/collections" },
      { name: "Sale", href: "/products/sale" },
      { name: "Gift Cards", href: "/gift-cards" },
    ],
    about: [
      { name: "Our Story", href: "/about" },
      { name: "Sustainability", href: "/sustainability" },
      { name: "Press", href: "/press" },
      { name: "Careers", href: "/careers" },
    ],
    help: [
      { name: "Contact Us", href: "/contact" },
      { name: "Shipping & Returns", href: "/shipping-returns" },
      { name: "Size Guide", href: "/size-guide" },
      { name: "Care Instructions", href: "/care" },
    ],
  };

  return (
    <footer className="bg-gray-50 mt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-2xl font-light tracking-widest mb-4">OTTIE</h3>
            <p className="text-sm text-gray-600 mb-4">
              Modern minimalist fashion for the conscious consumer
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="p-2 border rounded-full hover:bg-black hover:text-white transition"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="#"
                className="p-2 border rounded-full hover:bg-black hover:text-white transition"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="#"
                className="p-2 border rounded-full hover:bg-black hover:text-white transition"
              >
                <Twitter className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-medium mb-4 lowercase">shop</h4>
            <ul className="space-y-2">
              {footerLinks.shop.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-600 hover:text-black transition"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-medium mb-4 lowercase">about</h4>
            <ul className="space-y-2">
              {footerLinks.about.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-600 hover:text-black transition"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-medium mb-4 lowercase">help</h4>
            <ul className="space-y-2">
              {footerLinks.help.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-sm text-gray-600 hover:text-black transition"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-8 border-t">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-sm text-gray-600">
              © 2024 OTTIE. All rights reserved.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <Link
                href="/privacy"
                className="text-sm text-gray-600 hover:text-black"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-sm text-gray-600 hover:text-black"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white border-t">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="max-w-md mx-auto text-center">
            <h3 className="text-lg font-light mb-2 lowercase">stay in touch</h3>
            <p className="text-sm text-gray-600 mb-4">
              Subscribe to receive updates on new collections and exclusive offers
            </p>
            <form className="flex gap-2">
              <input
                type="email"
                placeholder="your email"
                className="flex-1 px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-black"
              />
              <button
                type="submit"
                className="px-6 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>
    </footer>
  );
}
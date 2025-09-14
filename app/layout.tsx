import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/HeaderNew";
import Footer from "@/components/layout/Footer";
import CartSidebar from "@/components/cart/CartSidebarNew";
import { Providers } from "./providers";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "OTTIE - Modern Minimalist Fashion",
  description: "Discover timeless pieces for the modern wardrobe. Sustainable, minimalist fashion designed to transcend seasons.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <Header />
          <CartSidebar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <Toaster richColors position="bottom-right" />
        </Providers>
      </body>
    </html>
  );
}

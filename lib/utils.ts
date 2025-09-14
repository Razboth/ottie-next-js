import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(
  price: number | string,
  currency: string = "IDR"
): string {
  const numericPrice = typeof price === "string" ? parseFloat(price) : price;

  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(numericPrice);
}

export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w\-]+/g, "")
    .replace(/\-\-+/g, "-");
}

export function generateSKU(productName: string, variantName?: string): string {
  const base = productName
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase();
  const variant = variantName
    ? "-" +
      variantName
        .split(" ")
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase()
    : "";
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${base}${variant}-${random}`;
}

export function calculateDiscount(
  price: number,
  discountType: "PERCENTAGE" | "FIXED",
  discountValue: number
): number {
  if (discountType === "PERCENTAGE") {
    return price * (discountValue / 100);
  }
  return Math.min(discountValue, price);
}

export function getImageUrl(url: string): string {
  if (url.startsWith("http")) {
    return url;
  }
  return `${process.env.NEXT_PUBLIC_APP_URL}${url}`;
}

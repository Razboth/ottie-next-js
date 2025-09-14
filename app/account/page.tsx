import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AccountDashboard from "./account-dashboard";

export default async function AccountPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    redirect("/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: {
      orders: {
        orderBy: { createdAt: "desc" },
        take: 5,
      },
      addresses: {
        orderBy: { isDefault: "desc" },
      },
      wishlist: {
        include: {
          product: {
            include: {
              images: {
                where: { isPrimary: true },
                take: 1,
              },
            },
          },
        },
      },
    },
  });

  if (!user) {
    redirect("/auth/signin");
  }

  // Convert Decimal values to strings for serialization
  const serializedUser = {
    ...user,
    orders: user.orders.map(order => ({
      ...order,
      subtotal: order.subtotal.toString(),
      tax: order.tax.toString(),
      shipping: order.shipping.toString(),
      discount: order.discount.toString(),
      total: order.total.toString(),
    })),
    wishlist: user.wishlist.map(item => ({
      ...item,
      product: {
        ...item.product,
        price: item.product.price.toString(),
        compareAt: item.product.compareAt?.toString() || null,
      },
    })),
  };

  return <AccountDashboard user={serializedUser} />;
}
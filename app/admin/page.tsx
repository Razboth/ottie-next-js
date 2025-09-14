import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminDashboard from "./admin-dashboard";

export default async function AdminPage() {
  const session = await getServerSession(authOptions);

  // Check if user is admin
  if (!session?.user?.email) {
    redirect("/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
  });

  if (user?.role !== "ADMIN") {
    redirect("/");
  }

  // Get dashboard stats
  const [
    totalProducts,
    totalOrders,
    totalUsers,
    totalRevenue,
    recentOrders,
    lowStockProducts,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.order.count(),
    prisma.user.count(),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { paymentStatus: "SUCCESS" },
    }),
    prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { name: true, email: true },
        },
      },
    }),
    prisma.product.findMany({
      where: { stock: { lte: 10 } },
      take: 5,
      include: {
        images: {
          where: { isPrimary: true },
          take: 1,
        },
      },
    }),
  ]);

  const stats = {
    totalProducts,
    totalOrders,
    totalUsers,
    totalRevenue: totalRevenue._sum.total?.toString() || "0",
    recentOrders: recentOrders.map(order => ({
      ...order,
      total: order.total.toString(),
      subtotal: order.subtotal.toString(),
      tax: order.tax.toString(),
      shipping: order.shipping.toString(),
      discount: order.discount.toString(),
    })),
    lowStockProducts: lowStockProducts.map(product => ({
      ...product,
      price: product.price.toString(),
      compareAt: product.compareAt?.toString() || null,
    })),
  };

  return <AdminDashboard stats={stats} />;
}
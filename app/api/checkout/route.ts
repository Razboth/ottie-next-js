import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  return `OTT-${timestamp}-${random}`;
}

export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    const data = await request.json();

    const {
      items,
      shippingAddress,
      billingAddress,
      paymentMethod,
      subtotal,
      shipping,
      tax,
      discount,
      total,
    } = data;

    // Create order
    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: session?.user?.id || null,
        email: shippingAddress.email,
        status: "PENDING",
        paymentStatus: "PENDING",
        paymentMethod,
        subtotal,
        tax,
        shipping,
        discount,
        total,
        shippingAddress,
        billingAddress,
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            variantId: item.variantId || null,
            name: item.name || "Product",
            price: item.price,
            quantity: item.quantity,
            total: item.price * item.quantity,
          })),
        },
      },
    });

    // Update product stock
    for (const item of items) {
      if (item.variantId) {
        await prisma.productVariant.update({
          where: { id: item.variantId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      } else {
        await prisma.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });
      }
    }

    // If payment method is Midtrans, create payment token
    if (paymentMethod === "midtrans") {
      // In a real implementation, you would integrate with Midtrans API here
      // For now, we'll simulate a payment URL
      const paymentUrl = `/checkout/payment-simulation?orderId=${order.id}`;

      return NextResponse.json({
        orderId: order.id,
        orderNumber: order.orderNumber,
        paymentUrl,
      });
    }

    // For other payment methods, mark as processing
    if (paymentMethod === "bank_transfer" || paymentMethod === "cod") {
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: "PROCESSING",
          paymentStatus: paymentMethod === "cod" ? "PENDING" : "PROCESSING",
        },
      });
    }

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.orderNumber,
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { error: "Failed to process order" },
      { status: 500 }
    );
  }
}
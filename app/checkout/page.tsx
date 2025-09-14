import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import CheckoutClient from "./checkout-client";

export default async function CheckoutPage() {
  const session = await getServerSession(authOptions);

  // Optional: You can allow guest checkout by removing this check
  if (!session?.user?.email) {
    redirect("/auth/signin?callbackUrl=/checkout");
  }

  return <CheckoutClient user={session?.user} />;
}
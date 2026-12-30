import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { getPolar } from "@/lib/polar";

export const runtime = "nodejs";

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return Response.redirect(new URL("/login", process.env.BETTER_AUTH_URL), 302);
  }

  const productId = process.env.POLAR_PRODUCT_ID;
  const appUrl = process.env.BETTER_AUTH_URL;
  if (!productId || !appUrl) {
    return Response.json({ error: "Polar checkout is not configured" }, { status: 503 });
  }

  const checkout = await getPolar().checkouts.create({
    products: [productId],
    external_customer_id: session.user.id,
    customer_email: session.user.email,
    success_url: new URL("/workflows?checkout_id={CHECKOUT_ID}", appUrl).toString(),
    return_url: new URL("/workflows", appUrl).toString(),
  });

  return Response.redirect(checkout.url, 302);
}

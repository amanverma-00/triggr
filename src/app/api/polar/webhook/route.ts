import { webhooks } from "@polar-sh/sdk/2026-10";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const secret = process.env.POLAR_WEBHOOK_SECRET;

  if (!secret) {
    return Response.json(
      { error: "POLAR_WEBHOOK_SECRET is not configured" },
      { status: 503 },
    );
  }

  const body = await request.text();
  const headers = {
    "webhook-id": request.headers.get("webhook-id") ?? "",
    "webhook-timestamp": request.headers.get("webhook-timestamp") ?? "",
    "webhook-signature": request.headers.get("webhook-signature") ?? "",
  };

  try {
    const event = await webhooks.validateEvent(body, headers, secret);

    switch (event.type) {
      case "order.paid":
      case "subscription.active":
      case "subscription.canceled":
      case "subscription.uncanceled":
      case "subscription.revoked":
        console.info(`[Polar] Received ${event.type}`, event.data.id);
        break;
      default:
        console.info(`[Polar] Ignored ${event.type}`);
    }

    return Response.json({ received: true }, { status: 202 });
  } catch (error) {
    if (error instanceof webhooks.PolarWebhookVerificationError) {
      return Response.json({ received: false }, { status: 403 });
    }

    if (error instanceof webhooks.PolarWebhookUnknownTypeError) {
      return Response.json({ received: true }, { status: 202 });
    }

    return Response.json({ received: false }, { status: 400 });
  }
}

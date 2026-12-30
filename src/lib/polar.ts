import "server-only";
import { createPolar } from "@polar-sh/sdk/2026-10";

export function getPolar() {
  const accessToken = process.env.POLAR_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error("POLAR_ACCESS_TOKEN is not configured");
  }

  return createPolar({ accessToken, environment: "production" });
}

export async function hasActiveSubscription(userId: string) {
  const productId = process.env.POLAR_PRODUCT_ID;
  const trialProductId = process.env.POLAR_TRIAL_PRODUCT_ID;
  if (!productId) {
    throw new Error("POLAR_PRODUCT_ID is not configured");
  }

  try {
    const state = await getPolar().customers.getStateExternal(userId);
    return state.active_subscriptions.some(
      (subscription) =>
        subscription.product_id === productId ||
        (Boolean(trialProductId) && subscription.product_id === trialProductId),
    );
  } catch (error) {
    // Polar has no customer record before the first checkout.
    if (typeof error === "object" && error !== null && "statusCode" in error && error.statusCode === 404) {
      return false;
    }
    throw error;
  }
}

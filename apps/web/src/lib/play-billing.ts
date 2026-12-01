"use client";

/**
 * APB-01, APB-02: inside the Play Store app (a Trusted Web Activity), plans are bought with Google
 * Play Billing through the Digital Goods API and the Payment Request API; the app never links out
 * to web checkout. The purchase token goes to our server, which verifies it with the Play Developer
 * API and turns on Plus for the account, so a plan bought in either place works in both.
 */

export const PLAY_BILLING = "https://play.google.com/billing";
const APP_FLAG = "plusmcq-play-app";
/** The Android package the TWA is published under; it also appears in assetlinks.json (OFF-05). */
export const ANDROID_PACKAGE = "io.plusmcq.app";

export const skuFor = (plan: string, months: number) => `${plan}_${months}m`;

/** True inside the Android app. The TWA opens with an android-app:// referrer on its first page only, so the answer is remembered for the visit. */
export function inPlayApp(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const params = new URLSearchParams(location.search);
    if (document.referrer.startsWith(`android-app://${ANDROID_PACKAGE}`) || params.get("app") === "android") sessionStorage.setItem(APP_FLAG, "1");
    if (params.get("app") === "web") sessionStorage.removeItem(APP_FLAG);
    return sessionStorage.getItem(APP_FLAG) === "1";
  } catch {
    return false;
  }
}

interface DigitalGoodsService {
  getDetails(ids: string[]): Promise<{ itemId: string; title: string; price: { currency: string; value: string } }[]>;
}
type WithGoods = Window & { getDigitalGoodsService?: (provider: string) => Promise<DigitalGoodsService> };

/** Whether this phone can run a real Play purchase (Chrome in a TWA with Digital Goods). */
export const canUsePlay = () => typeof window !== "undefined" && "getDigitalGoodsService" in window && "PaymentRequest" in window;

export type PlayResult = { status: "purchased"; token: string } | { status: "cancelled" } | { status: "unavailable" };

/** Runs the Play purchase sheet for one subscription SKU. */
export async function buyWithPlay(sku: string): Promise<PlayResult> {
  const w = window as WithGoods;
  if (!w.getDigitalGoodsService) return { status: "unavailable" };
  try {
    const service = await w.getDigitalGoodsService(PLAY_BILLING);
    const [item] = await service.getDetails([sku]);
    if (!item) return { status: "unavailable" };
    const request = new PaymentRequest([{ supportedMethods: PLAY_BILLING, data: { sku } }], { total: { label: item.title, amount: item.price } });
    const response = await request.show();
    const token = (response.details as { purchaseToken?: string }).purchaseToken ?? "";
    // The server verifies the token with Google before Plus turns on; then the sheet closes.
    await response.complete("success");
    return token ? { status: "purchased", token } : { status: "cancelled" };
  } catch (e) {
    return (e as DOMException)?.name === "AbortError" ? { status: "cancelled" } : { status: "unavailable" };
  }
}

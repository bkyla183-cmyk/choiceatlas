/**
 * Product evidence and merchant offers are separate records.
 * Empty arrays are intentional: never seed fictitious products, prices or merchants.
 */
export type EvidenceSource = {
  url: string; publisher: string; checkedAt: string; market?: string;
  evidenceType: "manufacturer" | "independent-review" | "regulatory" | "retailer" | "hands-on";
};
export type ProductImage = { src: string; alt: string; sourceUrl: string; usageRights: "manufacturer-press" | "licensed" | "original" | "user-provided" };
export type ProductRecord = {
  id: string; slug: string; name: string; brand: string; model?: string;
  categorySlug: string; summary: string;
  status: "draft" | "desk-researched" | "hands-on-tested" | "published";
  sources: EvidenceSource[]; lastVerifiedAt: string; images: ProductImage[];
  handsOnTest?: { testedBy: string; testedAt: string; methodUrl: string; duration?: string };
  editorialVerdict?: string;
  score?: { value: number; scale: number; methodologyVersion: string;
    criteria: { name: string; value: number; weight: number; evidence: string }[] };
};
export type MerchantOffer = {
  id: string; productId: string; merchant: string; market: string; currency: string;
  price?: number; priceCheckedAt?: string;
  availability: "in-stock" | "out-of-stock" | "unknown";
  destinationUrl: string; affiliateUrl?: string;
  status: "pending" | "approved" | "paused" | "expired";
  approvedAt?: string; verifiedAt: string;
};
export const products: ProductRecord[] = [];
export const merchantOffers: MerchantOffer[] = [];

function isRecentDate(value: string, maxAgeMs: number, now = Date.now()): boolean {
  const timestamp = Date.parse(value);
  return Number.isFinite(timestamp) && timestamp <= now + 5 * 60_000 && now - timestamp <= maxAgeMs;
}
function isHttpUrl(value: string): boolean {
  try { const url = new URL(value); return ["http:", "https:"].includes(url.protocol); }
  catch { return false; }
}

export function isPublishableProduct(product: ProductRecord, now = Date.now()): boolean {
  if (!["published", "hands-on-tested"].includes(product.status) ||
      !product.id || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug) ||
      !product.name.trim() || !product.brand.trim() || !product.categorySlug) return false;
  if (!product.summary.trim() || !isRecentDate(product.lastVerifiedAt, 365 * 24 * 60 * 60_000, now) ||
      product.sources.length === 0 || product.images.length === 0) return false;
  if (product.sources.some((source) => !source.publisher.trim() || !isRecentDate(source.checkedAt, 365 * 24 * 60 * 60_000, now) || !isHttpUrl(source.url))) return false;
  if (product.images.some((image) => !image.alt.trim() || !image.src.startsWith("/product-images/") ||
      !isHttpUrl(image.sourceUrl) || !image.usageRights)) return false;
  if (product.status === "hands-on-tested" && (!product.handsOnTest ||
      !product.handsOnTest.testedBy.trim() || !isRecentDate(product.handsOnTest.testedAt, 365 * 24 * 60 * 60_000, now) ||
      !isHttpUrl(product.handsOnTest.methodUrl))) return false;
  if (product.score) {
    const { value, scale, methodologyVersion, criteria } = product.score;
    const totalWeight = criteria.reduce((sum, criterion) => sum + criterion.weight, 0);
    if (!methodologyVersion.trim() || !Number.isFinite(scale) || scale <= 0 ||
        !Number.isFinite(value) || value < 0 || value > scale || criteria.length === 0 ||
        Math.abs(totalWeight - 100) > 0.01 ||
        criteria.some((criterion) => !criterion.name.trim() || !criterion.evidence.trim() ||
          !Number.isFinite(criterion.weight) || criterion.weight <= 0 ||
          !Number.isFinite(criterion.value) || criterion.value < 0 || criterion.value > scale)) return false;
  }
  return true;
}

/** Fail closed: approval, freshness, currency and merchant host are all required. */
export function getApprovedOffer(
  offerId: string, allowedHosts: string[], now = Date.now()
): MerchantOffer | undefined {
  const offer = merchantOffers.find((item) => item.id === offerId);
  if (!offer || offer.status !== "approved" || !offer.approvedAt ||
      !isRecentDate(offer.approvedAt, 365 * 24 * 60 * 60_000, now) ||
      !isRecentDate(offer.verifiedAt, 72 * 60 * 60_000, now) ||
      !offer.merchant.trim() || !offer.market.trim() || !/^[A-Z]{3}$/.test(offer.currency) ||
      (offer.price !== undefined && (!Number.isFinite(offer.price) || offer.price < 0 ||
        !offer.priceCheckedAt || !isRecentDate(offer.priceCheckedAt, 24 * 60 * 60_000, now)))) return undefined;
  try {
    const target = new URL(offer.affiliateUrl || offer.destinationUrl);
    const host = target.hostname.toLowerCase();
    if (target.protocol !== "https:" || target.username || target.password ||
        !allowedHosts.some((allowed) => host === allowed.toLowerCase())) return undefined;
    return offer;
  } catch { return undefined; }
}

export function getApprovedOffersForProduct(
  productId: string, allowedHosts: string[], now = Date.now()
): MerchantOffer[] {
  return merchantOffers.filter((offer) =>
    offer.productId === productId && getApprovedOffer(offer.id, allowedHosts, now) !== undefined
  );
}

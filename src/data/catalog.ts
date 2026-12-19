import { categories } from "./categories";
import { markets } from "./markets";

/**
 * Product evidence and merchant offers are separate records.
 * Empty arrays are intentional: never seed fictitious products, prices or merchants.
 */
export type EvidenceSource = {
  url: string; publisher: string; checkedAt: string; market?: string;
  evidenceType: "manufacturer" | "independent-review" | "regulatory" | "retailer" | "hands-on";
};
export type ProductImage = {
  src: string; alt: string; sourceUrl: string;
  usageRights: "manufacturer-press" | "licensed" | "original" | "user-provided";
};
export type ProductRecord = {
  id: string; slug: string; name: string; brand: string; model?: string;
  categorySlug: string; summary: string;
  status: "draft" | "desk-researched" | "hands-on-tested" | "published";
  sources: EvidenceSource[]; lastVerifiedAt: string; images: ProductImage[];
  handsOnTest?: { testedBy: string; testedAt: string; methodUrl: string; duration?: string };
  editorialVerdict: string;
  strengths: string[];
  limitations: string[];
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
function isHttpsUrl(value: string): boolean {
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; }
  catch { return false; }
}
function isAllowedMerchantUrl(value: string, allowedHosts: string[]): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password &&
      (url.port === "" || url.port === "443") &&
      allowedHosts.some((allowed) => url.hostname.toLowerCase() === allowed.toLowerCase());
  } catch { return false; }
}

export function isPublishableProduct(product: ProductRecord, now = Date.now()): boolean {
  if (!["published", "hands-on-tested"].includes(product.status) ||
      !product.id.trim() || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(product.slug) ||
      !product.name.trim() || !product.brand.trim() ||
      !categories.some((category) => category.slug === product.categorySlug)) return false;
  if (!product.summary.trim() || !isRecentDate(product.lastVerifiedAt, 365 * 24 * 60 * 60_000, now) ||
      !product.editorialVerdict.trim() || product.strengths.length < 2 || product.limitations.length < 1 ||
      product.sources.length < 2 || new Set(product.sources.map((source) => source.publisher.trim().toLowerCase())).size < 2 ||
      !product.sources.some((source) => ["independent-review", "regulatory", "hands-on"].includes(source.evidenceType)) ||
      product.images.length === 0) return false;
  if (product.sources.some((source) => !source.publisher.trim() ||
      !isRecentDate(source.checkedAt, 365 * 24 * 60 * 60_000, now) || !isHttpsUrl(source.url))) return false;
  if (product.images.some((image) => !image.alt.trim() ||
      !/^\/product-images\/[a-zA-Z0-9/_-]+\.(?:avif|jpe?g|png|webp)$/i.test(image.src) ||
      image.src.split("/").includes("..") || !isHttpsUrl(image.sourceUrl) || !image.usageRights)) return false;
  if (product.status === "hands-on-tested" && (!product.handsOnTest ||
      !product.handsOnTest.testedBy.trim() ||
      !isRecentDate(product.handsOnTest.testedAt, 365 * 24 * 60 * 60_000, now) ||
      !isHttpsUrl(product.handsOnTest.methodUrl))) return false;
  if (product.score) {
    const { value, scale, methodologyVersion, criteria } = product.score;
    const totalWeight = criteria.reduce((sum, criterion) => sum + criterion.weight, 0);
    if (!methodologyVersion.trim() || !Number.isFinite(scale) || scale <= 0 ||
        !Number.isFinite(value) || value < 0 || value > scale || criteria.length === 0 ||
        Math.abs(totalWeight - 100) > 0.01 ||
        criteria.some((criterion) => !criterion.name.trim() || !criterion.evidence.trim() ||
          !Number.isFinite(criterion.weight) || criterion.weight <= 0 ||
          !isHttpsUrl(criterion.evidence) ||
          !Number.isFinite(criterion.value) || criterion.value < 0 || criterion.value > scale)) return false;
  }
  return true;
}

/** Fail closed: approved merchant, enabled market, fresh data and exact allowlisted hosts are mandatory. */
export function getApprovedOffer(
  offerId: string, allowedHosts: string[], now = Date.now()
): MerchantOffer | undefined {
  const matchingOffers = merchantOffers.filter((item) => item.id === offerId);
  if (matchingOffers.length !== 1) return undefined;
  const offer = matchingOffers[0];
  if (!getPublishableProducts(now).some((product) => product.id === offer.productId)) return undefined;
  const market = markets.find((item) => item.code === offer.market && item.status === "enabled");
  if (!offer || !market || offer.status !== "approved" || offer.availability !== "in-stock" || !offer.approvedAt ||
      !isRecentDate(offer.approvedAt, 365 * 24 * 60 * 60_000, now) ||
      !isRecentDate(offer.verifiedAt, 72 * 60 * 60_000, now) ||
      !offer.merchant.trim() || offer.currency !== market.currency ||
      (offer.price !== undefined && (!Number.isFinite(offer.price) || offer.price < 0 ||
        !offer.priceCheckedAt || !isRecentDate(offer.priceCheckedAt, 24 * 60 * 60_000, now))) ||
      !isAllowedMerchantUrl(offer.destinationUrl, allowedHosts) ||
      (offer.affiliateUrl !== undefined && !isAllowedMerchantUrl(offer.affiliateUrl, allowedHosts))) return undefined;
  return offer;
}

export function getApprovedOffersForProduct(
  productId: string, allowedHosts: string[], now = Date.now()
): MerchantOffer[] {
  const candidates = merchantOffers.filter((offer) => offer.productId === productId);
  const idCounts = new Map<string, number>();
  for (const offer of candidates) idCounts.set(offer.id, (idCounts.get(offer.id) ?? 0) + 1);
  return candidates.filter((offer) =>
    idCounts.get(offer.id) === 1 && getApprovedOffer(offer.id, allowedHosts, now) !== undefined
  );
}

/** Fail closed when duplicate IDs or slugs could create ambiguous static routes. */
export function getPublishableProducts(now = Date.now()): ProductRecord[] {
  const valid = products.filter((product) => isPublishableProduct(product, now));
  const idCounts = new Map<string, number>();
  const slugCounts = new Map<string, number>();
  for (const product of valid) {
    idCounts.set(product.id, (idCounts.get(product.id) ?? 0) + 1);
    slugCounts.set(product.slug, (slugCounts.get(product.slug) ?? 0) + 1);
  }
  return valid.filter((product) => idCounts.get(product.id) === 1 && slugCounts.get(product.slug) === 1);
}

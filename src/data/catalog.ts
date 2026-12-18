/**
 * Canonical catalog contracts.
 * Product facts, editorial assessments, and merchant offers are deliberately separate.
 * Empty arrays are intentional until real, source-backed records are reviewed.
 */
export type EvidenceSource = {
  url: string;
  publisher: string;
  checkedAt: string;
  market?: string;
  evidenceType: "manufacturer" | "independent-review" | "regulatory" | "retailer" | "hands-on";
};
export type ProductRecord = {
  id: string; slug: string; name: string; brand: string; model?: string;
  categorySlug: string; summary: string;
  status: "draft" | "desk-researched" | "hands-on-tested" | "published";
  sources: EvidenceSource[]; lastVerifiedAt: string;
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

export function isPublishableProduct(product: ProductRecord): boolean {
  if (product.status !== "published" || !product.id || !product.slug || !product.name || !product.brand) return false;
  if (!product.summary.trim() || !product.lastVerifiedAt || product.sources.length === 0) return false;
  if (product.sources.some((source) => {
    if (!source.url || !source.publisher || !source.checkedAt) return true;
    try { return !["http:", "https:"].includes(new URL(source.url).protocol); } catch { return true; }
  })) return false;
  if (product.handsOnTest && (!product.handsOnTest.testedBy || !product.handsOnTest.testedAt || !product.handsOnTest.methodUrl)) return false;
  if (product.score) {
    const totalWeight = product.score.criteria.reduce((sum, criterion) => sum + criterion.weight, 0);
    if (!product.score.methodologyVersion || product.score.scale <= 0 || product.score.value < 0 ||
        product.score.value > product.score.scale || product.score.criteria.length === 0 ||
        Math.abs(totalWeight - 100) > 0.01 ||
        product.score.criteria.some((criterion) => !criterion.name || !criterion.evidence ||
          criterion.weight <= 0 || criterion.value < 0 || criterion.value > product.score!.scale)) return false;
  }
  return true;
}

/** Fail closed: only explicitly approved, HTTPS merchant destinations are eligible. */
export function getApprovedOffer(offerId: string, allowedHosts: string[]): MerchantOffer | undefined {
  const offer = merchantOffers.find((item) => item.id === offerId);
  if (!offer || offer.status !== "approved" || !offer.approvedAt || !offer.verifiedAt ||
      !offer.merchant || !offer.market || !/^[A-Z]{3}$/.test(offer.currency) ||
      (offer.price !== undefined && (!Number.isFinite(offer.price) || offer.price < 0))) return undefined;
  try {
    const target = new URL(offer.affiliateUrl || offer.destinationUrl);
    if (target.protocol !== "https:" || target.username || target.password ||
        !allowedHosts.includes(target.hostname)) return undefined;
    return offer;
  } catch {
    return undefined;
  }
}

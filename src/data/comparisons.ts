import { getPublishableProducts, type EvidenceSource } from "./catalog";

export type ComparisonCriterion = {
  name: string;
  explanation: string;
  values: Record<string, string | number>;
  evidence: Record<string, string>;
};

export type ComparisonRecord = {
  id: string;
  slug: string;
  title: string;
  introduction: string;
  productIds: string[];
  methodologyVersion: string;
  criteria: ComparisonCriterion[];
  sources: EvidenceSource[];
  verdict: string;
  updatedAt: string;
  status: "draft" | "published";
};

// Empty until real, evidence-backed comparisons pass editorial review.
export const comparisons: ComparisonRecord[] = [];

function recent(value: string): boolean {
  const date = Date.parse(value);
  return Number.isFinite(date) && date <= Date.now() + 5 * 60_000 &&
    Date.now() - date <= 365 * 24 * 60 * 60_000;
}
function https(value: string): boolean {
  try { const url = new URL(value); return url.protocol === "https:" && !url.username && !url.password; } catch { return false; }
}

export function getPublishableComparisons() {
  const availableProducts = getPublishableProducts();
  const eligible = comparisons.flatMap((comparison) => {
    if (comparison.status !== "published" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(comparison.slug) ||
        !comparison.id.trim() || !comparison.title.trim() || !comparison.introduction.trim() ||
        !comparison.verdict.trim() || !comparison.methodologyVersion.trim() ||
        !recent(comparison.updatedAt) || comparison.productIds.length < 2 ||
        new Set(comparison.productIds).size !== comparison.productIds.length ||
        comparison.criteria.length === 0 || comparison.sources.length < 2 ||
        new Set(comparison.sources.map((source) => source.publisher.trim().toLowerCase())).size < 2 ||
        !comparison.sources.some((source) => ["independent-review", "regulatory", "hands-on"].includes(source.evidenceType))) return [];
    const comparedProducts = comparison.productIds.map((id) =>
      availableProducts.find((product) => product.id === id)
    );
    if (comparedProducts.some((product) => !product)) return [];
    const validCriteria = comparison.criteria.every((criterion) =>
      criterion.name.trim() && criterion.explanation.trim() &&
      comparison.productIds.every((id) =>
        criterion.values[id] !== undefined &&
        (typeof criterion.values[id] !== "string" || criterion.values[id].trim().length > 0) &&
        (typeof criterion.values[id] !== "number" || Number.isFinite(criterion.values[id])) &&
        criterion.evidence[id] && https(criterion.evidence[id])
      )
    );
    const validSources = comparison.sources.every((source) =>
      source.publisher.trim() && recent(source.checkedAt) && https(source.url)
    );
    if (!validCriteria || !validSources) return [];
    return [{ ...comparison, comparedProducts: comparedProducts as NonNullable<(typeof comparedProducts)[number]>[] }];
  });
  const idCounts = new Map<string, number>();
  const slugCounts = new Map<string, number>();
  for (const comparison of eligible) {
    idCounts.set(comparison.id, (idCounts.get(comparison.id) ?? 0) + 1);
    slugCounts.set(comparison.slug, (slugCounts.get(comparison.slug) ?? 0) + 1);
  }
  return eligible.filter((comparison) =>
    idCounts.get(comparison.id) === 1 && slugCounts.get(comparison.slug) === 1
  );
}

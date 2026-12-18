import { isPublishableProduct, products, type EvidenceSource } from "./catalog";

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

// Empty until a real, evidence-backed head-to-head comparison is editorially approved.
export const comparisons: ComparisonRecord[] = [];

export function getPublishableComparisons(): Array<ComparisonRecord & { comparedProducts: typeof products }> {
  return comparisons
    .filter((comparison) => comparison.status === "published" && comparison.productIds.length >= 2)
    .map((comparison) => ({
      ...comparison,
      comparedProducts: comparison.productIds
        .map((id) => products.find((product) => product.id === id))
        .filter((product): product is (typeof products)[number] => Boolean(product && isPublishableProduct(product)))
    }))
    .filter((comparison) =>
      comparison.comparedProducts.length === comparison.productIds.length &&
      comparison.criteria.length > 0 &&
      comparison.sources.length > 0 &&
      comparison.criteria.every((criterion) =>
        comparison.productIds.every((id) => criterion.values[id] !== undefined && Boolean(criterion.evidence[id]))
      )
    );
}

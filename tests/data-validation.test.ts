import test from "node:test";
import assert from "node:assert/strict";
import {
  isPublishableProduct,
  getPublishableProducts,
  getApprovedOffer,
  products,
  merchantOffers,
  type ProductRecord,
  type MerchantOffer
} from "../src/data/catalog";
import { categories } from "../src/data/categories";
import { markets } from "../src/data/markets";
import { comparisons, getPublishableComparisons, type ComparisonRecord } from "../src/data/comparisons";

const now = Date.now();
const stamp = new Date(now).toISOString();

function validProduct(overrides: Partial<ProductRecord> = {}): ProductRecord {
  return {
    id: "test-product-1",
    slug: "evidence-backed-headphones",
    name: "Evidence-backed Headphones",
    brand: "Example Audio",
    categorySlug: "electronics",
    summary: "A test fixture used only to validate publication rules.",
    status: "published",
    lastVerifiedAt: stamp,
    sources: [
      { url: "https://example.com/specs", publisher: "Example manufacturer", checkedAt: stamp, evidenceType: "manufacturer" },
      { url: "https://review.example.org/headphones", publisher: "Independent Test Desk", checkedAt: stamp, evidenceType: "independent-review" }
    ],
    images: [{ src: "/product-images/example/headphones.webp", alt: "Example headphones", sourceUrl: "https://example.com/image", usageRights: "manufacturer-press" }],
    ...overrides,
    editorialVerdict: overrides.editorialVerdict ?? "A bounded editorial assessment used only in automated tests.",
    strengths: overrides.strengths ?? ["Documented model information", "Clear compatibility information"],
    limitations: overrides.limitations ?? ["Long-term durability has not been independently established"]
  };
}

test("category taxonomy has unique slugs and retains the pet subcategory counts", () => {
  assert.equal(new Set(categories.map((item) => item.slug)).size, categories.length);
  const pets = categories.find((item) => item.slug === "pet-supplies");
  assert.equal(pets?.groups?.find((group) => group.label === "Cat supplies")?.items.length, 13);
  assert.equal(pets?.groups?.find((group) => group.label === "Dog supplies")?.items.length, 12);
});

test("only a complete, current, evidence-backed product can be published", () => {
  assert.equal(isPublishableProduct(validProduct(), now), true);
  assert.equal(isPublishableProduct(validProduct({ status: "draft" }), now), false);
  assert.equal(isPublishableProduct(validProduct({ images: [] }), now), false);
  assert.equal(isPublishableProduct(validProduct({ editorialVerdict: "" }), now), false);
  assert.equal(isPublishableProduct(validProduct({ limitations: [] }), now), false);
  assert.equal(isPublishableProduct(validProduct({ sources: [validProduct().sources[0]] }), now), false);
  assert.equal(isPublishableProduct(validProduct({ lastVerifiedAt: "2020-01-01T00:00:00.000Z" }), now), false);
  assert.equal(isPublishableProduct(validProduct({ sources: [{ url: "http://example.com", publisher: "Example", checkedAt: stamp, evidenceType: "manufacturer" }] }), now), false);
});

test("hands-on status requires a dated testing record", () => {
  assert.equal(isPublishableProduct(validProduct({ status: "hands-on-tested" }), now), false);
  assert.equal(isPublishableProduct(validProduct({
    status: "hands-on-tested",
    handsOnTest: { testedBy: "Editorial team", testedAt: stamp, methodUrl: "https://example.com/method" }
  }), now), true);
});

test("scores require a complete 100 percent weighted methodology", () => {
  const score = { value: 8, scale: 10, methodologyVersion: "1.0", criteria: [
    { name: "Comfort", value: 8, weight: 60, evidence: "https://example.com/comfort" },
    { name: "Battery", value: 8, weight: 40, evidence: "https://example.com/battery" }
  ] };
  assert.equal(isPublishableProduct(validProduct({ score }), now), true);
  assert.equal(isPublishableProduct(validProduct({ score: { ...score, criteria: [{ ...score.criteria[0], evidence: "http://example.com/comfort" }, score.criteria[1]] } }), now), false);
  assert.equal(isPublishableProduct(validProduct({ score: { ...score, criteria: [{ ...score.criteria[0], weight: 50 }, score.criteria[1]] } }), now), false);
});

test("merchant approval requires an enabled market, fresh timestamps and exact allowlisted hosts", () => {
  const market = markets.find((item) => item.code === "US")!;
  const previousStatus = market.status;
  const offer: MerchantOffer = {
    id: "test-offer-1", productId: "test-product-1", merchant: "Example Store",
    market: "US", currency: "USD", price: 99, priceCheckedAt: stamp,
    availability: "in-stock", destinationUrl: "https://store.example.com/item",
    affiliateUrl: "https://store.example.com/ref", status: "approved",
    approvedAt: stamp, verifiedAt: stamp
  };
  const product = validProduct();
  try {
    products.push(product);
    market.status = "research-only";
    merchantOffers.push(offer);
    assert.equal(getApprovedOffer(offer.id, ["store.example.com"], now), undefined);
    market.status = "enabled";
    product.status = "draft";
    assert.equal(getApprovedOffer(offer.id, ["store.example.com"], now), undefined);
    product.status = "published";
    assert.equal(getApprovedOffer(offer.id, ["store.example.com"], now)?.id, offer.id);
    offer.availability = "out-of-stock";
    assert.equal(getApprovedOffer(offer.id, ["store.example.com"], now), undefined);
    offer.availability = "unknown";
    assert.equal(getApprovedOffer(offer.id, ["store.example.com"], now), undefined);
    offer.availability = "in-stock";
    assert.equal(getApprovedOffer(offer.id, ["example.com"], now), undefined);
    const duplicate = { ...offer, productId: "another-product" };
    merchantOffers.push(duplicate);
    assert.equal(getApprovedOffer(offer.id, ["store.example.com"], now), undefined);
    merchantOffers.splice(merchantOffers.indexOf(duplicate), 1);
    assert.equal(getApprovedOffer(offer.id, ["store.example.com"], now + 25 * 60 * 60_000), undefined);
  } finally {
    merchantOffers.splice(merchantOffers.indexOf(offer), 1);
    products.splice(products.indexOf(product), 1);
    market.status = previousStatus;
  }
});

test("comparisons publish only when all referenced products and evidence are valid", () => {
  const productA = validProduct({ id: "comparison-a", slug: "comparison-a" });
  const productB = validProduct({ id: "comparison-b", slug: "comparison-b", brand: "Sample Labs" });
  const comparison: ComparisonRecord = {
    id: "comparison-test", slug: "comparison-test", title: "A transparent test comparison",
    introduction: "A fixture proving that comparison records are validated before publication.",
    productIds: [productA.id, productB.id], methodologyVersion: "1.0",
    criteria: [{ name: "Documented feature", explanation: "A neutral example criterion.",
      values: { [productA.id]: "Present", [productB.id]: "Not listed" },
      evidence: { [productA.id]: "https://example.com/a", [productB.id]: "https://example.com/b" } }],
    sources: [
      { url: "https://example.com/method", publisher: "Example source", checkedAt: stamp, evidenceType: "independent-review" },
      { url: "https://example.org/official", publisher: "Official documentation", checkedAt: stamp, evidenceType: "manufacturer" }
    ],
    verdict: "This fixture has no real-world buying recommendation.", updatedAt: stamp, status: "published"
  };
  try {
    products.push(productA, productB);
    comparisons.push(comparison);
    assert.equal(getPublishableComparisons().some((item) => item.id === comparison.id), true);
    const fullSources = comparison.sources;
    comparison.sources = [fullSources[0]];
    assert.equal(getPublishableComparisons().some((item) => item.id === comparison.id), false);
    comparison.sources = fullSources;
    productB.sources = [];
    assert.equal(getPublishableComparisons().some((item) => item.id === comparison.id), false);
  } finally {
    products.splice(products.indexOf(productA), 1);
    products.splice(products.indexOf(productB), 1);
    comparisons.splice(comparisons.indexOf(comparison), 1);
  }
});

test("duplicate product IDs or slugs are excluded from static publication", () => {
  const first = validProduct({ id: "duplicate-a", slug: "same-product-route" });
  const second = validProduct({ id: "duplicate-b", slug: "same-product-route", brand: "Another Brand" });
  const third = validProduct({ id: "duplicate-a", slug: "another-product-route", brand: "Third Brand" });
  try {
    products.push(first, second, third);
    const published = getPublishableProducts(now);
    assert.equal(published.some((item) => item.id === first.id), false);
    assert.equal(published.some((item) => item.id === second.id), false);
    assert.equal(published.some((item) => item.id === third.id), false);
  } finally {
    for (const item of [first, second, third]) {
      const index = products.indexOf(item);
      if (index >= 0) products.splice(index, 1);
    }
  }
});

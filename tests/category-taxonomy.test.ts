import test from "node:test";
import assert from "node:assert/strict";
import { categories } from "../src/data/categories.ts";

test("ChoiceAtlas keeps the original consumer and pet categories", () => {
  const slugs = new Set(categories.map((category) => category.slug));
  for (const slug of ["electronics", "home", "beauty", "pet-supplies"]) assert.ok(slugs.has(slug));
  const pets = categories.find((category) => category.slug === "pet-supplies");
  assert.equal(pets?.groups?.find((group) => group.label === "Cat supplies")?.items.length, 13);
  assert.equal(pets?.groups?.find((group) => group.label === "Dog supplies")?.items.length, 12);
});

test("AI, financial and business software pillars are discoverable and grouped", () => {
  const expected = [
    ["ai-tools", ["AI writing and editing", "AI video generation and avatars", "AI agents and automation"]],
    ["financial-tools", ["Business banking and multi-currency accounts", "International payments and transfers", "Accounting and bookkeeping"]],
    ["business-software", ["CRM software", "SEO and content tools", "Cybersecurity software"]]
  ];
  for (const [slug, topics] of expected) {
    const category = categories.find((item) => item.slug === slug);
    assert.ok(category, `Missing category: ${slug}`);
    assert.ok(category.groups && category.groups.length >= 2, `${slug} should have grouped topics`);
    for (const topic of topics) assert.ok(category.subcategories.includes(topic), `Missing topic ${topic} in ${slug}`);
  }
});

test("category slugs and topic labels are unique and groups match their taxonomy", () => {
  const slugs = categories.map((category) => category.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const category of categories) {
    assert.ok(category.subcategories.length > 0);
    assert.equal(new Set(category.subcategories.map((topic) => topic.toLowerCase())).size, category.subcategories.length);
    if (category.groups) {
      const groupedTopics = category.groups.flatMap((group) => group.items);
      assert.deepEqual(new Set(groupedTopics), new Set(category.subcategories));
      assert.equal(groupedTopics.length, category.subcategories.length);
    }
  }
});

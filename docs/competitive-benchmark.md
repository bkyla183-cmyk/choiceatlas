# Competitive Benchmark and Product Direction

Research references:
- [Wirecutter product recommendations and editorial/commercial separation](https://thenewyorktimeshelpcenter.helpjuice.com/21870729656596-Wirecutter-Product-Recommendations)
- [Wirecutter editorial standards](https://www.nytimes.com/wirecutter/editorial-standards/)
- [RTINGS TV testing methodology](https://www.rtings.com/tv/learn/how-we-test)
- [RTINGS test benches and scoring system](https://www.rtings.com/company/test-benches-and-scoring-system)
- [RTINGS commercial independence](https://www.rtings.com/company/how-we-make-money)
- [Tom's Guide Product Finder overview](https://www.tomsguide.com/tech/forget-google-ai-the-new-toms-guide-product-finder-lets-you-easily-find-the-expert-tested-tech-you-want-at-the-lowest-price)

## Patterns worth learning from

### Wirecutter
- Start from a reader problem and make the decision process understandable.
- Use side-by-side comparison tables to show trade-offs.
- Separate editorial judgment from affiliate and commercial decisions.
- Explain how products were selected, researched, tested, and updated.

### RTINGS
- Use category-specific, repeatable test benches rather than one universal score.
- Show measurements and the methodology behind ratings.
- Keep results comparable only when products were assessed under compatible methods.
- Make retesting and methodology changes visible.

### Tom's Guide Product Finder
- Make category discovery and product search prominent.
- Offer useful filters such as product type, brand, price and review recency.
- Explain why a result fits the shopper's stated need.
- Present retailer comparisons and price history only when the underlying data is real and current.

## ChoiceAtlas implementation decisions

1. **Decision-first navigation:** a fast category directory and concise guides, then product pages and comparisons when their evidence is ready.
2. **Evidence provenance:** every material product claim records a source, publisher, evidence type, and checked date.
3. **Honest testing labels:** desk research never appears as hands-on testing. Physical tests require a named tester, date, method, and documented result.
4. **Category-specific scoring:** no cross-category universal score. Each published score needs a versioned methodology, explicit weights totaling 100%, and evidence per criterion.
5. **Editorial/commercial separation:** merchant offers are separate records and cannot affect editorial verdicts or scores.
6. **Market-aware commerce:** price, currency, stock, shipping and return information are market-specific. Candidate markets stay disabled until coverage is verified.
7. **Fast, crawlable delivery:** static HTML, minimal JavaScript, no external font dependency, and no client-only content for core pages.
8. **No false rich results:** structured data is added only when its claims are visible and meet the relevant Google requirements.

## What ChoiceAtlas must not imitate

- Do not imply a laboratory, expert panel, or hands-on testing operation that does not exist.
- Do not publish ratings based on scraped customer stars or AI-generated guesses.
- Do not show a price as current without a timestamp and market.
- Do not publish a generic "best overall" verdict when the evidence supports only a narrower use case.

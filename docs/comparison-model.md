# Product and Comparison Publishing Model

## Product detail pages
A product route is generated only for a record that passes `isPublishableProduct`. A record needs stable identity, useful original summary, a verification date, and traceable evidence. Hands-on testing is displayed only when a tester, test date, and method are present. Scores are optional and require a methodology version and criterion-level evidence.

## Head-to-head comparisons
A comparison is generated only when:
- It is explicitly marked published.
- It compares at least two products that independently pass the product publication gate.
- Every criterion has a value and evidence reference for every compared product.
- The comparison includes its methodology version, source list, update date, and an original conclusion.

## No synthetic data
Both product and comparison collections intentionally start empty. Do not add demo products, sample prices, fake review scores, placeholder merchant offers, or fabricated test results to make the interface look populated.

## Future enhancements
- Market-aware merchant offer lists with timestamped price and availability.
- User-selectable market/currency only when verified offer coverage exists.
- Category-specific comparison criteria and transparent weighting.
- Product update history and editorial corrections.
- Approval-gated merchant redirects with strict host allowlists.

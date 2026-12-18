# Market Coverage Model

ChoiceAtlas separates product research from country-specific offers. A market is not enabled simply because its currency is known.

Before enabling a market, verify:
- A real affiliate or commercial relationship where applicable, including account approval and permitted traffic sources.
- Merchant delivery coverage, shipping charges, return terms, stock signals, and product variants for that country.
- Local currency, price timestamp, taxes/fees treatment, and a clear distinction between converted estimates and merchant-listed prices.
- Local consumer, advertising, privacy, and affiliate disclosure requirements.
- Customer-support and correction process for that market.

The initial candidate-market registry contains the US, UK, Canada, Australia, Saudi Arabia, and UAE. Every market is marked research-only. No market selector should claim live availability until its merchant coverage is approved and current offers exist.

Price freshness is strict: a displayed price must have its own check timestamp no older than 24 hours. Offer stock/availability verification must be no older than 72 hours. Stale offers are suppressed, not silently presented as current.

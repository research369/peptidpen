# SEO, AI search and Merchant readiness — 29 November 2026

## Implemented in preview

- German and English home, shared WaWi-backed product selector and checkout-preview state. English company/privacy/ordering information; no second checkout backend.
- Separate `/en/` URLs, language navigation, self-canonicals and reciprocal de/en/x-default alternates. Stable product name `369 Plug&Play Patrone` is unchanged in both languages.
- Static HTML contains marketing content, FAQ answers and Organization/WebSite/WebPage/Product/FAQPage JSON-LD. No JavaScript-only schema injection, fabricated prices, reviews, ratings or market-leading claims in structured data.
- XML sitemap includes only the eight indexable home/legal routes; no checkout, preview hostname or fabricated lastmod. Unknown routes return a real 404 rather than the home page with status200.
- Staging/preview HTML and headers are noindex; preview robots disallows crawling and preview sitemaps contain no URLs. Production checkout has noindex in HTML and headers and is excluded from sitemap.
- No new advertising/analytics SDK, cookies or data transfer. No guaranteed AI citation or rich result claim. Existing research content and brand facts are crawlable in ordinary HTML; no special AI markup is required by Google.

## Merchant: prepared, not submitted or approved

`/merchant-feed.xml` returns a valid, empty RSS feed with no-store/noindex. It must not export research substances automatically, invent identities/GTINs, mask product descriptions, or claim Google approval. No Merchant account/feed registration or campaign launch has occurred.

Before any nonempty feed:

1. Complete real purchasability and review seller identity, payment, delivery, withdrawal/returns and contact information.
2. Review the actual product and destination against Google's healthcare, unapproved-substance and medical-device policies. An RUO label is not an automatic exemption. Pen/accessory eligibility also needs a separate review; do not assume it from absence of an active ingredient.
3. Export only specifically approved, published WaWi variants using their native SKU/article reference, real price/currency/stock and a matching purchasable landing URL. No vials or automatic substitution. Do not invent GTIN/MPN or set identifier_exists incorrectly.
4. Check consistency between visible landing data, feed and server checkout, including tax/shipping and image requirements. Add approved shipping/return structured data only after the actual terms exist.
5. Verify the domain and submit the reviewed feed through the intended Merchant Center account. Monitor item diagnostics; submission does not equal approval.

## Production release still separate

Keep existing production frontend unchanged pending review. After merge: inspect /robots.txt, /sitemap.xml, /en/, localized legal routes and checkout noindex; submit sitemap in the verified Search Console account. Account ownership/access is not established by repository access. Do not claim Search Console or Merchant submission from a successful build.

Official references checked 29 November 2026:

- https://developers.google.com/search/docs/specialty/international/localized-versions
- https://developers.google.com/search/docs/appearance/ai-features
- https://support.google.com/merchants/answer/6150151?hl=en
- https://support.google.com/merchants/answer/6165956?hl=en

Legal text is a preview translation, not legal approval for opening sales. The existing company-register verification gate remains unchanged.

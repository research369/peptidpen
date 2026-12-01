# Peptidpen release gates — 29 November 2026

## Current checkpoint — 1 December 2026

- Backend PR #53 merged as `2ffb267` after all five CI workflows passed, including all 17 isolated fixture jobs. Railway deployment `e950acd8-c4e3-4ce4-bccf-989987a28253` reached SUCCESS.
- Live anonymous, read-only price preview with synthetic data returns Pen 49 EUR + German shipping 8 EUR = 57 EUR, exact public reference `forscherpen`, approved staging CORS origin and `checkoutEnabled:false`. No order or payment endpoint was called.
- Native SKU/public shop-ID response bridge is verified before mapping; existing native checkout/stock/payment behaviour remains unchanged. Regression fixture setup was aligned with existing main migrations and exact scoped grants, without changing production permissions.
- Enable the frontend price preview only for the existing stable staging PR branch in GitHub build configuration. Production/main explicitly keeps it off. Form/address transfer requires the user's explicit check action; no browser persistence. All order submission remains disabled.
- Earlier dated checkpoints below are history, not current deployment status. WaWi cartridge articles and their new commercial profile remain unreleased; do not infer them from ordinary peptides or legacy preparation options.

## Checkout continuation, 30 November

- Owner confirmed the new cartridges have not yet been entered in WaWi. Do not
  treat their absent publication as a technical incident or ask for a price CSV.
- Controlled German/English contact/delivery forms now have local validation,
  confirmations, DHL station mapping and a functional local review action.
  No contact/address persistence or transfer is enabled; order submit stays off.
- Payment presentation is read from the current public mainshop configuration,
  not a hardcoded bank/provider. Bank details are never fetched before an order.
- Exact native lines reject duplicate stock demands and SKU-less ambiguous
  variants; native request type includes required discountCode:null.
- Backend draft PR research369/369-research-backend#53 proposes a bounded
  anonymous read-only price preview reusing the native checkout engine under
  PostgreSQL READ ONLY. No existing order/pricing/payment rules are changed.
  It returns no order ID or bank/customer/internal data, and checkoutEnabled:false.
  Pen-only verification first; cartridges fail closed until their new sales
  profile is verified. The endpoint is NOT deployed or called by this preview.
- Local frontend build/lint and 27 tests pass. Backend integration regression
  runs only against disposable CI PostgreSQL, never the live database.

## Binding owner correction, 29 November

- WaWi is the only source of article references, names, variants, prices and stock.
- Only explicitly marked Plug&Play cartridges and the `forscherpen` are selected.
- The live public `article.shopArticle` response confirms Pen with Case: EUR 49.
- Do not ask the owner to fill prices or recreate WaWi records from an editorial list.
- The public `article.shopProducts` response currently contains 76 product families,
  no explicit Plug&Play cartridge category and no public cartridge-form field.
  This is a public-feed observation, NOT evidence that internal WaWi articles do
  not exist. The frontend fails closed to an empty cartridge list, never to vials.
- Current articles schema has category/categories but no article-level isPlugPlay
  field. The similarly named order-line flag is legacy preparation/shipping data,
  NOT permission to publish a cartridge or add a surcharge.
- The checked frontend accepts only the explicit Plug&Play Patrone(n) category,
  including typographic variants. A different internal marker must be exposed
  explicitly by the public catalog before use; no name/description heuristics.
- Existing mainshop checkout contract is reused: `order.create`,
  `order.checkoutStatus`, source `shop`, store `369research`, payment `SEPA`.
  No second order/payment/stock backend. The adapter is prepared and unit-tested,
  but the UI remains disabled until catalogue and release gates are verified.
- No 49-EUR browser fallback. Cached selections store references/quantities only;
  names and unit prices are resolved from the current public catalogue.
- The old v1 editorial preview cart is not migrated to real articles by name.
  That would create unverified SKU associations. Historic preview fixture data
  is no longer imported by any storefront component.

The older list below documents the earlier audit; any statement that requires a
manual price CSV or a second checkout profile is superseded by this correction.

Production stays unchanged. PR #2 remains draft until preview review and commercial readiness.

## Implemented in this change

- One browser-local selection for pens, cartridges and paid additional tubes.
- Mobile selection link with live count; interactive pen image views.
- Cart allowlist, canonical product names, duplicate merging and quantity validation.
- Approved discount boundaries from one shared rule; gift tubes derived separately.
- No fabricated cartridge prices, article identifiers, stock or order totals.
- Shared pen read request; no vial catalog request or fabricated fallback stock.
- Self-hosted fonts; no optional analytics or misleading consent banner.
- Static HTML content and page-specific metadata for home and legal routes.
- Preview noindex output and checkout noindex; consistent sitemap hostname.
- Visible FAQ and structured FAQ use the same source.
- Automated commerce tests and ESLint checked before preview deployment.
- Old blanket withdrawal exclusion replaced with a non-sale preview notice.

## Gates, not implementation claims

1. Verify/expose the existing cartridge product-form marker in the public WaWi
   catalogue and release the correct products through the existing publication flow.
   Do not create a parallel product or price table.
2. Read strengths/composition from the approved real articles, not the retired
   editorial preview catalogue. Do not use vial variants as substitutes.
3. Verify backend support for a separate Peptidpen sales channel and Polish seller:
   approved cartridge discounts, no cold shipping, one free tube per cartridge,
   paid extra tubes, server tax/shipping/stock rules and public catalog visibility.
   Do not mutate global mainshop campaigns/settings to implement these rules.
4. Integrate only against the verified server contract. Mainshop source read on
   2026-11-25 confirms `order.create`, `order.checkoutStatus` and
   `shopSettings.getBankTransferPresentation` exist. It does not prove that a
   Peptidpen-specific server quote/profile or gift rule exists. Do not infer it.
5. Use server-generated payment instructions, order ID and totals; never put
   account credentials or database URLs into client code. No order mutations
   have been called during this implementation.
6. Require an approved server quote, delivery/contact validation, required
   confirmations and durable idempotency before enabling checkout. Handle unknown
   responses via status lookup, not automatic new order submission.
7. Review Polish seller legal terms, withdrawal information, privacy processors,
   actual log retention, tax/shipping display, product claims and official company
   register. Preview notice is not final commercial AGB.
8. Choose the existing approved analytics destination/consent setup. Current code
   forwards allowlisted campaign query parameters but sends no analytics events.
   Bind purchase conversion only to a confirmed server receipt. No PII in events.
9. Test in a separate test environment: price tampering, duplicates, stock shortage,
   gift stock, taxes/shipping destinations, payment matching, confirmation email,
   cancellation/restock and cross-channel isolation. Never create test orders in
   the live mainshop without explicit authorization.
10. Final desktop/mobile/accessibility review, PR approval, merge, production check.

The owner-supplied Europe-first headline remains in the preview; substantiate
the market claim or approve neutral wording before production release.
# 30 November: client price-preview adapter prepared, default off

Checkout can request the read-only `order.peptidpenPreview` endpoint after explicit action and successful local validation. Only exact catalogue references, quantities, language and native customer fields are posted, with credentials omitted. No order endpoint is called. Contact/address transfer notices are updated in German and English before activation.

The response is whitelisted and checked for exact references/quantities, currency, cents arithmetic, line subtotal, expiry and `checkoutEnabled:false`. Form/cart/catalogue changes discard the result; older in-flight responses are ignored. Expiry clears totals. Failure never uses guessed totals, retries automatically or starts an order. Prices are not reservations or binding quotes.

`VITE_PRICE_PREVIEW_ENABLED` defaults false. Backend PR #53 remains draft/unmerged; no backend deployment or production checkout activation was performed in this step. After backend review/deployment, enable only in staging, verify the complete UI and read-only request, then consider production separately. New cartridge commercial profile and WaWi entries remain unreleased. Existing sales gates below still apply. Thirty unit/contract tests, lint and build pass locally.


import type { Handler } from "@netlify/functions";

/** Valid empty feed: never submit unreviewed research substances or a non-sale
 * checkout. WaWi identity alone does not establish Google policy eligibility. */
export const handler: Handler = async () => ({
  statusCode: 200,
  headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag":"noindex, nofollow" },
  body: '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>369 Research — Peptidpen</title><link>https://peptidpen.de/</link><description>No products released for Merchant Center submission.</description></channel></rss>',
});

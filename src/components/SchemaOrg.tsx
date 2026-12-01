import { jsonLd, structuredGraph, type Language } from "../lib/seo";

/** Static facts only. No offers until this destination is sale-ready. */
export default function SchemaOrg({lang="de"}:{lang?:Language}) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(structuredGraph(lang))}} />;
}

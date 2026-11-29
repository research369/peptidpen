import type { Handler } from "@netlify/functions";
import { sitemapXml } from "../../src/lib/seo";

/** Never advertise indexable preview URLs, even on the stable staging alias. */
export const handler: Handler = async (event) => {
  const production=event.headers.host?.toLowerCase()==="peptidpen.de" && process.env.PEPTIDPEN_PREVIEW!=="true" && !["deploy-preview","branch-deploy"].includes(process.env.CONTEXT??"");
  return {statusCode:200,headers:{"Content-Type":"application/xml; charset=utf-8","Cache-Control":"public, max-age=3600",...(!production?{"X-Robots-Tag":"noindex, nofollow"}:{})},body:production?sitemapXml():'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>'};
};

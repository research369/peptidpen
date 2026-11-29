import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pageDefinitions,pageUrl,alternatePages,structuredGraph,faqContent,sitemapXml,jsonLd} from '../src/lib/seo.ts';
import {handler as feed} from '../netlify/functions/merchant-feed.ts';
import {handler as sitemap} from '../netlify/functions/sitemap.ts';

test('every indexable route has a unique canonical and reciprocal language pair',()=>{
  assert.equal(new Set(pageDefinitions.map(p=>p.path)).size,pageDefinitions.length);
  for(const p of pageDefinitions) {
    assert.match(pageUrl(p.path),/^https:\/\/peptidpen\.de\//);
    assert(pageUrl(p.path).endsWith('/'));
    const variants=alternatePages(p.pair);
    assert.deepEqual(variants.map(v=>v.lang).sort(),['de','en']);
    for(const variant of variants)assert(alternatePages(variant.pair).some(v=>v.path===p.path));
  }
});
test('sitemap excludes private checkout, preview hosts and invented update dates',()=>{
  const xml=sitemapXml();
  assert.equal((xml.match(/<loc>/g)||[]).length,8);
  for(const p of pageDefinitions.filter(p=>p.index))assert(xml.includes(`<loc>${pageUrl(p.path)}</loc>`));
  assert(!/checkout|netlify|lastmod/.test(xml));
  assert(xml.includes('hreflang="en" href="https://peptidpen.de/en/"'));
});
test('structured data uses the visible localized FAQ with no sale offers or invented ratings',()=>{
  for(const lang of ['de','en']) {
    const data=structuredGraph(lang);
    assert.deepEqual(data['@graph'].find(n=>n['@type']==='FAQPage').mainEntity.map(q=>q.acceptedAnswer.text),faqContent[lang].map(f=>f.a));
    assert(!/"offers"|aggregateRating|reviewCount|priceValidUntil/.test(JSON.stringify(data)));
    assert.equal(data['@graph'].filter(n=>n['@type']==='Organization').length,1);
  }
  assert(!jsonLd({text:'</script><script>'}).includes('<'));
});
test('Merchant feed is valid empty RSS and never exports unreviewed catalogue entries',async()=>{
  const r=await feed();
  assert.equal(r.statusCode,200);assert.match(r.body,/<rss /);assert(!r.body.includes('<item>'));
  assert.equal(r.headers['X-Robots-Tag'],'noindex, nofollow');
});
test('sitemap endpoint never publishes URLs for staging or unknown hosts',async()=>{
  for(const host of ['peptidpen-staging--peptidpen.netlify.app','preview.netlify.app','peptidpen.de.attacker.invalid',undefined]) {
    const r=await sitemap({headers:{host}});
    assert(!r.body.includes('<loc>'));assert.equal(r.headers['X-Robots-Tag'],'noindex, nofollow');
  }
});
test('built HTML carries English content, metadata and JSON-LD without JavaScript',async()=>{
  for(const p of pageDefinitions) {
    const html=await readFile(`dist/${p.path?p.path+'/':''}index.html`,'utf8');
    assert(html.includes(`<html lang="${p.lang}">`));
    assert(html.includes(`rel="canonical" href="${pageUrl(p.path)}"`));
    for(const v of alternatePages(p.pair))assert(html.includes(`hreflang="${v.lang}" href="${pageUrl(v.path)}"`));
    if(!p.index)assert(html.includes('content="noindex, nofollow"'));
    if(p.pair==='home') {
      assert.equal((html.match(/type="application\/ld\+json"/g)||[]).length,1);
      const graph=JSON.parse(html.match(/type="application\/ld\+json">([^<]+)<\/script>/)[1]);
      assert.equal(graph['@graph'].find(n=>n['@type']==='WebPage').inLanguage,p.lang);
      for(const f of faqContent[p.lang])assert(html.includes(f.a.replaceAll('&','&amp;')));
    }
  }
  const en=await readFile('dist/en/index.html','utf8');assert(en.includes('ONE CLICK.'));assert(en.includes('FREE WITH EVERY CARTRIDGE'));assert(!en.includes('href="/checkout"'));
});

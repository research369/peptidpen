import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { render, pageDefinitions, pageUrl, alternatePages, sitemapXml } from '../.prerender-temp/prerender.js';

const source = await readFile('dist/index.html','utf8');
const preview = process.env.PEPTIDPEN_PREVIEW === 'true' || ['deploy-preview','branch-deploy'].includes(process.env.CONTEXT);
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
for (const page of pageDefinitions) {
  const {path,title,description,lang}=page;
  const url=pageUrl(path);
  const alternates=alternatePages(page.pair);
  let html=source.replace('<html lang="de">',`<html lang="${lang}">`)
    .replace('<div id="root"></div>',()=>`<div id="root">${render(path)}</div>`)
    .replace(/<title>.*?<\/title>/,()=>`<title>${escape(title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*/,(_,prefix)=>prefix+escape(description))
    .replace(/(<meta (?:property|name)="(?:og|twitter):title" content=")[^"]*/g,(_,prefix)=>prefix+escape(title))
    .replace(/(<meta (?:property|name)="(?:og|twitter):description" content=")[^"]*/g,(_,prefix)=>prefix+escape(description))
    .replace(/(<meta property="og:url" content=")[^"]*/,(_,prefix)=>prefix+url)
    .replace(/(<meta property="og:locale" content=")[^"]*/,(_,prefix)=>prefix+(lang==='en'?'en_GB':'de_DE'))
    .replace(/(<link rel="canonical" href=")[^"]*/,(_,prefix)=>prefix+url)
    .replace(/\s*<link rel="alternate"[^>]*>/g,'');
  if(alternates.length>1)html=html.replace('</head>',`${alternates.map(p=>`<link rel="alternate" hreflang="${p.lang}" href="${pageUrl(p.path)}" />`).join('\n')}\n<link rel="alternate" hreflang="x-default" href="${pageUrl(alternates[0].path)}" />\n</head>`);
  if(preview||!page.index)html=html.replace('</head>','<meta name="robots" content="noindex, nofollow" /></head>');
  const directory=path?`dist/${path}`:'dist';
  await mkdir(directory,{recursive:true});
  await writeFile(`${directory}/index.html`,html);
}
const emptySitemap='<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"/>';
await writeFile('dist/sitemap.xml',preview?emptySitemap:sitemapXml());
await writeFile('dist/robots.txt',preview?'User-agent: *\nDisallow: /\n':'User-agent: *\nAllow: /\n\nSitemap: https://peptidpen.de/sitemap.xml\n');
await writeFile('dist/_headers',preview?'/*\n  X-Robots-Tag: noindex, nofollow\n':'/checkout*\n  X-Robots-Tag: noindex, nofollow\n/en/checkout*\n  X-Robots-Tag: noindex, nofollow\n');
await writeFile('dist/404.html','<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>Seite nicht gefunden | 369 Research</title></head><body><main><h1>Seite nicht gefunden / Page not found</h1><a href="/">Deutsch</a> · <a href="/en/">English</a></main></body></html>');

export default function LanguageSwitch({english=false,deHref="/",enHref="/en/"}:{english?:boolean;deHref?:string;enHref?:string}) {
  return <nav aria-label={english?"Language":"Sprache"} className="flex items-center gap-3 text-sm font-bold">
    <a href={deHref} hrefLang="de" lang="de" aria-current={!english?"page":undefined}>DE</a>
    <span aria-hidden="true">/</span><a href={enHref} hrefLang="en" lang="en" aria-current={english?"page":undefined}>EN</a>
  </nav>;
}

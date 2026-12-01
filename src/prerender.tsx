import { renderToString } from "react-dom/server";
import HomeContent from "./components/HomeContent";
import Datenschutz from "./pages/Datenschutz";
import Impressum from "./pages/Impressum";
import AGB from "./pages/AGB";
import EnglishHome from "./components/EnglishHome";
import EnglishLegal from "./pages/EnglishLegal";
export {pageDefinitions, pageUrl, alternatePages, sitemapXml} from "./lib/seo";

/** Static content is replaced by the client mount. No private/session data. */
export function render(path: string) {
  switch (path) {
    case "": return renderToString(<HomeContent />);
    case "en": return renderToString(<EnglishHome />);
    case "en/imprint": return renderToString(<EnglishLegal page="imprint" />);
    case "en/privacy": return renderToString(<EnglishLegal page="privacy" />);
    case "en/terms": return renderToString(<EnglishLegal page="terms" />);
    case "datenschutz": return renderToString(<Datenschutz />);
    case "impressum": return renderToString(<Impressum />);
    case "agb": return renderToString(<AGB />);
    default: return ""; // Never pre-render a personal cart.
  }
}

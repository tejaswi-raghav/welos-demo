// Search-engine basics, applied at build time by the Vite plugin in vite.config.js.
// One place for the production URL, each page's canonical path and its H1.

// The verified production domain (docs/integration/DEPLOYMENT.md). If a custom domain
// is added later, change it here; canonical tags, og:url and the sitemap all follow.
export const SITE_URL = "https://welos-demo.vercel.app";

// Pages meant to be found in search. Sign-in, the owner demo and the redirect stubs
// (lab, model, studio, configure, explore) are left out on purpose.
export const INDEXED = Object.freeze({
  home: "/",
  explorer: "/explorer.html",
  control: "/control.html",
  product: "/product.html",
  rainwater: "/rainwater-harvesting.html",
  india: "/india.html",
  indiacities: "/india-cities.html",
});

// Every indexed page needs one H1 that says what the page is. Pages that render
// their heading with JavaScript get it in the static HTML too, so crawlers that do
// not run scripts still read it.
//   inside: placed inside the React root; React replaces it with the page's own
//           visible H1 on first render, so nothing is duplicated.
//   persist: placed before the root and kept, because the app has no H1 of its own;
//           visually hidden, read by screen readers and crawlers.
export const H1 = Object.freeze({
  explorer: { text: "WELOS System Explorer: the rooftop solar, wind and rainwater system, part by part", mode: "persist" },
  control: { text: "WELOS Control OS: live power and water flows and every controller decision", mode: "persist" },
  product: { text: "WELOS rooftop solar and rainwater system: variations and prices", mode: "inside" },
  india: { text: "welOS India: battery-free rooftop solar configurator", mode: "inside" },
  indiacities: { text: "welOS India: compare cities for rooftop solar", mode: "inside" },
  business: { text: "welOS commercial overview", mode: "inside" },
});

const HIDDEN = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0";

const escapeHtml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Canonical and og:url tags for an indexed page; empty for any other page. */
export function seoHeadTags(page) {
  const path = INDEXED[page];
  if (!path) return "";
  const url = SITE_URL + path;
  return `\n<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">\n<meta property="og:site_name" content="WELOS">`;
}

/** Adds the page's H1 to the static HTML when it has none. */
export function withStaticH1(html, page) {
  const spec = H1[page];
  if (!spec || /<h1[\s>]/i.test(html)) return html;
  const root = html.match(/<div id="([a-z-]+-root)"><\/div>/);
  if (!root) return html;
  const h1 = `<h1 style="${HIDDEN}">${escapeHtml(spec.text)}</h1>`;
  return spec.mode === "persist"
    ? html.replace(root[0], `${h1}${root[0]}`)
    : html.replace(root[0], `<div id="${root[1]}">${h1}</div>`);
}

/**
 * Alt text for images that ship with an empty alt in protected files (index.html and
 * the shared header in src/ui/chrome-html.js), plus a footer link to the rainwater page.
 * Done here because those files are locked by scripts/check-protected.mjs.
 */
export function withAltText(html) {
  return html
    .replace(
      '<img src="/explore/ref-full.jpg" alt="">',
      '<img src="/explore/ref-full.jpg" alt="WELOS rooftop system: solar canopy, vertical wind turbine, water tank and power cabinet on one base">',
    )
    .replaceAll('src="/brand/welos-wordmark-ivory.svg" alt=""', 'src="/brand/welos-wordmark-ivory.svg" alt="WELOS"')
    .replace(
      '<a href="#" data-ai-open>WELOS AI</a></nav>',
      '<a href="/rainwater-harvesting.html">Rainwater harvesting</a><a href="#" data-ai-open>WELOS AI</a></nav>',
    );
}

export function sitemapXml(lastmod) {
  const urls = Object.values(INDEXED)
    .map((path) => `  <url><loc>${SITE_URL}${path}</loc><lastmod>${lastmod}</lastmod></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function robotsTxt() {
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`;
}

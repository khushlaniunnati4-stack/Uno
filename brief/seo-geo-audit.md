# SEO / GEO audit and implementation

## Production URL (verified)
- GitHub Pages is **not enabled** on this repo (`has_pages: false`), and there is no CNAME file.
- The repo's homepage field is **https://unowrites.vercel.app**, and that URL serves this site. That's the canonical URL used throughout.
- If a custom domain is added later, update: `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`, all JSON-LD `@id` and `url` values, `robots.txt` and `sitemap.xml`.

## Before (issues found)
| Issue | Impact |
|---|---|
| `<meta name="robots" content="noindex, nofollow">` on the live homepage | The site couldn't appear in Google at all |
| No canonical, sitemap, robots.txt or favicon | Weak crawl signals and no brand icon in results |
| Relative `og:image` | Broken social previews on some platforms |
| Generic title ("B2B SaaS Content Strategist") | Didn't match the new positioning |
| Person schema only | No service or FAQ entities |

## After (implemented)
- `index, follow, max-image-preview:large` robots meta
- Canonical: `https://unowrites.vercel.app/`
- Title and meta description rewritten around "Content Engineer · IT, Operations & Security"
- Full Open Graph and Twitter cards with absolute image URLs, dimensions and alt text
- JSON-LD `@graph`:
  - `WebSite`
  - `Person`: name, job title, description, email, location, `worksFor` FirstPrinciples Growth Agency (current role per resume), `alumniOf` (EMRC DAVV, Prestige Institute), degrees, `knowsAbout`, LinkedIn `sameAs`
  - `ProfessionalService` with an `OfferCatalog` of the 3 offers (no prices, since none are published)
  - `FAQPage`, matching the 6 visible FAQs word for word
- `robots.txt`: allows the site, disallows internal tools (`/brief/`, `/emailer/`, `/brand/deck-source/`) and points to the sitemap
- `sitemap.xml` with the homepage
- `noindex` added to `/brief/index.html` (her internal daily brief); `/emailer/` already had it
- Favicon set: `favicon.svg`, `favicon-32.png` and `apple-touch-icon.png`
- One H1, with H2 per section and H3 per card; descriptive alt text on all images
- Internal anchor links between proof, method, snapshot, offers, work and FAQ

## GEO-specific
- **Precise entity description:** "content engineer for IT, operations and cybersecurity" is used consistently in the title, H1 area, schema and About section.
- **Explicit experience:** years, client count, named employers, education and named work samples all appear in rendered HTML, not hidden behind scripts.
- **Answer-first FAQs:** each answer opens with the direct answer, then the nuance.
- **Source-backed claims:** the Virima claim has a screenshot plus a caveat that AI Overviews change; the agency pricing claim has a footnote.
- **No fabricated schema:** no reviews, ratings, prices or organisations that can't be verified.
- **Rendered content:** all copy is server-rendered HTML. JavaScript only adds motion; with JS off, every word is still present and visible.

> Schema markup helps machines interpret the page. It doesn't guarantee AI citations.

## Next steps (recommended)
1. Submit `sitemap.xml` in Google Search Console for unowrites.vercel.app (or the custom domain).
2. Move to a custom domain (for example unnatikhushlani.com) for authority. Then update the URLs listed above.
3. Update the LinkedIn headline and About to match the positioning line.
4. Add Search Console before/after numbers from Virima to the case study once available.
5. Publish 2–3 articles on the site itself (for example "What is a content engineer?") to build topical authority and create citable pages.
6. Decide on "5+" vs "6+" years and make it consistent across the site, one-pager, deck and LinkedIn.

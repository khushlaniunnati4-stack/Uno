# Implementation report

## Summary
The homepage was rebuilt around the "Content Engineer · IT, Operations & Security" positioning. It has a new copy architecture, a dedicated AI Visibility Snapshot lead magnet, a 3-step offer ladder, a 7-stage method, Lenis smooth scrolling, animated SVG icons and a full technical SEO/GEO pass. The existing tools (`/emailer`, `/brief`, `/brand`) are untouched apart from a `noindex` tag on `/brief/index.html`.

## Before → after
| Area | Before | After |
|---|---|---|
| Positioning | "Content that ranks. Systems that scale." (generic B2B SaaS) | "Get cited, not just ranked." (content engineer for IT, ops & security) |
| Indexing | `noindex, nofollow` | `index, follow`, canonical, sitemap, robots.txt |
| Lead magnet | Generic contact form | AI Visibility Snapshot section, 5-step process and a dedicated form |
| Offers | 3 generic engagement cards | Snapshot → GEO Strategy & Audit → Content Engineering Partner |
| Method | 7 workflow steps | 7-stage operating method with icons and illustrative outputs |
| Case studies | Challenge / Approach / Outcome | Challenge → Approach → Execution → Evidence, with Virima as the lead |
| Writing | List | Card grid with publication badges, a Bylined label and an animated filter |
| Motion | Basic reveals | Lenis, word-split headings, animated icons, sliding tab and filter indicators, parallax, magnetic buttons, animated FAQ |
| Schema | Person | WebSite, Person, ProfessionalService (OfferCatalog), FAQPage |

## Files
- `index.html`: homepage markup and CSS
- `assets/js/site.js`: all interactions (new)
- `assets/js/lenis.min.js`: Lenis 1.1.13, vendored, so there's no CDN dependency
- `favicon.svg`, `favicon-32.png`, `apple-touch-icon.png` (new)
- `robots.txt`, `sitemap.xml` (new)
- `brief/*.md`: documentation (new)
- `brief/index.html`: added `noindex` only

## Motion and interaction
- **Lenis:** `lerp 0.1`, wheel smoothing on desktop only. Touch scrolling stays native on phones and tablets (`syncTouch: false`), so there's no scroll hijacking. Lenis stops while the mobile menu is open. Anchor links use `lenis.scrollTo` with a header offset and move focus to the target for accessibility.
- **120Hz smoothness:** a single `requestAnimationFrame` loop drives Lenis, the progress bar, hero and portrait parallax, and the marquee, so they update once per display refresh (60, 90 or 120Hz). Only `transform` and `opacity` are animated. Parallax positions are measured once and cached, with no layout reads in the loop. Lenis's damping is time-based, so the feel is the same at any refresh rate.
- **Motion icons:** inline SVGs draw their strokes on reveal (stroke-dash animation), and each has one subtle looping part (float, pulse, slide or spin). Method icons redraw when you switch tabs.
- **Other details:** word-by-word heading reveals, staggered card reveals, an AI-answer typing demo, count-up metrics, a sliding tab indicator, a sliding filter pill, magnetic primary buttons (mouse only), a header that hides on scroll down and returns on scroll up, active-section underlines in the nav, and smooth FAQ open and close.
- **Reduced motion:** with `prefers-reduced-motion`, Lenis isn't started and every animation and transition is disabled. All content shows immediately.

## Validation
Tested with headless Chromium:
| Check | Result |
|---|---|
| Console / page errors (desktop 1440, iPad 820, iPhone 390) | None |
| Horizontal overflow | None on any size |
| Lenis active | Yes (`html.lenis`) |
| Anchor nav (#work) | Lands about 72px below the top, clearing the sticky header |
| Method tabs | Panel switches; indicator moves |
| FAQ | Opens and closes, one at a time |
| Writing filter | Filters to 4 Workwize items |
| Form validation | All 5 required fields flagged when empty |
| Reduced motion | No Lenis; all content visible |

## Form submission (limitation)
There's no backend in this repo, so the form validates input, then opens the visitor's email app with a pre-filled message to khushlaniunnati4@gmail.com. This is stated under the button. To collect submissions without relying on the visitor's email app, connect a form service (for example Formspree or a Vercel serverless function) and replace the `mailto` step in `site.js`.

## Facts used (all from her resume, portfolio and handover)
50+ SaaS companies; 6+ years since 2020; 100+ GEO-friendly Virima articles; Virima in the Google AI Overview for "CMDB software" (screenshot); 79% organic growth at Workspace91; employers and education as on her resume; 9 live article URLs; the client names from her one-pager. No testimonials, ratings, prices or new metrics were added.

## Needs Unnati's confirmation
- "6+ years" (site) vs "5+ years" (her one-pager and deck)
- The Glean, Sprinto and Keka logos (from her one-pager)
- Which Document360 pieces, if any, can be labelled bylined or ghostwritten

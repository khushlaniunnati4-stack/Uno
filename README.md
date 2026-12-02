# Uno

Unnati Khushlani's website and working tools. She's a content engineer for IT, operations and security.

**Live:** https://unowrites.vercel.app

## Structure

```
index.html              Homepage: hero, proof, 3 work cards, offers, short about, 4 FAQs, form
work.html               Full case studies + published writing
approach.html           Services, why-me table, 7-stage method, Snapshot demo, principles
about.html              Bio, timeline, education, extra FAQs
assets/css/site.css     All styles (shared by every page)
assets/
  js/site.js            Interactions: Lenis, reveals, icons, tabs, FAQ, form
  js/lenis.min.js       Lenis 1.1.13 (vendored)
  img/                  Photos: hero, chair and folded-arms cutouts (transparent WebP),
                        desk, about, window, avatar (each with a mobile size)
  ai-overview-proof.webp, og.jpg
favicon.svg, favicon-32.png, apple-touch-icon.png
robots.txt, sitemap.xml
emailer/                Pitch Emailer tool (noindex)
brief/                  Daily Brief tool (noindex) and project docs
  competitor-research.md
  brand-positioning.md
  website-copy.md
  seo-geo-audit.md
  implementation-report.md
brand/                  Brand kit: banner, signature, one-pager, deck source
```

## Deploy

The site is static. There's no build step.

1. **Vercel (current):** pushing to `main` redeploys unowrites.vercel.app automatically, as long as the Vercel project is connected to this repo. Check Vercel → Project → Deployments after pushing.
2. **Custom domain (recommended):** add it in Vercel → Project → Settings → Domains. Then update the canonical, Open Graph, JSON-LD URLs, `robots.txt` and `sitemap.xml` (listed in `brief/seo-geo-audit.md`).
3. **GitHub Pages (alternative):** Settings → Pages → Deploy from branch → `main` / root.

After deploying, submit `sitemap.xml` in Google Search Console.

## Editing copy
Edit the text directly in each page. Keep FAQ answers in sync with the `FAQPage` JSON-LD in that page's `<head>` (homepage has 4, about.html has 2).

**Client quotes:** the homepage proof section has a commented-out `.quotes` block. Uncomment it and add 2–3 real one-line quotes (name, role, company) as soon as clients send them. This is the biggest trust upgrade left.

Website by [Beyond Branding](https://thebeyondbranding.com).

# Uno

Unnati Khushlani's website and working tools. She's a content engineer for IT, operations and security.

**Live:** https://unowrites.vercel.app

## Structure

```
index.html              Homepage (markup and CSS)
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
Edit the text directly in `index.html`. Keep the FAQ answers in sync with the `FAQPage` JSON-LD in the `<head>`.

Website by [Beyond Branding](https://thebeyondbranding.com).

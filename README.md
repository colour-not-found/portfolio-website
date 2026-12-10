# colour_found — portfolio (mobile-first)

Static HTML/CSS/JS, no build step, no third-party requests (fonts are self-hosted).

## Run locally
Colour extraction reads image pixels, which browsers block on `file://`. Serve the folder:

    powershell -File tools\serve.ps1      # then open http://localhost:5173
    (or any static server)

## Structure
| File | Purpose |
|---|---|
| `css/site.css` | Fonts, **design tokens** (`:root` variables), reset, header/logo/nav/contact/footer — used on every page |
| `css/home.css`, `playground.css`, `about.css`, `project.css` | Page styles |
| `js/site.js` | Animated logo (10 faces, 300–1000 ms per letter), mobile hamburger menu + contact pop-out — every page |
| `js/colour.js` | Dominant-colour extraction (idle-time, off-main-thread decode) |
| `js/home.js` | Dominant-colour ambient glow for non-NDA project cards on Home |
| `js/playground.js` | Glow colours for playground tiles |
| `js/gallery.js`, `css/photos.css` | Photo dump gallery + lightbox (native `<dialog>`) |
| `pl/` | Polish version: same pages, same assets (paths use `../`) |
| `fonts/` | Inter (variable, latin + latin-ext) and 9 logo faces subset to the letters of `colour_found` |
| `_headers` | Cache headers for Netlify / Cloudflare Pages |

## Languages (EN / PL)
Each language is a separate static page (`/about.html` and `/pl/about.html`, etc.), linked by the **EN / PL** switch in the header. No JS needed, nothing flashes, search engines index both. **Every text change must be made in both files** (EN root, PL in `pl/`). Polish glyphs use a 7 KB Inter subset (`fonts/inter-polish.woff2`).
When you know the domain, add to each page's `<head>`: `<link rel="alternate" hreflang="en" href="https://YOURDOMAIN/about.html">` and the `pl` twin (absolute URLs), and set `<html lang>` (already done).

## Editing content
- **Home & project pages**: edit/add `<li><article class="work work--interactive" data-work data-glow="#hex">...</article></li>` in `index.html` and `pl/index.html` (linking to `project-01.html` etc., which include extended descriptions, role/scope/year metadata, and a clickable image gallery). For NDA projects, use `<article class="work work--nda">` (non-clickable, grayed, with `<span class="work__badge">NDA</span>`).
- **Photo dump**: add `<li><a class="photo" href="FULL"><img src="THUMB" width height loading="lazy"></a></li>` to `photo-dump.html` (and `pl/`). The Instagram link is at the bottom of the page and in the footer.
- **Playground**: set each tile's `href` (frame link + title link) — opens in the same tab.
- **Contact / social links**: header popover (repeated on each page) and footer.

## Performance notes (for hosting)
- One shared CSS file + one page CSS; all JS is `defer`; no render-blocking third parties.
- Inter is preloaded, with a metric-matched fallback (no layout shift). Logo fonts (~28 KB) load only after the page is idle.
- Thumbnails: export **AVIF/WebP**, ~1200 px on the long side (≤ 150 KB each), keep `width`/`height` set, keep `fetchpriority="high"` on the first card only. Use `<picture>`/`srcset` for a 600 px mobile version.
- Glow is a static `box-shadow` per card whose *opacity* is animated (compositor-only). Avoid animating blur/spread.
- Scroll handlers only write `transform`/`opacity`/`clip-path`; no layout reads per frame.
- Deploy with Brotli/gzip on (default on Netlify, Cloudflare, Vercel). Run Lighthouse on the live URL.

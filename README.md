# Altitude Thrill Adventure Travel website

A fast static website. It needs Node.js 18 or newer and no other packages.

    node build.mjs      # makes the website in dist/
    node check.mjs      # checks links, images and SEO tags
    node preview.mjs    # opens it at http://localhost:4173

## Change something
- Trip text, price, itinerary, FAQs: `content/trips/<trip>.json`
- Blog posts: `content/posts/`, other pages: `content/pages/`
- Traveller reviews: `content/reviews.json`. Only real reviews, copied word for word. Each one is `{"name":"","text":"","source":"Google","trip":"","tripSlug":"","photo":"","photoAlt":"","avatar":""}`. `source` shows as "Google review"; `tripSlug` links the trip; `photo` and `avatar` are image keys (optional, initials show without an avatar). The trail photos under the reviews are `trail-1` to `trail-7` in build.mjs
- Phone, email, popular treks, "Activities we offer" boxes, Google Analytics ID: `content/site.json`
- Design: `src/style.css`. Page layouts: `build.mjs`

Run `node build.mjs` and `node check.mjs` after every change, then upload `dist/`.

In a trip file, set `"hideAltitude": false` to show its altitude chart once the itinerary is correct.

## Put it online
1. Take a full backup of the WordPress files and database.
2. Upload everything inside `dist/`.
   - Cloudflare Pages or Netlify use `_redirects` and `_headers`.
   - Vercel uses `vercel.json`. The build writes it, so commit it when it changes. Test addresses ending in vercel.app are hidden from Google.
   - Apache or LiteSpeed hosting uses `.htaccess` (a hidden file, so make sure it is uploaded).
   - Plain nginx uses neither. The redirects must be added to its settings.
3. Open some old addresses and check that they work.
4. In Google Search Console, submit `https://altitudethrilladventure.com/sitemap.xml`.

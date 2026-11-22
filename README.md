# Наші. Хорватія

A one-page catalog of services offered by Ukrainians in Split, Croatia and nearby towns (Kaštela, Solin, Trogir, Podstrana, Omiš).
There is no backend: all data lives in a typed TypeScript file, and the site is built as a fully static export.

## Stack

- Next.js (App Router, `output: 'export'`), React, TypeScript (strict), Sass modules
- No UI libraries; icons are inline SVG; Inter font via `next/font`
- Feature-Sliced Design: `core → app → widgets → features → entities → shared` (imports only go down; each slice exposes its public API through `index.ts`)

## Getting started

Requires Node.js **22.18+** (`npm test` uses Node's built-in TypeScript type stripping).

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm test        # unit tests for filtering/sorting
npm run build   # static site in ./out
```

### Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_CONTACT_TELEGRAM` | Telegram username (without `@`) for the "Надаєте послуги?" section and the footer | `example_admin` |
| `NEXT_PUBLIC_SITE_URL` | Absolute site URL for link previews, canonical URLs and the sitemap. On Vercel the production domain is used automatically if this is not set | `http://localhost:3000` |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console "HTML tag" verification code (only the `content` value). Set to an empty value to remove the tag | the project's code (in `env.config.ts`) |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Umami Cloud website ID for analytics. Set to an empty value to turn analytics off | the project's ID (in `env.config.ts`) |

Set it in `.env.local` for local development, and under **Project Settings → Environment Variables** on Vercel.
The value is inlined at build time, so rebuild after changing it.

### Deploying to Vercel

Import the repository on Vercel. The Next.js preset works without changes: with `output: 'export'`, the build produces static files only.

### Analytics (Umami)

[Umami Cloud](https://cloud.umami.is) counts page views and button clicks — no cookies, no personal data, so no consent banner is needed.
The script loads only on the production domain (not on `localhost` or preview deployments).

Tracked click events (names in `src/shared/config/analytics/analytics.config.ts`):

| Event | Where | Data |
| --- | --- | --- |
| `contact-click` | contact buttons on cards and provider pages | `provider` (id), `type` (telegram, whatsapp, phone, instagram, website), `place` (card, page, bottom-bar) |
| `share-click` | "Поділитися" on a provider page | `provider` |
| `add-service-click` | header "Додати послугу" | — |
| `join-telegram-click` | "Написати в Telegram" in the join banner | — |
| `footer-telegram-click` | Telegram link in the footer | — |

In Umami open **Events**, then click an event to break it down by `provider` or `type`. To track another button, spread
`analyticsAttributes(ANALYTICS_EVENT.…, { … })` onto it.

### Google Search

The build generates `/sitemap.xml` (home + every provider page) and `/robots.txt`, and sets canonical URLs
(filtered links like `/?q=…` point to `/`). To get the site into Google:

1. Open [Google Search Console](https://search.google.com/search-console) → **Add property** → **URL prefix** → enter the production URL (e.g. `https://nashi-eu.vercel.app/`).
2. Choose **HTML tag** verification and copy only the `content="…"` value.
3. On Vercel add `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` (type **Config**) with that value, redeploy, then click **Verify** in Search Console.
4. In Search Console → **Sitemaps**, submit `sitemap.xml`.
5. Optional: **URL inspection** → paste the home URL → **Request indexing**.

Indexing usually takes from a few days to a few weeks. When you move to your own domain, add it as a new property and submit the sitemap again.

### Link preview image

`public/og.png` (1200×630) is the image Telegram, Viber and Facebook show when someone shares the site.
Its source is `assets/og-image.svg`. After editing the SVG, re-render it with Chrome (macOS):

```bash
cd assets && printf '<html><body style="margin:0"><img src="og-image.svg" width="1200" height="630"></body></html>' > /tmp/og.html && cp og-image.svg /tmp/ && "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --user-data-dir=/tmp/og-profile --window-size=1200,630 --screenshot=../public/og.png file:///tmp/og.html
```

Provider pages use the provider's first photo instead. Telegram caches previews: after a deploy, send the link to `@WebpageBot` to refresh it.

## Adding a new provider

1. **Get the person's consent first.** Agree on exactly which details and contacts they want published. They can ask to change or remove their card at any time.
2. Open `src/entities/provider/model/providers.const.ts`.
3. Add an object to the `providers` array:

```ts
{
  id: 'nails-olena-split',          // unique, lowercase latin letters and dashes
  name: 'Студія Олена',             // person or business name
  categoryId: 'beauty',             // see src/entities/category/model/categories.const.ts
  locations: ['split', 'solin'],    // see src/entities/location/model/locations.const.ts
  description: 'Манікюр і педикюр з покриттям гель-лаком.', // 1–2 sentences, shown on the card
  about: 'Довший текст для сторінки послуги.\n\nПорожній рядок — новий абзац.', // optional
  photos: [                         // optional; the first photo is also the card cover
    { src: '/providers/nails-olena-split/1.jpg', alt: 'Манікюр з гель-лаком' },
    { src: '/providers/nails-olena-split/2.jpg', alt: 'Французький манікюр' },
  ],
  services: ['манікюр', 'педикюр'], // optional, short tags (used by search)
  priceFrom: 'від 25 €',            // optional, free text
  rating: 4.8,                      // optional, 0–5 with one decimal; omit if there are no reviews yet
  reviewsCount: 23,                 // optional
  languages: ['українська', 'хорватська'], // optional
  contacts: {                       // include only what the provider agreed to publish
    telegram: 'example_user',       // username without @
    whatsapp: '+385 00 000 0000',   // international format; spaces are fine
    phone: '+385 00 000 0000',
    instagram: 'example.user',      // username without @
    website: 'https://example.com',
  },
  addedAt: '2026-11-20',            // ISO date; drives the "Нові спочатку" sort
},
```

4. Run `npm run lint && npm run build` (TypeScript flags a mistyped `categoryId`, location or field), then commit and push. Vercel redeploys automatically.

Each provider automatically gets their own page at `/provider/<id>/` (description, photo gallery, contacts, share button).
The catalog card opens it.

### Adding photos

1. Create a folder named after the provider id: `public/providers/<id>/`.
2. Put the photos there as `1.jpg`, `2.jpg`, … Before adding them:
   - resize to about **1600 px** on the long side and compress (JPG/WebP, ideally under ~300 KB each). Images are served as-is because a static site has no image optimizer;
   - remove location metadata (EXIF/GPS) — most export or "save for web" tools do this.
3. List them in `photos` with a short Ukrainian `alt` (it is the caption in the viewer and is read by screen readers).

**Consent for photos:** publish only photos the provider owns and agreed to share. Photos showing clients' faces or other identifiable people need those people's consent too. If in doubt, ask the data-protection owner.

**Available ids**

- Categories: `beauty`, `health`, `repair`, `auto`, `kids`, `documents`, `delivery`, `food`, `media`, `pets`, `cleaning`, `other`
- Locations, Split region: `split`, `kastela`, `solin`, `trogir`, `podstrana`, `omis`
- Locations, Zagreb region: `zagreb`, `velika-gorica`, `samobor`, `zapresic`, `sveta-nedelja`, `dugo-selo`

**Regions.** Towns are grouped into regions (`regions` in `src/entities/location/model/locations.const.ts`).
In the city dropdown each region is a group headed by its main city: choosing "Спліт і всі околиці" shows providers
from every town of that region; choosing a single town shows only that town.

To add a town: add its id to `LocationId` (`location.types.ts`), its label to `locations`, and the id to its region's `towns`.
To add a region (e.g. Rijeka): add `RegionId`, its towns, and a `regions` entry — it appears in the dropdown and the header automatically.
New categories: extend the union type and the constants array in `src/entities/category`.

**Removing a provider:** delete their object from the array and their `public/providers/<id>/` folder, then redeploy. Because the site is static, the card and page disappear with the next deploy.

## Shareable filters

Search, category, city and sort are stored in the URL, so a filtered view can be shared as a link:

```
/?q=манікюр&category=beauty&region=zagreb&sort=newest   # whole Zagreb region
/?city=samobor                                          # a single town
```

Default values are left out of the URL. Unknown values are ignored.

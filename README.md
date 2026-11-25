# Наші. Хорватія

A catalog of services offered by Ukrainians in Split, Croatia and nearby towns (Kaštela, Solin, Trogir, Podstrana, Omiš), plus the Zagreb region.
Cards live in Supabase once it is configured. Until then the site reads the checked-in list in `providers.const.ts`.

## Stack

- Next.js (App Router), React, TypeScript (strict), Sass modules
- Supabase (Postgres + Storage) for cards and photos. The public form saves a `pending` row; it appears on the site only after `status` is set to `published`
- No UI libraries; icons are inline SVG; Inter font via `next/font`
- Feature-Sliced Design: `core → app → widgets → features → entities → shared` (imports only go down; each slice exposes its public API through `index.ts`)

## Getting started

Requires Node.js **22.18+** (`npm test` uses Node's built-in TypeScript type stripping).

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm test        # unit tests for filtering/sorting
npm run build   # production build
```

### Configuration

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_CONTACT_TELEGRAM` | Telegram username (without `@`) for the "Надаєте послуги?" section and the footer | `example_admin` |
| `NEXT_PUBLIC_SITE_URL` | Absolute site URL for link previews, canonical URLs and the sitemap. On Vercel the production domain is used automatically if this is not set | `http://localhost:3000` |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Google Search Console "HTML tag" verification code (only the `content` value). Set to an empty value to remove the tag | the project's code (in `env.config.ts`) |
| `NEXT_PUBLIC_UMAMI_WEBSITE_ID` | Umami Cloud website ID for analytics. Set to an empty value to turn analytics off | the project's ID (in `env.config.ts`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL from the Supabase Connect dialog. Leave empty (together with the publishable key) to keep reading `providers.const.ts` | empty |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key from the same dialog (`sb_publishable_…`). Public read of `published` rows only | empty |
| `SUPABASE_SECRET_KEY` | Secret key from Settings → API Keys (`sb_secret_…`). Server only: the submission API and `npm run seed`. Never put it in client code | empty |

Set them in `.env.local` for local development, and under **Project Settings → Environment Variables** on Vercel.
`NEXT_PUBLIC_*` values are inlined into the browser bundle, so rebuild after changing those. The secret key stays on the server.

### Deploying to Vercel

Import the repository on Vercel and add the Supabase variables from the table above.
The site renders on the server, so a newly published card shows up within about a minute without a redeploy.

### Analytics (Umami)

[Umami Cloud](https://cloud.umami.is) counts page views and button clicks — no cookies, no personal data, so no consent banner is needed.
The script loads only on the production domain (not on `localhost` or preview deployments).

Tracked click events (names in `src/shared/config/analytics/analytics.config.ts`):

| Event | Where | Data |
| --- | --- | --- |
| `contact-click` | contact buttons on cards and provider pages | `provider` (id), `type` (telegram, whatsapp, phone, instagram, website), `place` (card, page, bottom-bar) |
| `share-click` | "Поділитися" on a provider page | `provider` |
| `add-service-click` | header and join banner "Додати послугу" | — |
| `submit-service` | "Надіслати на перевірку" on the add-service form | — |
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

## Adding a provider

People add themselves at `/dodaty/`. The form stores a row with `status = pending` and uploads photos to the `provider-photos` bucket. Nothing is public until you approve it.

1. Create a project at [supabase.com](https://supabase.com).
2. SQL Editor → paste `supabase/schema.sql` → Run.
3. In the project, open **Connect** and copy the two lines from the `.env.local` tab (`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`). Then in **Settings → API Keys → Secret keys** copy the secret key as `SUPABASE_SECRET_KEY`. Put all three in `.env.local` (see `.env.example`) and in Vercel.
4. `npm run seed` copies the current cards and their photos into Supabase as `published`.
5. New cards: open Table Editor → `providers` → set `status` to `published`. To take one down, set `hidden`.

A published card shows up within about a minute. Its page is `/provider/<id>/`.

Until the Supabase URL and publishable key are set, the site keeps reading `src/entities/provider/model/providers.const.ts` and the form answers that it is not connected yet.

**Consent.** Publish only details and photos the provider agreed to share. Photos of other people need those people's consent too.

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

**Removing a provider:** set `status` to `hidden` in Supabase. While the site still reads the TypeScript file, delete the object and the `public/providers/<id>/` folder, then redeploy.

## Shareable filters

Search, category, city and sort are stored in the URL, so a filtered view can be shared as a link:

```
/?q=манікюр&category=beauty&region=zagreb&sort=newest   # whole Zagreb region
/?city=samobor                                          # a single town
```

Default values are left out of the URL. Unknown values are ignored.

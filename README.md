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
| `NEXT_PUBLIC_SITE_URL` | Absolute site URL for link previews (Open Graph images). On Vercel the production domain is used automatically if this is not set | `http://localhost:3000` |

Set it in `.env.local` for local development, and under **Project Settings → Environment Variables** on Vercel.
The value is inlined at build time, so rebuild after changing it.

### Deploying to Vercel

Import the repository on Vercel. The Next.js preset works without changes: with `output: 'export'`, the build produces static files only.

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
- Locations: `split`, `kastela`, `solin`, `trogir`, `podstrana`, `omis`

To add a new town or category, extend the union type and the constants array in `src/entities/location` or `src/entities/category`.

**Removing a provider:** delete their object from the array and their `public/providers/<id>/` folder, then redeploy. Because the site is static, the card and page disappear with the next deploy.

## Shareable filters

Search, category, city and sort are stored in the URL, so a filtered view can be shared as a link:

```
/?q=манікюр&category=beauty&city=split&sort=newest
```

Default values are left out of the URL. Unknown values are ignored.

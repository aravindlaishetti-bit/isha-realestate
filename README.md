# ISHA REALESTATE Website

Premium cinematic real estate website for **ISHA REALESTATE** (Hyderabad, Telangana).

Built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, and GSAP.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Production build

```bash
npm run build
npm run start
```

## Project structure

- `app/` — App Router pages (Home, About, Properties, Property Details, Locations, Clear Title Guidance, Site Visit, Contact, Privacy Policy)
- `components/` — Reusable UI and section components
- `lib/` — Brand constants, property data model, WhatsApp helpers
- `public/images/` — Illustrative Indian regional stock images (see `public/images/ASSET-SOURCES.md` for source URLs, creators, and licenses)
- `public/videos/` — Optional background video clips

## Image and video assets

### Images (`public/images/`)
- `hyderabad-open-plots.jpg` — Hyderabad outskirts open plots and approach road (illustrative)
- `misty-hyderabad-fields.jpg` — Misty sunrise over a green field in Hyderabad
- `telangana-green-fields.jpg` — Green fields and hills in Suryapet, Telangana
- `warangal-surroundings.jpg` — Historic gateways amidst greenery in Warangal, Telangana
- `hyderabad-road-connectivity.jpg` — Aerial highway in Hyderabad
- `indian-village-aerial.jpg` — Aerial Indian village surrounded by rice fields
- `andhra-agricultural-fields.jpg` — Green agricultural fields and winding path in Andhra Pradesh
- `golden-hour-farmland.jpg` — Indian countryside with waterbody at sunset
- `indian-family-site-visit.jpg` — Indian family in an open green field (illustrative)
- `indian-consultant-explanation.jpg` — South Asian professionals collaborating in an office (illustrative)
- `indian-document-consultation.jpg` — Document consultation office scene (illustrative)

All current images are licensed Pexels stock photos used as illustrative regional visuals only — they do not depict actual ISHA REALESTATE properties. A visible illustrative-image disclaimer appears in the footer. See `public/images/ASSET-SOURCES.md`.

### Videos (`public/videos/`)
- `mist-reveal.mp4` — licensed Pexels mist/fog clip retained as an optional asset; not required by the current UI.

The homepage hero, mist reveal, and closing sections use the JPEG images above with CSS gradients, GSAP, and Framer Motion animations.

## Adding real property listings

Edit `lib/properties.ts` and add verified property entries to the `properties` array.
Only add genuine listings with confirmed details (no fake prices or unverified claims).

## Notes

- Contact/site-visit forms open WhatsApp with pre-filled enquiry details (no backend required).
- No fake listings, reviews, or legal guarantees are included.
- For production deployment, update `BRAND.siteUrl` in `lib/constants.ts` to your real domain.

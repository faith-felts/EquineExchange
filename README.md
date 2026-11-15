# Equine Exchange

Equine Exchange is a responsive React marketplace MVP for discovering horses and following simulated auctions. Buyers can search and filter sample listings, review horse details and breed background, save favorites, and place simulated bids. Sellers can create a sample listing. Listings, bids, and favorites are in-memory demo data and reset when the page is refreshed.

> **Demo limitations:** This is a frontend class project, not a live marketplace. Listings are sample data; bids do not create real offers; there are no accounts, authentication, payment processing, or backend persistence. Seller and buyer pages are demonstrations and are not protected routes.

## Technology

- React 18, Vite, and React Router
- React Context for shared auction and favorites state; local component state for forms and filters
- Wikipedia REST API for supplemental breed summaries
- Horse photography served from Pexels
- Vitest, jsdom, and React Testing Library
- Vercel SPA rewrite configuration

## Run locally

Requirements: Node.js 18+ and npm.

```sh
npm install
npm run dev
```

Vite prints a local URL (normally `http://localhost:5173`). To run the tests and verify the production build:

```sh
npm test
npm run build
```

To preview the production build locally, run `npm run preview` after building.

## Tests

Tests use Vitest with jsdom and React Testing Library. Run the complete suite with `npm test`; Vitest exits with a non-zero status if any test fails. Tests are organized beside the behavior they cover:

- **Marketplace:** search, combined filters, bid sorting, empty results, and clearing filters.
- **Horse cards and favorites:** listing content, details links, saving/removing favorites, and buyer shortlist empty/populated states.
- **Auction state and seller listings:** bid updates, unknown listing IDs, new-listing defaults, seller form submission, and form reset.
- **Horse details:** valid bid updates, rejected amounts below the minimum or outside $100 whole-number increments, and missing listings.
- **Breed information:** loading, successful summary rendering, missing articles, request failures, title encoding, and HTTP errors.

Network-dependent breed lookups are mocked in component tests; service tests stub `fetch`, so the suite runs without internet access or external services. Add or update a focused test in the relevant `*.test.*` file whenever user-visible behavior changes.

## Routes and features

| Route | View | Features |
| --- | --- | --- |
| `/` | Home | Marketplace introduction and featured horses |
| `/auctions` | Browse auctions | Search by name, breed, location, or discipline; filter by breed and discipline; sort by current bid |
| `/horses/:horseId` | Horse details | Listing details, Wikipedia breed summary, bid history, simulated bid form, and favorite toggle |
| `/seller` | Seller dashboard | Create a horse listing; view listings created in the current session |
| `/account` | Buyer account | Review saved horses for the current session |
| `*` | Not found | Friendly fallback for unknown routes and listing IDs |

## API

The details page requests a public Wikipedia page summary:

```text
GET https://en.wikipedia.org/api/rest_v1/page/summary/{encoded-breed-title}
```

No API key is required. The app shows loading, missing-page, and request-error states and links to the source article when available. Wikipedia is supplemental background only; it does not verify a horse's identity, pedigree, ownership, soundness, training, or health. Auction and listing data are local sample data, not API data.

## Deployment

To deploy, import this repository into [Vercel](https://vercel.com/), keep the default Vite build command (`npm run build`) and output directory (`dist`), then deploy. `vercel.json` rewrites SPA paths to the app entry point so direct navigation to a route works.

**Live deployment URL:** Not deployed yet. Add the Vercel URL here after deployment.

## Screenshots

Screenshots are not included yet. Capture the Home, Browse Auctions, and Horse Details views at desktop and mobile widths after running the app locally or deploying it.

## Known issues and next steps

- Demo changes exist only in memory and reset on refresh; this is intentional for the MVP.
- Pexels-hosted images require an internet connection.
- Auction dates and bid activity are illustrative; there is no real-time countdown or server-side bid validation.
- Add backend persistence, authentication and role permissions, verified seller/listing workflows, real auction timing, notifications, and compliant payments in a future full-stack release.

# Equine Exchange

Equine Exchange is a responsive React horse marketplace. Users can search listings, filter by breed and discipline, view horse details and breed context, save favorites, place demo bids, create listings, and manage an authenticated account.

## Technology

- React 18, Vite, React Router 7
- React Context for authentication, auction state, and favorites
- Wikipedia REST API for supplemental breed summaries
- Vitest, jsdom, and React Testing Library
- Vercel deployment with SPA rewrites

## Local setup

Requirements: Node.js 18+ and npm.

```sh
npm install
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

```sh
npm test
npm run build
npm run preview
```

## Authentication

The app supports registration, login, logout, persisted in-tab sessions, and protected `/seller` and `/account` routes.

When `VITE_AUTH_API_URL` is unset, the app uses demo authentication. Use either demo account with any password:

| Account | Email | Role |
| --- | --- | --- |
| Admin | `admin@example.com` | Admin |
| User | `user@example.com` | User |

New demo registrations receive the user role; the demo-account email addresses are reserved in demo mode. In the seller dashboard, users can see and remove their own listings; admins can see, search, and remove listings from any seller. Admin search matches horse name, breed, location, discipline, seller, and description. New listings store the creator's user ID in browser storage.

### Demo authentication limitations

Demo authentication is only a frontend demonstration, not a secure identity system. This remains true when the frontend is hosted on a public production URL. Do not enter real passwords, personal information, or other sensitive data.

- There is no authentication server in demo mode. The demo credentials are built into the frontend; registered accounts and marketplace data are stored in the current browser and are not shared between browsers.
- Registered passwords are salted and hashed in browser storage, but the demo uses SHA-256 (and a non-cryptographic fallback when Web Crypto is unavailable). This is not a production password-storage method.
- The demo creates a JWT-shaped token in the browser that expires after 30 minutes. Its signature is not a server-generated, cryptographically verified JWT signature, and the client decodes claims without verifying a signature. The token is stored in `sessionStorage`, which is accessible to JavaScript and is not an `HttpOnly` cookie.
- The displayed user role, listing owner IDs, and admin listing-removal checks are controlled by client-side state and browser storage. They can be changed or bypassed and do not provide real authorization.
- The CSRF value is a browser-generated nonce. Without a server validating it, it does not provide CSRF protection.
- `VITE_DEMO_AUTH_SECRET` is bundled into frontend code like any `VITE_*` variable. It only changes the input used for the demo token's placeholder hash; it is not a secret or a real signing key.

These demo limitations apply whenever `VITE_AUTH_API_URL` is unset, regardless of where the frontend is deployed.

For production authentication, set `VITE_AUTH_API_URL` to a secure backend base URL:

```text
VITE_AUTH_API_URL=https://api.example.com
```

The expected backend endpoints are:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`

Successful register and login responses must include JSON in this shape:

```json
{
  "user": { "id": "user-id", "name": "Rider", "email": "rider@example.com", "role": "user" },
  "token": "server-issued-token"
}
```

The current frontend keeps that returned token in `sessionStorage` and reads its claims without verifying its signature. It sends credentials and a CSRF nonce with auth requests, but is not sufficient for production-grade token security by itself. A production backend must verify JWT signatures, enforce access control, validate input, set expiration and rotation policies, and reject CSRF requests. For role-aware dashboard controls, the authenticated user response and signed token should include the user's role. Any production listing deletion endpoint must independently verify that the requester owns the listing or has the admin role; hiding or showing a browser button is not a security boundary. Refresh-token cookies should use `HttpOnly`, `Secure`, and `SameSite` attributes. A cookie-only session would also require a backend session-validation endpoint and client rehydration flow.

## Security and data

- React text interpolation escapes user-provided values by default.
- Registration, login, listing, and bid inputs use validation and error states.
- The demo seller dashboard filters listings by owner ID and allows admins to remove any listing. This client-side behavior is for demonstration only; it is not a substitute for server-side role and ownership enforcement.
- A per-tab CSRF session nonce is attached to authentication forms and API requests. Production CSRF enforcement must occur on the server and use its own validated session or origin policy.
- The demo token is stored in session storage, and demo password hashes stay in browser storage; neither should be treated as production authentication or password storage.
- `VITE_AUTH_API_URL` must be public-safe configuration; API secrets must never use a `VITE_` prefix.
- Local listings, bids, favorites, and demo accounts are browser data, not shared server records.

## API integration

Horse and auction data are local sample data. The breed details view calls:

```text
GET https://en.wikipedia.org/api/rest_v1/page/summary/{encoded-breed-title}
```

The service handles loading, missing articles, request failures, and HTTP errors. It does not require an API key.

## Tests

Run the complete suite:

```sh
npm test
npm run build
```

Tests cover components, contexts, auctions, favorites, protected-route behavior, authentication forms and state, API failures, and edge cases. Add focused `*.test.*` files next to changed behavior.

## Routes

| Route | View | Access |
| --- | --- | --- |
| `/` | Home | Public |
| `/auctions` | Browse auctions | Public |
| `/horses/:horseId` | Horse details | Public |
| `/seller` | Seller dashboard and listing moderation | Signed-in users; admin controls all listings |
| `/account` | Buyer account | Protected |
| `/login` | Sign in | Public |
| `/register` | Registration | Public |
| `*` | Not found | Public |

## Vercel deployment

Import the repository into Vercel. Use:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_AUTH_API_URL` if a backend authentication API is used
- Environment variable: `VITE_DEMO_AUTH_SECRET` only to customize the demo token's placeholder hash input; it is public frontend configuration, not a signing secret

`vercel.json` rewrites all application paths to `index.html` for direct route navigation.

Never place private API keys or backend signing secrets in Vite environment variables; values prefixed with `VITE_` are bundled into public browser code.

## Screenshots

Desktop (1440 x 1200) and mobile (390 x 844) captures are stored in [`docs/screenshots/`](./docs/screenshots/).

![Home page](./docs/screenshots/home.png)
![Browse auctions](./docs/screenshots/auctions.png)
![Horse details](./docs/screenshots/horse-details.png)
![Seller dashboard](./docs/screenshots/seller-dashboard.png)
![Saved horses](./docs/screenshots/saved-horses.png)

## Known issues and future work

- The demo backend does not provide server-verifiable JWTs or multi-device accounts.
- Listings, bids, and favorites persist only in the current browser.
- A future release should add a real server with HttpOnly secure cookies, refresh rotation, server-enforced role permissions, database persistence, real auction timing, notifications, and payments.

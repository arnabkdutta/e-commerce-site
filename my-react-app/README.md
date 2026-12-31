# ShopHub React frontend

This React and TypeScript app uses Vite for local development and production builds.

## Development

```bash
npm install
npm run dev
```

Vite serves the app at `http://localhost:5173` by default. The API defaults to `http://localhost:5000/api`.

## Environment

Copy `.env.example` to `.env.local` and set the values you need. Variables exposed to the browser must use the `VITE_` prefix:

- `VITE_API_URL`
- `VITE_GOOGLE_CLIENT_ID` (Google Identity Services Web OAuth client ID)
- `VITE_GOOGLE_PAY_ENVIRONMENT`
- `VITE_GOOGLE_PAY_MERCHANT_ID`
- `VITE_GOOGLE_PAY_GATEWAY`
- `VITE_GOOGLE_PAY_GATEWAY_MERCHANT_ID`

Google Pay and PayPal keys used by frontend code are public client configuration. Do not put server secrets in `VITE_` variables.

To enable Google sign-in, create a Web OAuth client in Google Cloud, add your local and production site origins to its authorized JavaScript origins, then set the same client ID as `VITE_GOOGLE_CLIENT_ID` in the frontend and `GOOGLE_CLIENT_ID` in the API environment. The API verifies Google's ID token before it creates a session.

## Scripts

- `npm run dev` (or `npm start`) starts the Vite development server.
- `npm run build` runs TypeScript project checks and creates a production bundle in `dist/`.
- `npm run preview` serves the production bundle locally.
- `npm test` starts Vitest in watch mode; `npm run test:run` runs it once.

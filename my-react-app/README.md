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
- `VITE_GOOGLE_PAY_ENVIRONMENT`
- `VITE_GOOGLE_PAY_MERCHANT_ID`
- `VITE_GOOGLE_PAY_GATEWAY`
- `VITE_GOOGLE_PAY_GATEWAY_MERCHANT_ID`

Google Pay and PayPal keys used by frontend code are public client configuration. Do not put server secrets in `VITE_` variables.

## Scripts

- `npm run dev` (or `npm start`) starts the Vite development server.
- `npm run build` runs TypeScript project checks and creates a production bundle in `dist/`.
- `npm run preview` serves the production bundle locally.
- `npm test` starts Vitest in watch mode; `npm run test:run` runs it once.

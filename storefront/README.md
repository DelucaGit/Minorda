This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Configuration

The store reads a handful of server-only environment variables. Copy `.env.example` to `.env.local` and fill them in; `.env.local` is ignored by git.

- `STORE_SOURCE` chooses the catalog: `preview` uses the built-in preview products, `shopify` uses a Shopify Storefront API. When it is unset, `next dev` uses `preview` and `next build` / `next start` use `shopify`.
- `SHOPIFY_STOREFRONT_ENDPOINT` is the Storefront API GraphQL URL of the shop to sell from. It is required whenever the source is `shopify`. There is no default: if it is missing, the first page that reads the catalog throws, so `npm run build` and the production server fail with a message naming the variable instead of quietly showing another shop's products.
- `SHOPIFY_STOREFRONT_PRIVATE_TOKEN` is optional. When it is set, every Storefront API request sends it in the `Shopify-Storefront-Private-Token` header. Use a private Storefront token from the Headless channel, never an Admin API token, and never put it under a `NEXT_PUBLIC_` name: only server code reads it, so it stays out of the browser bundle. Leave it empty for the public demo store.

The cart and favorites lookups are rate limited so that one visitor cannot use up the shop's Shopify request budget. To tell visitors apart, the server needs the visitor's real IP address, and that address can only be trusted if it comes from a proxy or hosting platform in front of the app. A visitor can put any address they like in the `X-Forwarded-For` header, so the app never trusts the first entry of that header. Set at most one of these two variables, depending on where the site is hosted:

- `TRUSTED_CLIENT_IP_HEADER` is the name of a header that your hosting platform or proxy always sets and overwrites with the visitor's address, for example `x-vercel-forwarded-for` on Vercel, `cf-connecting-ip` behind Cloudflare, or `x-real-ip` behind an nginx that sets it. Only use a header that the platform overwrites; a header that is passed through from the visitor can be faked. If the header holds a list, the first entry is used.
- `TRUSTED_PROXY_COUNT` is the number of proxies in front of the app that each append to `X-Forwarded-For`, for example `1` for a single load balancer. The app then reads the address that the outermost of those proxies saw and ignores anything the visitor added before it. It must be a whole number of at least 1; any other value is treated as if it were not set.

When neither is set, the app does not read any address header at all. Every visitor then shares one bucket of 600 calls per minute per lookup, which protects the Shopify budget during a flood but does not single out one visitor. With one of them set, each visitor gets 60 calls per minute per lookup.

- `SHOPIFY_CHECKOUT_HOSTS` is a comma-separated list of extra host names that the "Till kassan" button may send shoppers to, for example `minorda.se,checkout.minorda.se`. Before a checkout link from Shopify is shown, the app checks that it is an https address on exactly one of the allowed hosts: the host of `SHOPIFY_STOREFRONT_ENDPOINT`, plus the hosts listed here. Subdomains are not included automatically, so list every host the checkout can be on. If the shop has a primary domain in Shopify, its checkout links use that domain, so add it here; otherwise the link is rejected and the button falls back to the store's own checkout page instead of Shopify's. Leave it empty if checkout runs on the same host as the Storefront endpoint.

To build against the public Shopify demo store, which is useful as a check that the GraphQL queries still work, opt in explicitly:

```bash
SHOPIFY_STOREFRONT_ENDPOINT=https://apparel-athleisure.mock.shop/api/2026-10/graphql.json npm run build
```

To build without Shopify at all, use `STORE_SOURCE=preview npm run build`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

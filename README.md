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

## Editor access (`/editor`)

The editor page is protected by a passcode that is checked on the server. Set it in `.env.local` (local) or in your hosting provider's environment variables (e.g. Vercel → Settings → Environment Variables):

```bash
EDITOR_PASSCODE=choose-a-long-random-passcode
```

- Visitors without the passcode only see the unlock screen.
- If `EDITOR_PASSCODE` is not set, the editor stays locked.
- A successful unlock lasts 8 hours (httpOnly cookie). Changing the passcode signs everyone out.
- The `/api/entries` write routes are separate and use `API_WRITE_TOKEN`.

## Database changes

The `entries` table gained `author_role` and `author_avatar` columns and three indexes (`created_at`, `category`, `rank`). Run this once against your Neon database **before deploying**:

```bash
npm run db:push
```

The new columns are nullable, so existing rows keep working.

## Environment variables

| Variable | Used for |
|---|---|
| `DATABASE_URL` | Neon connection string |
| `API_WRITE_TOKEN` | Bearer token for `POST/PATCH/DELETE /api/entries` and `/api/upload` |
| `EDITOR_PASSCODE` | Passcode for `/editor` |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob (cover image uploads) |

The editor saves through the server directly, so it no longer needs `API_BASE_URL`.

## Reader

The home page is an Instagram-style feed: a ranked stories rail (tap for the full-screen viewer), topic chips, search (press `/`), likes and saved stories (stored in the browser), and a bottom nav on phones. It still reads from `src/data/mockEditions.ts`.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

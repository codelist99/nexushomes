# Emerald City Investors landing page clone

Static, pixel-faithful copy of the live Emerald City Investors landing page.

## Run locally

```powershell
npm install
npm run dev
```

Then open <http://localhost:3000>.

The mirrored page uses the original site's hosted fonts, images, styles, and links so its visual presentation remains aligned with the source offer. Form submissions are stored in the connected Neon Postgres database.

## Admin

Open `/admin` and enter the `ADMIN_PIN` configured in Vercel. The streamlined dashboard contains an overview and searchable lead inbox.

Required environment variables:

- `DATABASE_URL` — injected automatically by the connected Neon integration
- `ADMIN_PIN` — protects access to lead data

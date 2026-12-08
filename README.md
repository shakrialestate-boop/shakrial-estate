# Shakrial Estate & Builders website

React 18 + Vite + Tailwind (client), Node + Express + MongoDB (server).
The database holds site content only. Enquiries are never stored: every form,
button and the chat assistant open WhatsApp with the message filled in.

## 1. Requirements

- Node.js 20 or newer
- MongoDB running locally (default `mongodb://127.0.0.1:27017`)

## 2. First run

```bash
npm run setup                       # installs root, server and client packages
cp server/.env.example server/.env  # Windows: copy server\.env.example server\.env
```

Open `server/.env` and set:

- `JWT_SECRET`: a long random string. Generate one with
  `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` (10+ characters)
- Cloudinary keys: optional locally. Without them, uploads go to `server/uploads`.

```bash
npm run seed        # admin account + facts from the client form (safe to run again)
npm run seed:demo   # optional: 12 SAMPLE listings for testing
npm run dev         # API on :5000, site on http://localhost:5173
```

Admin panel: http://localhost:5173/admin (also linked in the footer).
In the admin: Ctrl/⌘+K search and jump, N new item, / filter the list, Ctrl/⌘+S save.

**First thing in admin: Settings > WhatsApp number.** Until it is set, all forms
and WhatsApp buttons are hidden on purpose. Add a phone number to show Call buttons.

The three projects are seeded as hidden drafts. Each needs a price or payment plan
before "Show on website" can be ticked.

Remove the samples before launch: `npm run seed:demo:clear`.

The two hero photos in `client/public/images/` are placeholders you supplied (554px and
472px wide). Replace them with the client's own, larger photos before launch and update
`heroPhotos` in `client/src/data/content.js`.

## 3. Commands

| Command | What it does |
|---|---|
| `npm run dev` | API and site with live reload |
| `npm test` | API tests (uses database `shakrial_test`) and client logic tests |
| `npm run check:tokens` | Flags raw colours and one-off sizes in client code |
| `npm run seed` | Creates or updates the admin account; fills empty settings |
| `npm run seed:demo` / `seed:demo:clear` | Add or remove SAMPLE listings |
| `npm run build` then `npm start` | Production: the server serves the built site on :5000 |

## 4. Deploying (one Node service)

1. MongoDB Atlas: create a cluster and database user, allow your host's IP, copy the connection string.
2. Cloudinary: copy cloud name, API key and API secret from the dashboard.
3. On the host (Render, Railway, a VPS...):
   - Build command: `npm run setup && npm run build`
   - Start command: `npm start`
   - Environment variables:
     `NODE_ENV=production`, `MONGODB_URI=<Atlas string>`, `JWT_SECRET=<random>`,
     `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`,
     `TRUST_PROXY=1` (behind the host's HTTPS proxy), `ADMIN_EMAIL`, `ADMIN_PASSWORD`
   - `PORT` is usually set by the host.
4. Run `npm run seed` once on the host (or locally against the Atlas string) to create the admin.
5. Serve the site over HTTPS. The admin cookie is `Secure` in production.

In production the server refuses to start without Cloudinary keys and a strong `JWT_SECRET`.
Files in `server/uploads` are for development only: most hosts wipe them on redeploy.

### Optional: instant public site on Render's free plan

Free web services sleep after 15 minutes idle and take ~30 s to wake. To avoid that wait,
serve the public site from a Render **Static Site** (never sleeps) and keep the web service
above for the API and admin panel.

- Static Site: root directory `client`, build command `npm ci && npm run build`, publish directory `dist`.
  - Environment: `SNAPSHOT_API_URL=https://<api-service>.onrender.com`. The build saves
    `GET /api/site` into the bundle (`client/scripts/snapshot.js`), so the first page shows
    real content at once; the live API then refreshes it in the background.
  - Redirects/Rewrites, in this order:
    1. `/api/*` → `https://<api-service>.onrender.com/api/*` (Rewrite)
    2. `/*` → `/index.html` (Rewrite)
- Web service: add `CLIENT_ORIGIN=https://<static-site>.onrender.com` (plus your custom domain,
  comma separated) so admin saves pass the origin check, and `STATIC_DEPLOY_HOOK_URL=<static
  site's deploy hook>` so admin edits rebuild the snapshot automatically.

## 5. Structure

```
client/   React site and admin panel (admin loads separately at /admin)
  src/data/content.js     fixed page copy from the approved layouts
  src/data/SiteData.jsx   loads all live content from GET /api/site
  src/lib/chatbot.js      rule-based chat assistant (no AI service)
  src/admin/resources.js  what each admin section edits
server/   Express API
  src/models/       Mongoose models
  src/validation.js Zod rules (photos max 8, FAQs max 10, offices max 5...)
  src/routes/       public, auth, admin, uploads
  scripts/          seed scripts
```

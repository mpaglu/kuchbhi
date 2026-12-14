# Kuch Bhi

Kuch Bhi ("anything" in Urdu): customers request content writing, video editing, photography, calligraphy, car service, or anything else, through one form.

## What's here

| File | What it does |
| --- | --- |
| `content-writing.html` … `car-service.html` | One page per service, for Google searches. Made from the home page's styles; to change them, edit and re-run the generator or edit the page directly. |
| `terms.html` | Cancellations, refunds and privacy. |
| `media/` | The explainer reels (English and Urdu) and their covers. |
| `apps-script/` | Optional script that copies website requests into the Google Sheet. |
| `index.html` | The website. Services are listed in the `svcs` array in its script. Without the server (GitHub Pages) the request form opens WhatsApp; with it, requests are saved. |
| `public/admin.html` | Admin page at `/admin` to see requests and change their status (server only). |
| `server.js` | Web server and bookings API. Saves to a SQLite file. No packages to install. |
| `data/kuchbhi.db` | The database. Created on first run. Back it up. |

## Settings at the top of the script in `index.html`

| Setting | What it does |
| --- | --- |
| `PRICES` | Starting price for each service, shown as "From Rs …" on its card. `null` hides it. |
| `WORK` | Real work samples for the "Recent work" gallery. Put photos in `media/work/`. The gallery stays hidden while the list is empty. |
| `REVIEWS` | Real customer quotes (ask them first). Hidden while empty. |
| `SHEET_URL` | Saves a copy of every request and join form to the tracker sheet. Setup: `apps-script/README.md`. |
| `GOATCOUNTER` | Free visitor stats from goatcounter.com. Put your site code here. |

Urdu text for the page is in the `UR` object (the English is the page itself), and service
names and descriptions in both languages are in `svcs`. Visitors switch with the اردو button;
`?lang=ur` at the end of the address opens the page in Urdu.

## Run it on your computer

Needs Node.js 22.13 or newer (https://nodejs.org).

```bash
ADMIN_TOKEN=choose-a-long-secret-here npm start
```

Then open http://localhost:3000 for the site and http://localhost:3000/admin for bookings
(sign in with the same `ADMIN_TOKEN`).

On Windows PowerShell:

```powershell
$env:ADMIN_TOKEN="choose-a-long-secret-here"; npm start
```

## Settings

| Variable | Default | Meaning |
| --- | --- | --- |
| `ADMIN_TOKEN` | none | Password for `/admin`. At least 12 characters. Without it the admin page stays locked. |
| `PORT` | `3000` | Port to listen on. Most hosts set this for you. |
| `DB_PATH` | `data/kuchbhi.db` | Where the database file lives. |

## Put it online with GitHub Pages (free)

The site lives at `https://mpaglu.github.io/kuchbhi/`. GitHub Pages publishes `index.html` from the top of
the `main` branch (Settings → Pages → Deploy from a branch → `main` / `(root)`), and every push goes live in a
minute or two.

GitHub Pages cannot run `server.js`, so there the **Request a service** form opens WhatsApp
(+92 304 0587278) with the details filled in, and visitors can email kuchbhihelp@gmail.com instead.
When the site runs on Render with the server, bookings are saved in the database instead.

## Put it online (Render, one click)

This folder includes `render.yaml`, which sets everything up on Render: the server, a random `ADMIN_TOKEN`
and a disk that keeps the database safe across restarts.

1. Create a free GitHub account and a new repository, then upload the contents of this folder to it
   (on github.com: **Add file → Upload files**, drag everything in, **Commit**).
2. Create a Render account at https://render.com and sign in with GitHub.
3. In Render choose **New → Blueprint**, pick your repository, and click **Apply**.
4. When it finishes, Render shows your site's address (like `https://kuch-bhi.onrender.com`).
5. To find your admin password: open the service in Render → **Environment** → copy `ADMIN_TOKEN`.
   Use it at `https://<your-address>/admin`.

The persistent disk needs Render's paid Starter plan. Without a disk, bookings are wiped on every restart.

To use your own domain (for example `kuchbhi.pk`), buy it from a domain registrar, then in Render open
the service → **Settings → Custom Domains** and follow the instructions there.

Other hosts work too (Railway, Fly.io, a VPS): run `npm start`, set `ADMIN_TOKEN`, and point `DB_PATH`
at a file on a persistent volume.

## API

- `POST /api/bookings` — create a booking. JSON body: `service`, `name`, `contact`, and optionally `message`, `date` (YYYY-MM-DD) and `budget`. Returns `{ "ref": "KB-1A2B3C4D" }`.
- `GET /api/bookings` — list bookings (newest first). Needs `Authorization: Bearer <ADMIN_TOKEN>`.
- `PATCH /api/bookings/:id` — body `{ "status": "new" | "confirmed" | "completed" | "cancelled" }`. Needs the admin token.

Requests are limited to 10 per visitor per 10 minutes, and a hidden form field catches simple spam bots.

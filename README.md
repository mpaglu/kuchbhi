# Kuch Bhi

A services marketplace website (photographers, writers, video editors and more) with a small backend that saves bookings.

## What's here

| File | What it does |
| --- | --- |
| `public/index.html` | The website. The **Book** form sends bookings to the server. |
| `public/admin.html` | Admin page at `/admin` to see bookings and change their status. |
| `server.js` | Web server and bookings API. Saves to a SQLite file. No packages to install. |
| `data/kuchbhi.db` | The database. Created on first run. Back it up. |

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

## Put it online with GitHub Pages (free, bookings not saved)

GitHub Pages hosts the website for free at `https://mpaglu.github.io/kuchbhi/`, but it cannot run
`server.js`, so the **Book** form cannot save bookings there. Use Render (below) when you need bookings.

1. On GitHub open the repository's **Settings → Pages**.
2. Under **Build and deployment → Source**, choose **GitHub Actions**.
3. Open the **Actions** tab and re-run **Publish to GitHub Pages** (or push any change).
   After a minute or two the site is live.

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

- `POST /api/bookings` — create a booking. JSON body: `provider`, `service`, `name`, `contact`, `date` (YYYY-MM-DD), `budget` (optional), `message` (optional). Returns `{ "ref": "KB-1A2B3C4D" }`.
- `GET /api/bookings` — list bookings (newest first). Needs `Authorization: Bearer <ADMIN_TOKEN>`.
- `PATCH /api/bookings/:id` — body `{ "status": "new" | "confirmed" | "completed" | "cancelled" }`. Needs the admin token.

Bookings are limited to 10 per visitor per 10 minutes, and a hidden form field catches simple spam bots.

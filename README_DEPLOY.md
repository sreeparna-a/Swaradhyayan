# Swaradhyayan – Raaga Knowledge Module

Frontend: static HTML/CSS/JS.
Backend: XML dataset + XQuery REST API, served by **BaseX**'s built-in
HTTP/RESTXQ server.
Web server: **Apache**, serving the frontend and reverse-proxying `/api/*`
to BaseX.
Accounts: sign up / sign in, with each user's practice progress saved per account (see **Accounts & progress** below).

```
swaradhyayan/
├── data/raagas.xml          dummy dataset (Bhatkhande Vol. 2 style schema)
├── data/sessions.xml        guided riyaaz sessions + lessons (the practice catalog)
├── restxq/api.xqm           raaga REST API (BaseX RESTXQ module)
├── restxq/users.xqm         accounts: password hashing, session tokens
├── restxq/auth.xqm          POST /auth/signup, /auth/signin, /auth/signout, GET /auth/me
├── restxq/progress.xqm      GET /sessions, GET /progress, POST /progress/complete, /progress/time
├── restxq/dashboard.xqm     GET /dashboard (per-user)
├── scripts/setup-db.bxs     creates both databases
├── frontend/                static site (this is the Apache DocumentRoot)
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js
├── apache/swaradhyayan.conf Apache vhost (static site + /api proxy)
└── README_DEPLOY.md         this file
```

The XQuery logic and JSON output in `restxq/api.xqm` were already tested
against `data/raagas.xml` with BaseX's query processor while building this
(9 raagas loaded, filtering, detail, and similar-raaga lookups all verified).
What's left is standing up BaseX's HTTP layer and Apache on your server.

## 1. Install Java + BaseX (full distribution, with HTTP server)

The Debian/Ubuntu `basex` package only ships the standalone query engine —
it does **not** include the bundled Jetty-based HTTP server, so `basexhttp`
won't exist if you install it that way. Use the official full distribution
instead:

```bash
sudo apt install openjdk-21-jre-headless   # or any Java 11+
cd /opt
sudo wget https://files.basex.org/releases/latest/BaseX.zip
sudo unzip BaseX.zip -d basex
sudo ln -s /opt/basex/bin/basexhttp /usr/local/bin/basexhttp
sudo ln -s /opt/basex/bin/basex     /usr/local/bin/basex
```

(If `files.basex.org` isn't reachable from your box, BaseX is also
distributed via their GitHub releases at `github.com/BaseXdb/basex`.)

## 2. Create the databases

```bash
cd /path/to/swaradhyayan
basex -c "$(cat scripts/setup-db.bxs)"
```

This creates two databases:

- `swaradhyayan` — raagas, dashboard extras and the practice **sessions** catalog (content; safe to rebuild any time).
- `swaradhyayan_users` — user accounts and login sessions. **Do not recreate this one on updates**, or every account is deleted. Back it up (`basex -c "EXPORT /backups/users"` after `OPEN swaradhyayan_users`, or copy `<basex>/data/swaradhyayan_users`).

Verify:

```bash
basex -q "count(db:get('swaradhyayan','sessions.xml')//exercise)"   # -> 22
```

## 3. Deploy the RESTXQ modules

BaseX's HTTP server auto-discovers RESTXQ modules placed in its `webapp/`
directory. Copy **all** of them (they import each other):

```bash
cp restxq/*.xqm /opt/basex/webapp/
```

**Set a real BaseX admin password** (the app's data is only as safe as this):

```bash
basex -c "ALTER PASSWORD admin YOUR-LONG-RANDOM-PASSWORD"
```

## 4. Start the BaseX HTTP server

```bash
basexhttp
# listens on http://localhost:8984 by default
```

For production, run it as a systemd service instead of a foreground process
— create `/etc/systemd/system/basexhttp.service`:

```ini
[Unit]
Description=BaseX HTTP / RESTXQ server
After=network.target

[Service]
ExecStart=/opt/basex/bin/basexhttp
Restart=on-failure
User=basex

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now basexhttp
```

Sanity check the API directly (before Apache is involved):

```bash
curl http://localhost:8984/raagas
curl http://localhost:8984/raagas/yaman
curl "http://localhost:8984/raagas?thaat=Kalyan"
curl http://localhost:8984/meta/filters
```

## 5. Deploy the frontend + configure Apache

```bash
sudo mkdir -p /var/www/swaradhyayan
sudo cp -r frontend /var/www/swaradhyayan/
sudo a2enmod proxy proxy_http
sudo cp apache/swaradhyayan.conf /etc/apache2/sites-available/
sudo a2ensite swaradhyayan
sudo systemctl reload apache2
```

Point `swaradhyayan.local` (or your real domain / server IP) at the Apache
host, then open it in a browser. `/api/*` requests are transparently proxied
to BaseX on port 8984, so the browser never talks to BaseX directly.

### Local development in VS Code

VS Code Live Server only serves static files; it cannot handle the app's
`/api/*` requests. After starting BaseX and deploying its RESTXQ modules, stop
Live Server and run this repository's proxying development server instead:

```bash
node scripts/dev-server.js
```

Open `http://127.0.0.1:5501`. If that port is in use, choose another one:

```powershell
$env:SWARADHYAYAN_PORT=5502
node scripts/dev-server.js
```

The development server serves `frontend/` and forwards `/api/*` to BaseX at
`127.0.0.1:8984`. If BaseX is stopped, API requests return a clear `502`
response rather than Live Server's `404`/`405` errors.

## 6. Expanding the dataset

`data/raagas.xml` currently has 9 illustrative raagas structured after
Bhatkhande's descriptive scheme (Thaat, Jati, Aroh/Avroh, Vadi/Samvadi,
Pakad, Chalan, compositions, etc.) — enough to exercise every feature of
the app. Add more `<raaga>` elements following the same shape, reload the
database (repeat step 2), and restart `basexhttp` (or use `basex -c "OPEN
swaradhyayan" -c "ADD ..."` for incremental updates) — no frontend changes
needed, since the UI is entirely data-driven from the API.

## Accounts & progress

- **Sign up / sign in** at `pages/auth.html`. Every "Begin Your Riyaz" button on the landing page opens it; all other pages redirect there when signed out and send you back afterwards.
- **Passwords** are never stored: each user has a random salt and a 30,000-round salted HMAC-SHA256 key-stretch (BaseX has no bcrypt/PBKDF2; the round count is stored per user so it can be raised later). 8 failed sign-ins lock an account for 15 minutes.
- **Sessions** are a random token in an `HttpOnly`, `SameSite=Lax` cookie (`sw_session`, 14 days). Only a SHA-256 of the token is stored. Use HTTPS in production (see the `X-Forwarded-Proto` note in `apache/swaradhyayan.conf`) so the cookie also gets the `Secure` flag.
- **Progress**: each lesson (an `<exercise>` in `data/sessions.xml`) has a **Mark as complete** button. Completed lessons, practice time and active days are stored on the user; every percentage in the app (session, course, dashboard, progress page) is computed from those records on the server. To add or change lessons, edit `data/sessions.xml` and reload it (`REPLACE sessions.xml data/sessions.xml` inside `OPEN swaradhyayan`); users' completed lessons are matched by exercise `id`, so keep ids stable.

## API reference

| Method | Path                        | Notes                                              |
|--------|-----------------------------|-----------------------------------------------------|
| GET    | `/api/raagas`                | list; optional `q`, `thaat`, `time`, `mood`, `difficulty` |
| GET    | `/api/raagas/{id}`           | full detail for one raaga                          |
| GET    | `/api/raagas/{id}/similar`   | resolved similar-raaga cards                        |
| GET    | `/api/meta/filters`          | distinct thaats / times / difficulties for dropdowns |
| POST   | `/api/auth/signup`           | `{name,email,password}` → 201 + cookie             |
| POST   | `/api/auth/signin`           | `{email,password}` → 200 + cookie (401 / 429)      |
| POST   | `/api/auth/signout`          | clears the session                                 |
| GET    | `/api/auth/me`               | current user, or 401                               |
| GET    | `/api/sessions`              | practice session catalog (public)                  |
| GET    | `/api/progress`              | signed-in user's progress (401 if signed out)      |
| POST   | `/api/progress/complete`     | `{sessionId,exerciseId,completed}`                 |
| POST   | `/api/progress/time`         | `{sessionId,seconds}`                              |
| GET    | `/api/dashboard`             | per-user dashboard                                 |

## Notes

- Tested against BaseX 10.5 (Jetty 9.4). Newer BaseX versions use the same RESTXQ annotations; re-run a sign-up / mark-complete / reload check after upgrading.
- Raaga demo audio and the practice room use real recordings — see "Real sounds" below.

## Real sounds (audio/samples)

Tabla, harmonium, sitar and the tanpura drone loop are real recordings played by
`frontend/js/real-sounds.js`. Licences and processing notes: `frontend/audio/samples/CREDITS.md`
(the harmonium is CC BY 3.0 — keep the credit). Every page that makes sound loads
`real-sounds.js` first; if a sample fails to load the old oscillator code is used as a fallback.
Serve `audio/samples/` as static files (Apache already does, being under the DocumentRoot).

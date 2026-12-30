# JCRGM clean-update upload set

Upload **every file in this folder to the ROOT of the GitHub branch that Pages serves**
(Settings → Pages → Branch + `/ (root)`). Keep `index.html` as the church portal and
`JCRGM_Church_Management_Prayer_Center.html` as the management app — do not swap them.

## Files

| File | Purpose |
|---|---|
| `index.html` | Your original portal + `<script src="./update-check.js" defer></script>` added |
| `JCRGM_Church_Management_Prayer_Center.html` | Your management app + the same one-line updater added |
| `service-worker.js` | New clean-update worker; wipes all old `jcrgm-v4.0.0` caches on first load; 404s are no longer hidden by cache |
| `update-check.js` | Registers the worker with `updateViaCache: 'none'`, checks `version.json`, shows "Update ready — Refresh now" |
| `version.json` | **The one file you edit on every deploy** |
| `reset-cache.html` | One-time emergency cache reset (keeps records) |
| `_headers` | `no-store` on HTML/SW/version so GitHub Pages (custom domain) and Cloudflare don't serve stale pages |
| `manifest.webmanifest`, `manifest.json` | Fixed start_url and icon paths (`assets/icons/*`), matching `index.html` |

## First-time rollout

1. Commit all files to the Pages branch and wait for the Actions deploy to go green.
2. If your custom domain is behind Cloudflare: Caching → **Purge Everything** once.
3. On affected phones, open `https://<your-site>/reset-cache.html` once, wait for "Old cache cleared",
   then force-close the installed PWA and reopen. This removes the old `jcrgm-v4.0.0` cache.
   Records in `localStorage` are untouched.

## Every future update (the clean part)

1. Replace the HTML file(s) you changed.
2. Edit **one line** in `version.json`, e.g. `"version": "2026-12-31.1"` → `"2026-12-31.2"`.
3. Commit both together. Wait for the green Pages deploy (and purge Cloudflare if you use it).

Open pages detect the new version, the service worker wipes old caches automatically,
and users see a small **"JCRGM update ready — Refresh now"** banner. No need to send out
`reset-cache.html` again.

## Deleting a page later

Because the navigation handler returns real 404/410 responses and deletes any cached copy,
deleting e.g. `JCRGM_Church_Management_Prayer_Center.html` from the branch will actually
make it disappear on devices (once online) instead of reopening from cache.

## Notes

- `_headers` is honoured by GitHub Pages **only on custom domains**, not `*.github.io`.
  The service worker + `version.json` still work on `*.github.io`.
- Supabase (`yisfzexlbjeoeujvmmno.supabase.co`) is cross-origin and never intercepted
  by the service worker; synced records are unaffected.
- If you do a full "Clear site data" in browser settings, export a backup first
  (Admin/Settings → Download Backup JSON), because that clears `localStorage`.

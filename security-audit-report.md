# bodYBhai security report

Updated 25 December 2026.

## Security controls in place

| Area | Control |
| --- | --- |
| Content Security Policy | `script-src 'self'`, `script-src-attr 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`, aligned across `index.html`, `main.html`, and `vercel.json` (plus `frame-ancestors 'none'` header in `vercel.json`). |
| Action dispatch (`actions.js`) | All inline handlers replaced by delegated JSON actions limited to `ALLOWED`. Verifies `Object.hasOwn(window, name)` and `typeof fn === 'function'`. Destructive actions (`executeDestructiveReset`, `executeBackupRestore`) are removed from `ALLOWED` and bound only to their confirmation modal buttons. |
| HTTP headers (`vercel.json`) | `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `X-Frame-Options: DENY`. |
| Service worker (`service-worker.js`) | Strictly same-origin only (`cdn.jsdelivr.net` removed). Caches only `ok`, `basic` (same-origin) responses. Duplicate shell entry removed; `CACHE_NAME` set to `bodybhai-shell-v60`. Includes `push`, `notificationclick`, and `pushsubscriptionchange` handlers. |
| Pre-profile restore (`index-restore.js`) | Enforces backup `format` and `version === 1`, rejects duplicate keys and unsafe keys (`__proto__`, `constructor`, `prototype`), validates `progressPhotos` metadata/count/size/MIME (`jpeg`, `png`, `webp` only), validates `weGogym_last_backup`, strips control characters in `confirm()`, and rolls back previous `localStorage` values on partial write failure. |
| Image uploads (`app.js`) | `compressImageFile()` enforces an explicit MIME allowlist (`image/jpeg`, `image/png`, `image/webp`), a 25 MB size cap, and a 64 MP pixel limit. `handleAvatarUpload()` resets the file input and catches errors safely. |
| YouTube URLs (`app.js`) | `videoWatchURL()` validates `videoId` against `/^[A-Za-z0-9_-]{11}$/` before constructing URLs. |
| Athlete IDs (`login.js`, `index-restore.js`) | Generated via `crypto.getRandomValues()` (no `Date.now()` fallback). |
| Local data & encryption | Progress photos are encrypted in IndexedDB (AES-GCM). Stored data is normalized on load with schema versioning, recovery snapshots, and allowlist validation for `planBuilder.split` and `plan.split`. |
| Workout Plan UI (`app.js`, `main.html`) | Drag-and-drop reordering updates DOM via `textContent` and Pointer Events (no inline handlers); exercise search and split cards escape all rendered text with `esc()` / `inlineJsArg()` and dispatch only via `actions.js` `ALLOWED`. |
| Notifications & Reminders (`notifications.js`, `actions.js`, `service-worker.js`) | All notification history, settings, and time inputs are sanitized and validated (`normalizeNotificationState`, `VALID_TIME_RE`, `VALID_INTERVALS`, `VALID_CATEGORIES`), rendered with `esc()` / `inlineJsArg()`, and dispatched via `ALLOWED`. Permission is requested only on explicit user click; no VAPID private keys or secrets exist in frontend code. |
| Validation consistency | `login.js`, `main.html`, `app.js`, and `nutrition.js` align on `age: 13–100`, `height: 100–250 cm`, `weight / target: 25–300 kg`. |
| Bundled dependencies | Chart.js and Lucide are bundled locally in `vendor/`. No third-party scripts or fonts load. |
| Deployment hygiene | Unused files and docs excluded via `.vercelignore`; unused `write-bodymap.js`, `three.min.js`, `login.html`, and `assets/` removed. |

## Remaining limits

- Because bodYBhai is local-only with no backend or login, workouts, measurements, profile details, and exported JSON backups are stored unencrypted (anyone with access to the browser profile can view them). Progress photos are encrypted in IndexedDB with AES-GCM.
- `style-src` still allows `'unsafe-inline'` because the UI uses inline `style` attributes.
- Text rendering relies on `innerHTML` with `esc()`. New UI code must keep using `esc()` / `inlineJsArg()` or DOM APIs (`textContent`).
- The gate (`gate.js`) is a UX convenience, not access control.
- Closed-app background Web Push delivery requires a backend push server with VAPID private keys and scheduled jobs; without a backend, reminders evaluate while the app is open/visible.
- Full browser-level verification (IndexedDB AES-GCM photo vault, live backup import/export, mobile viewport, PDF/video export) should be run in a real Chromium/Safari/Firefox browser before shipping.

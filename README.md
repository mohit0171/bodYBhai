# bodYBhai

A personal performance tracker for strength training. It tracks workouts, personal records, body measurements, and progress photos, and includes a nutrition calculator that sets daily calorie and macro targets. It runs as an installable, offline-capable Progressive Web App (PWA) with light and dark themes.

The interface branding is bodYBhai. Existing local storage keys and photo database names are intentionally unchanged so data saved by earlier weGogym versions remains available.

## Features

- **Dashboard**: greeting welcome banner with cinematic local athlete photograph, **Today's Workout** and **Tomorrow's Workout** preview cards with dynamic per-workout backgrounds, Weekly Training Volume chart, activity rings, and streak summary.
- **Workout Plans**: build a weekly plan by goal, experience level (Beginner, Intermediate, Advanced), compatible workout split (PPL, Arnold Split, Advanced PPL, Upper / Lower), training days, and equipment, with drag-and-drop exercise reordering, cross-muscle exercise search, and a highlighted **TODAY** card for easy visibility.
- **Workout History & Quick Session**: log sets quickly with rest timer, PR detection, and past session review.
- **Exercise Library**: searchable database with interactive muscle map, form cues, and custom exercise creation.
- **Training Calendar**: visual schedule of planned, completed, missed, and recovery days.
- **Body Progress**: record measurements and view changes since the first entry (delta and percentage), charted over time alongside private progress photos.
- **Monthly Reports**: redesigned Liquid Glass performance report (light, dark, and print/PDF) with a lime-to-sky top accent stripe, glossy 3D badges, 5 color-coded KPI cards, dashed empty states, PR cards, and photos (without emojis in the exported PDF).
- **Achievements**: XP, levels, streaks, and milestone badges in a clean, compact card layout.
- **Notifications & Reminders**: Notification Center panel with glossy 3D circular category icons (workout, hydration, nutrition, goals, and system) plus compact, responsive 12-hour AM/PM reminder settings (`[08] : [00] [AM ▼]`) under Athlete → Settings.
- **Athlete & Settings**: profile details and goals alongside a dedicated **Settings** panel (right below **Overall Progress Summary**) grouped into Appearance & Theme, Workout Preferences, App Preferences, Notifications & Reminders, Privacy & Security, Data & Storage Management, Backup & Restore, and Reset Zone.
- **What's New & Release Notifications**: quick-access **What's New** button in the desktop header (right of `Quick Session`) and a compact circular sparkle button at the bottom of the mobile/tablet navigation drawer. Tracks `CURRENT_WHATS_NEW_VERSION` in `localStorage` (`bodybhai_last_seen_whats_new`) with synced unread dots and a one-time bottom toast (`View` / dismiss `×`).
- **Device Storage Manager**: IndexedDB-backed local storage monitor (`navigator.storage.estimate()` / `persist()`), 70% / 85% / 95% warning notifications, 7-day backup reminders, encrypted photo thumbnails (AES-GCM via `PhotoVault` with zero duplicate plaintext blobs), and local snapshot management.
- **Local Vault Encryption (AES-256-GCM)**: optional passphrase lock (`PBKDF2-SHA256`, 310,000 iterations, non-extractable in-memory key) protecting profile, workouts, plans, nutrition, and measurements, plus optional encrypted JSON backup export/import.
- **Data Backup & Restore**: download all local storage and progress photos to a versioned JSON backup (or encrypted backup), then validate, preview, and confirm a restore with automatic rollback protection.
- **Daily Check-In, Recovery & Weekly Comparison**: Dashboard cards for hydration (`±0.25L` toward `3.00L`), sleep (`±0.5h`), 72-hour muscle recovery status (**Ready** / **Recovering** / **Fatigued**), and `+X% vs last week` KPI badges.
- **Overload Hints, Set Tags & Undo Delete**: automatic progressive overload suggestions and `W` / `D` / `F` set type tags inside Workout Log, plus a 5-second **Undo** toast when deleting a workout.
- **Shareable PR Milestone Card**: one-tap downloadable Liquid Glass PNG card for any Personal Record inside Achievements.
- **Offline support & Liquid Glass 3D UI**: multi-color Liquid Glass cards with specular highlights and glossy circular 3D icon badges across desktop, tablet, and mobile in both light and dark modes, 5 lightweight local WebP hero banners (`~105 KB` total) cached by the service worker (`bodybhai-shell-v117`), and zero horizontal bottom bar clutter.
- **Installable**: `manifest.webmanifest` linked on both `index.html` and `main.html` lets you install bodYBhai as a PWA.

## Project structure

| File | Purpose |
| --- | --- |
| `main.html` | Main page and layout. Loads the stylesheets and scripts. |
| `app.js` | Application logic: tabs, dashboard, workouts, PRs, measurements, photos, reports, theme, and charts (Chart.js). |
| `index.html`, `login.js`, `login.css` | Entry page: onboarding and Athlete Card (`index.html?card`). |
| `gate.js` | Sends visitors without a profile from `main.html` to `index.html`. |
| `actions.js` | Handles clicks and form events declared in the markup, limited to an approved list of functions. |
| `notifications.js` | Notification Center UI, 12-hour reminder settings, smart schedule evaluation, and Web Notifications / Push helpers. |
| `storage-manager.js` | Device-based IndexedDB storage manager (`bodybhai-device-db`), safe migration from `localStorage`, `navigator.storage.estimate()` / `persist()` monitor, 70%/85%/95% warning notifications, 7-day backup reminders, and photo/backup management. |
| `vault-crypto.js` | Optional passphrase-derived `AES-256-GCM` local vault (`bodybhai-vault-db`, `PBKDF2-SHA256`, 310,000 iterations), in-memory non-extractable key management, unlock overlay, and encrypted JSON backup export/import. |
| `vercel.json` | Security headers, including the Content Security Policy. Keep it in step with the policy in `main.html`. |
| `.vercelignore` | Files that are not published. |
| `refine.css`, `refine.js` | Screen-only refinement layer (semantic tokens, toasts, small-screen and large-text fixes) and keyboard-aware fields. |
| `redesign.css` | Final Liquid Glass layer: multi-color corner washes, glossy 3D icon badges (including notification category icons), mobile/tablet styling, structural tokens (`20px`/`14px`, `tabular-nums`, transitions), and Daily Check-In styles. |
| `enhancements.js` | Additive, CSP-safe module for Daily Check-In, Weekly Comparison, Muscle Recovery, Overload Hints, Set Tags (`W`/`D`/`F`), Undo Delete toast, and Shareable PR Milestone PNG cards. |
| `print.css` | Layout of the exported recap PDF. |
| `nutrition.js` | Nutrition calculation engine. Exports `calculateNutrition` and related helpers, or sets `window.wegogymNutrition` in the browser. |
| `styles.css` | Custom styles, including theme overrides and toast notifications. |
| `theme-lime.css` | BodyBhai light/dark theme tokens, component styling, mobile navigation drawer, and bottom toast positioning. |
| `styles.tailwind.css` | Compiled Tailwind CSS, generated from the Tailwind config. |
| `tailwind-config.js` | Tailwind configuration: fonts, the static color palette, and theme-aware colors driven by CSS variables. |
| `service-worker.js` | Offline caching. The cache name (`CACHE_NAME`) must be bumped whenever shell files change. |
| `manifest.webmanifest` | PWA manifest: name, icons, theme, and display mode. |
| `package.json` | Dev dependency on `tailwindcss` 3.4.17 and the `build:css` script. |

## Getting started

### Run locally

The service worker only works over `https://` or `localhost`, so serve the folder with a static server instead of opening `main.html` directly:

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

### Build the Tailwind CSS

```bash
npm install
npm run build:css
```

The build script reads `tailwind.input.css` (theme tokens and Tailwind directives) and writes the generated utility stylesheet to `styles.tailwind.css`.

### Deploy

Serve all files from the same folder over HTTPS. The service worker and the install prompt both require HTTPS in production.

## Updating the app

1. Make your changes.
2. Bump `CACHE_NAME` in `service-worker.js` (for example, `bodybhai-shell-v30` to `bodybhai-shell-v31`). This makes browsers fetch the updated files instead of serving the cached copies.
3. Upload the changed files and do a hard reload.

If a shell file is added or renamed, update the `SHELL` list in `service-worker.js` as well.

## Nutrition calculation

`nutrition.js` works in this order:

1. **BMR** with the Mifflin-St Jeor equation (+5 for male, -161 for female).
2. **TDEE** = BMR × an activity multiplier (sedentary 1.2 up to extremely active 1.9).
3. **Calorie target** = TDEE adjusted by the goal: muscle building +7%, strength +3%, maintenance and endurance 0%, fat loss -15%.
4. **Protein** = body weight × a goal-based factor (g/kg). The custom factor is used only if it falls inside the goal's range.
5. **Fat** = body weight × a factor clamped to 0.6 to 1.0 g/kg.
6. **Carbs** fill the remaining calories (4 kcal/g). If carbs drop below 50 g, the calculator lowers fat first, then protein toward its goal minimum. If it still can't fit, it keeps the calorie target, enforces the 50 g carb floor, and returns a warning.

Warnings are returned for macros that don't match the target, carb floors that exceed the target, and calorie targets below safe floors (1200 kcal for female, 1500 kcal for male). Profile values outside plausible ranges return an error instead of a target.

The output is for general guidance and is not medical advice.

## Browser support

Modern Chrome, Edge, Firefox, Safari, and their mobile versions. Direct install from the page is available only in browsers that support the `beforeinstallprompt` event, such as Chromium-based browsers on Android and desktop. On iOS, use "Add to Home Screen" from the Share menu.

## Known issues

- The service worker caches the shell files with a stale-while-revalidate strategy, so users may see the previous version on their first reload after an update.

## Security

bodYBhai has no backend and no cloud database. All user data stays strictly on the user's device:

- **IndexedDB (`bodybhai-device-db`):** Stores `userProfile`, `workoutHistory`, `workoutPlans`, `nutritionRecords`, `bodyProgress`, `progressPhotos` (metadata only—no unencrypted photo copies), `exerciseData`, and `appBackups`. Legacy `localStorage` keys remain intact for backward compatibility.
- **Progress Photos (`wegogym-photos` / `PhotoVault`):** Encrypted in IndexedDB with **AES-GCM**. The Storage Manager decrypts thumbnails in memory only and revokes temporary object URLs.
- **Optional Local Vault Encryption (`bodybhai-vault-db` / `vault-crypto.js`):** Users can enable a passphrase lock under **Athlete → Local Vault Encryption**. Keys are derived with **PBKDF2-SHA256 (310,000 iterations, random 16-byte salt)** into a **non-extractable AES-256-GCM `CryptoKey`** held in memory only—no plaintext key is stored. Supports locking, passphrase changes, and optional **encrypted JSON backups** (`bodybhai-encrypted-backup`).
- **Standard mode caveat:** Before enabling Vault Encryption (or on unencrypted JSON exports), workouts, measurements, and profile details remain readable by anyone with access to the browser profile. Because there is no backend, forgetting a vault/backup passphrase with no backup means encrypted data cannot be recovered.
- **Scripts & CSP:** Scripts load only from the app itself (Chart.js 4.4.1 and Lucide 1.66.0 are bundled in `vendor/`). Inline scripts and inline event handlers are blocked. `index.html` enforces `style-src 'self'` (no `'unsafe-inline'`).
- Stored data and imported backups are validated, and text is escaped before it is rendered.

**When adding UI:** do not write `onclick="..."`; the browser will block it. Use `data-click='[["functionName","arg"]]'` (also `data-change`, `data-input`, `data-submit`), add the name to the list in `actions.js`, and wrap dynamic arguments in `inlineJsArg()`. Wrap any other user text in `esc()`.

Details and remaining limits: `security-audit-report.md`.

**Backup restoration fix**: Backup files generated by the app can now be restored without the "This is not a supported bodYBhai backup" error. The validation in `index-restore.js` was updated to properly check the format, version, and data structure, matching the backup creation logic in `app.js`.

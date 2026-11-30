# JCRGM install-on-open update

This update turns the GitHub Pages site into a more visible, cross-device Progressive Web App (PWA) installation flow.

## What visitors will see

- When the main link opens and JCRGM is not known to be installed, a branded installation sheet opens automatically after about one second.
- Android and supported Chrome/Edge desktop browsers get an **Install JCRGM now** button. Pressing it opens the browser's required confirmation dialog.
- iPhone and iPad visitors get the correct **Share → Add to Home Screen → Add** instructions. Apple does not expose a programmatic install button.
- Unsupported and in-app browsers get device-specific guidance.
- Choosing **Not now** waits one day before showing the sheet again. **Don't show this again** remains available.
- Installed/standalone launches do not show the offer. Where supported, the app also asks the OS whether JCRGM is already installed.
- Supported browsers are asked to open JCRGM links in the existing installed app window.

## Important browser rule

No normal website can silently install itself or force an icon onto a phone, tablet, or computer. The browser or operating system always requires the visitor to confirm. This update gets as close as the platforms permit: it opens the install assistant automatically, then the visitor confirms the browser/Apple steps.

On phones, the installed app appears in the app list and is commonly added to the Home Screen. On computers, it appears in the OS app list; desktop/taskbar/Dock placement depends on the browser and operating system and may require a final **Pin** or **Create shortcut** action.

## Files to deploy

Replace these files at the root of the `jcrgm-app` GitHub repository:

1. `index.html`
2. `install.js`
3. `install.html`
4. `manifest.webmanifest`
5. `service-worker.js`

Keep the existing `assets/icons/` folder. Its required 32, 180, 192, and 512 pixel icons are already valid.

## Deployment

Upload/commit the five files above to the repository's `main` branch. GitHub Pages normally updates within a few minutes. Then open:

<https://prophetemmanuels.github.io/jcrgm-app/>

To test as a new visitor, use a private/incognito window or clear the site's storage and service worker first. Browser install prompts are intentionally not repeated for an app that is already installed or after a visitor chooses **Not now**.

## Verification completed

- JavaScript syntax checked for `install.js` and `service-worker.js`.
- `manifest.webmanifest` parsed as valid JSON.
- Desktop, iPhone, and already-installed/standalone flows passed browser-like smoke tests.
- Icon dimensions and file references were checked.
- The service worker cache version was raised to `jcrgm-v2.0.2`, and navigation caching now preserves each page under its own URL.
- The **A new version of JCRGM is ready → Update** bar now captures taps correctly instead of passing them through to controls behind it. A compatibility patch in `index.html` also repairs this for visitors still running the older cached installer.
- Phone and tablet scrolling now uses a compositor-safe visual mode: fixed blurred layers and the gold-dust canvas are disabled, translucent navigation groups use stable royal-blue surfaces, tap flashes are removed, and only a small targeted set of animations is paused during movement.
- The one-second service timer stops changing the page while the visitor is scrolling or while the timer is far off-screen, then refreshes as soon as scrolling stops or the timer approaches the viewport.
- Add `?fx=full` to the URL to retain every decorative effect on a powerful touch device; add `?fx=lite` for the lightest mode.

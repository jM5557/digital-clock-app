# Watchface

Full-screen digital clocks you can customize and collect. Live at https://jm5557.github.io/digital-clock-app/

## Features

- **Watchfaces collection**: keep as many clocks as you like, each with its own time zone and style. Swipe, use ← / →, or tap the pager dots to switch.
- **Time zones**: searchable picker with every IANA zone (search by city or GMT offset), plus "Local time".
- **Free sizing**: time and date sizes are set as % of screen width, using a slider or any typed value, so thumbnails and every screen size keep the same proportions.
- **Styles**: 11 bundled typefaces, color presets and a custom color picker, glow, 9 preset backgrounds, and background dimming.
- **Display**: auto-hiding controls and cursor, full screen (F), keep-screen-awake, and installable as a home-screen app.
- Settings from the original app are migrated automatically. Uploaded images are no longer supported, so they're dropped.

Keyboard: `←/→` switch · `C` customize · `G` watchfaces · `F` full screen

## Develop

```bash
npm install
npm run dev       # local dev server
npm run build     # production build in dist/ (served under /digital-clock-app/)
npx vite build --mode single   # single self-contained HTML in dist-single/
```

Stack: React 18, MUI, date-fns + @date-fns/tz, Vite.

## Deploy

Source lives on `master`. The site is served by GitHub Pages from the `gh-pages` branch.

```bash
npm run deploy   # builds, then publishes dist/ to the gh-pages branch
```

Pages setting: **Settings > Pages > Source: Deploy from a branch > gh-pages / (root)**.

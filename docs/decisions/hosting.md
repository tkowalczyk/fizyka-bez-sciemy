Decided 2026-12-10. Moved here on 2026-12-14 from the shared decision log, where it was `2026-12-10-fizyka-hosting.md`.

## Decision: Host "Fizyka bez ściemy" as a plain static site on GitHub Pages (public repo tkowalczyk/fizyka-bez-sciemy, deploy from main root, .nojekyll), no build step, no service worker.
## Context: User asked for a public GitHub repo with the app hosted there and usable on phones by 13–14-year-olds.
## Alternatives considered: Cloudflare Pages/Workers (user's usual stack); keeping only the claude.ai artifact; adding a build step (bundler) or a service worker for offline/PWA.
## Reasoning: The app is vanilla HTML/CSS/JS with hash routing, so branch-root Pages needs zero config and the repo URL is the share URL. Artifact needs a claude.ai login, so it can't be the public link. A service worker would make updates sticky on kids' phones; the manifest alone gives "Add to Home Screen". Upstream content (pmaciolek/pmaciolek.github.io) is Unlicense, so a public derivative is allowed; README credits it and says which parts came from there.
## Trade-offs accepted: No offline mode. No custom domain. Share card (assets/og.png) and icons are rendered by tools/build-images.sh (local server + headless Chrome) and must be re-run by hand after design changes. No LICENSE file chosen yet (user's call).

## Update 2026-12-11: custom domain umiemsam.fun
- Decision: serve the app at https://umiemsam.fun/ (GitHub Pages custom domain, `CNAME` file in repo, HTTPS enforced). App renamed to "Fizyka? Umiem sam."; repo name and localStorage key `fizyka-bez-sciemy-v1` kept.
- DNS: Cloudflare (registrar + DNS), DNS-only records (no proxy) so GitHub issues the certificate: 4 A + 4 AAAA to GitHub Pages, `www` CNAME to tkowalczyk.github.io.
- Trade-off accepted: progress saved on tkowalczyk.github.io does not move to the new origin (localStorage is per origin); old links redirect, saves don't.

## Update 2026-12-11: umiemsam.fun becomes a multi-subject hub
- Decision: `/` is a hub page with subject tiles (Fizyka live, Matematyka/Chemia/Biologia/Geografia marked "Wkrótce"); each subject lives in its own folder (`/fizyka/`), sharing `assets/` (app.css, fonts, icons) and one manifest ("Umiem sam.", start_url = hub). The hub forwards any `/#hash` to `/fizyka/#hash`, so old shared card links keep working.
- Alternatives: keep physics at `/` and add a subject switcher inside it; one SPA for all subjects; a separate repo per subject.
- Reasoning: folder per subject keeps the static, no-build setup and lets a new subject ship as `/<subject>/index.html` + its units. localStorage is per origin, so progress is shared across paths and the hub can show physics progress without a backend.
- Trade-offs: the claude.ai artifact stays a physics-only preview (its hub link "../" goes nowhere there). Hub uses the physics share image until a hub-specific one is made. Subject list on the hub is hand-written.

# Emmanuel Ikwuje | Engineering Portfolio

A fast, accessible, responsive portfolio for a software engineer and aspiring AI engineer. It lists real projects with their true status (deployed prototype, in development, planned).

## Technologies
HTML, CSS and vanilla JavaScript in a single file (`site/index.html`). No framework, no build step, no dependencies, no backend and no database.

## Architecture
- **Why static, zero-build:** the site has no server-side needs, so a static file loads fastest, has nothing to break at build time and deploys anywhere. A framework would add dependencies without adding value at this size.
- **Single source of truth:** personal details live in the `SITE` object at the bottom of `site/index.html`. The script wires up the WhatsApp (`wa.me` with a prefilled message), email, GitHub, LinkedIn and CV links from it. Links set to `null` are removed from the page.
- **Theme and accessibility:** light and dark themes follow the system setting. The page has a skip link, semantic landmarks, visible focus, reduced-motion support and a keyboard-operable mobile menu.
- **Security:** no secrets or API keys; external links use `rel="noopener noreferrer"`.

## Configure
Edit the `SITE` block: set `linkedin` and `cv` to real URLs when they exist. `wa.number` is digits only in international format (no `+`).

## Run locally
```bash
cd site
python3 -m http.server 8080   # then open http://localhost:8080
```

## Deploy on Render (Static Site)
- Repository: this repo, branch `main`
- Build command: `echo "no build step"`
- Publish directory: `site`

## Structure
```
site/index.html   page, styles and script
site/robots.txt
```

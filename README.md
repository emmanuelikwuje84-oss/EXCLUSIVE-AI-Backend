# Emmanuel Ikwuje | Engineering Portfolio

A fast, accessible, responsive portfolio for an AI engineer and Python developer. It lists real projects with their true status: live prototype, in development, engineering workspace, planned.

## Technologies

HTML, CSS and vanilla JavaScript served as static files. No framework, no build step, no dependencies, no backend and no database.

## Architecture

- **Why static, zero-build:** the site has no server-side needs, so static files load fastest, have nothing to break at build time and deploy anywhere. A framework would add dependencies without adding value at this size.
- **Three files, one job each:** `index.html` holds the markup, `css/site.css` holds the design tokens and layout, `js/site.js` holds behaviour. Tokens at the top of the stylesheet control the palette, type scale and spacing.
- **Progressive enhancement:** content is visible without JavaScript. The `js` class on `<html>` is what enables the scroll-reveal transitions, so a failed script can never leave the page blank.
- **Accessibility:** skip link, semantic landmarks, one `h1`, labelled controls, visible focus, `aria-expanded` on the mobile menu, reduced-motion support, and a decorative layer marked `aria-hidden`.
- **Performance:** no framework payload, one stylesheet, one deferred script, fonts preconnected, and a single 150 KB social image used only by link previews.
- **Security:** no secrets or API keys; every external link uses `rel="noopener noreferrer"`.

## Structure

```
static/index.html    page markup
static/css/site.css  design tokens, layout, components, responsive rules
static/js/site.js    header state, mobile menu, scroll reveal, nav spy, copy buttons
static/favicon.svg   monogram
static/og.png        social preview image (source: og.svg)
static/robots.txt
```

## Run locally

```bash
cd static
python3 -m http.server 8080   # then open http://localhost:8080
```

## Deploy on Render (Static Site)

- Repository: this repo, branch `main`
- Build command: `echo "no build step"`
- Publish directory: `static`

Any push to `main` redeploys the site.

## Updating content

- Projects, skills and copy live directly in `static/index.html`.
- Contact details appear in the header CTA, the contact section and the footer, plus the `data-copy` attributes on the copy buttons.
- The palette and type scale are CSS custom properties in the `:root` block of `static/css/site.css`.

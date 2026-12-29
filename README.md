# canigolive.com

Static site: plain HTML, CSS and JavaScript. No build step.

## Preview

    python3 -m http.server 8000

Open http://localhost:8000.

## Edit

- Text: `index.html`
- Colours and layout: `css/style.css`
- Self-check questions and scoring: `js/main.js`
- Social preview image: `assets/og.png` (1200 x 630)

## Publish on GitHub Pages

1. Make the repository public (GitHub Pages on a free plan needs this).
2. Settings > Pages > Deploy from a branch > `main`, folder `/ (root)`.
3. Verify your domain under your account's Settings > Pages.
4. In the repository's Pages settings, set the custom domain to `canigolive.com`.
5. At your DNS provider, change only the web records:
   - `A` for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - `CNAME` for `www`: `<your-github-username>.github.io`
   - Remove any old `A` or `AAAA` records for `@` that point to the previous host.
6. When the certificate is ready, tick **Enforce HTTPS**.

**Email:** do not change the `MX` records. If an `MX` record points to `canigolive.com`
itself, or mail runs on the old web host, move or repoint mail first. Otherwise
email to info@canigolive.com stops arriving.

On a `username.github.io/repo/` address, the homepage works, but the 404 page is
unstyled until the custom domain is set.

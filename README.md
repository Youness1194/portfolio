# Youness Hattabi — Portfolio

A zero-build personal portfolio for **Youness Hattabi**, a computer engineering student
at ENSET Mohammedia building full-stack and mobile applications. It presents selected
projects, technical skills, experience, education and contact details.

## Stack

- HTML5, CSS3, vanilla JavaScript
- No frameworks, no package manager, no build step
- GitHub Pages ready (`.nojekyll` included)

## Structure

```text
.
├── index.html                  # single-page portfolio
├── 404.html                    # self-contained fallback page
├── .nojekyll                   # disable Jekyll processing
├── robots.txt
├── sitemap.xml
├── css/
│   └── styles.css
├── js/
│   └── main.js
└── assets/
    ├── Youness_HATTABI_Resume.pdf
    ├── favicon.svg
    ├── apple-touch-icon.png
    ├── og-cover.png
    └── projects/
        ├── dbwaggle.svg
        ├── cis-audit.svg
        ├── ebank.svg
        ├── pricing.svg
        ├── llm-cli.svg
        └── chatbot.svg
```

All page assets use relative paths (`./assets/...`, `./css/...`, `./js/...`), so the site
works from any GitHub Pages project path.

## Preview locally

From this folder:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000/>.

## Smoke-test checklist

- Load `/` and confirm all six project illustrations render.
- Toggle the theme, reload, and confirm the choice persists.
- Filter projects by each category.
- Open a **Project details** dialog, then close it with `Escape`.
- At a narrow width, open and close the mobile menu.
- Click **Copy email** and confirm the toast.
- Open `404.html` directly and check both buttons.

If Node.js is available:

```bash
node --check js/main.js
npx html-validate index.html 404.html
```

## Publish to GitHub Pages

The metadata, `robots.txt`, `sitemap.xml` and `404.html` are configured for a repository
named `portfolio` at <https://youness1194.github.io/portfolio/>.

1. Push the standalone repository to GitHub.
2. In GitHub: **Settings → Pages**, set **Source** to **Deploy from a branch**,
   branch `main`, folder `/ (root)`.
3. Wait for the Pages deployment, then visit <https://youness1194.github.io/portfolio/>.

No GitHub Actions workflow is required because the site is fully static and has no
build step.

## Editing notes

- If the repository or account name changes, update the canonical, Open Graph, Twitter
  and JSON-LD URLs in `index.html`, the canonical URL in `404.html`, `robots.txt` and
  `sitemap.xml`.
- The 404 page derives its home link from its canonical URL, so it follows project-path
  deployments automatically once that URL is correct.
- `assets/og-cover.png` is a 1200×630 social preview image.
- Project thumbnails are original SVG illustrations, not screenshots or invented
  product metrics.

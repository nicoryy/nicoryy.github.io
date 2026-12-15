# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start Vite dev server with HMR
npm run build     # Build for production
npm run lint      # ESLint (zero-warnings policy — lint errors block CI)
npm run preview   # Preview production build locally
```

No test framework is configured.

## Environment Variables

None. **Never** put secrets in `VITE_*` variables: Vite inlines them into the public JS bundle (this is how a GitHub token leaked before).

Projects are generated at build time by `scripts/fetch-projects.mjs` into `public/projects.json` (run by the `predev`/`prebuild` hooks; gitignored). In CI it uses the job's automatic, read-only `GITHUB_TOKEN`; locally and on the server it runs unauthenticated (a single API request).

## Architecture

Single-page React 19 portfolio site built with Vite, styled with Tailwind CSS, served from the VPS at `/var/www/nicoryy.com` (behind Cloudflare).

**Sections** (`src/sections/`) are full-page scroll targets assembled in `App.jsx`. Each section corresponds to a nav anchor (`#Welcome`, `#About`, `#Portfolio`, etc.).

**Components** (`src/components/`) are reusable pieces consumed by sections.

**Dynamic data** flows only through the Portfolio section:
1. `Portfolio.jsx` calls `fetchGitHubData("nicoryy")` on mount
2. `src/api/github.js` loads `/projects.json` (generated at build time; the browser never calls the GitHub API)
3. Repos are filtered by topic tags: `"web"`, `"mobile"`, `"desktop"`
4. Profile images are fetched from each repo's `/public/profile.png` on `master` or `main` branch
5. Filtered projects are passed as props to `TabPortfolio.jsx`

All other sections (Home, About, Services, Experience) use static content and local assets.

## Styling Conventions

- **Color palette**: defined in `tailwind.config.js` — `bgpurple` (#5426B7), `purple` (#9f00c4), `subpurple` (#946fe1)
- **Font**: JetBrains Mono, self-hosted in `public/fonts/`, registered in `src/index.css`
- **Custom screens**: `2xs: 320px`, `xs: 426px` in addition to standard Tailwind breakpoints
- **Custom shadows**: `drop-shadow-purple` and `drop-shadow-subpurple` defined in Tailwind config

## Deployment

Not on GitHub Pages. `.github/workflows/ci.yml` only runs lint + build + a check that no GitHub token ended up in `dist/`. The site is deployed to the VPS at `/var/www/nicoryy.com`. GitHub Pages cannot be disabled for a `<user>.github.io` repo, so `.github/workflows/pages-redirect.yml` (manual) publishes only a redirect to nicoryy.com there.

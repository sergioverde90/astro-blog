# AGENTS.md

Personal blog (Astro 7 static site, deployed on Vercel at blog.ssvv.dev). Site content and `lang="es"` — new posts are written in Spanish.

## Commands

- `pnpm install` / `pnpm add` / `pnpm remove` — **pnpm only**, never npm (npm would clobber `pnpm-lock.yaml`).
- `pnpm build` — the main verification step. There are **no tests, linters, or typecheck scripts**; the build (with Astro 7's strict Rust compiler) is what catches mistakes like unclosed tags.
- `pnpm preview` — serves `dist/`; may silently pick another port (e.g. 4322) if one is busy. Stop stray servers with `npx astro preview stop`.
- `pnpm-workspace.yaml` has `minimumReleaseAge: 360` — freshly published package versions are blocked for 6 hours; `pnpm add` on a brand-new release will fail.

## Conventions

- `astro` is pinned to an **exact version** (no caret); other deps use `^`. Keep it that way.
- Default branch is `master` (not `main`). No CI.
- **Pushing to `master` triggers an automatic production deploy — never `git push` without asking the user for explicit approval first.**
- `tsconfig.json` extends `astro/tsconfigs/strict` but disables `strictNullChecks`.

## Markdown pipeline (Astro 7 + Sätteri)

The site uses Sätteri (Rust), **not** remark/rehype — do not reintroduce `@astrojs/markdown-remark` or unified plugins:

- Math: built-in `features.math` with `singleDollarTextMath: true`, rendered by `satteri-katex` — must stay in `mdastPlugins` (HAST breaks display math).
- Heading anchors: `satteriSlug()` must run **before** `satteriAutolinkHeadings()` in `hastPlugins`, or anchors silently disappear.
- `compressHTML: true` is set deliberately to keep Astro 5 whitespace behavior.
- KaTeX CSS is imported locally in `src/components/BaseHead.astro` from the `katex` package. Never point it at a versioned CDN URL (a 0.15.2 CDN link drifting from the package caused broken math rendering before).

## Content

- Posts live in `src/content/blog/` (`{md,mdx}` via glob loader); schema in `src/content.config.ts`: `title`, `description`, `pubDate` required; `heroImage`, `updatedDate`, `draft` optional. `draft: true` posts are built but excluded from listings/RSS.
- No index page exists: `/` 404s locally — Vercel redirects `/` → `/blog/1` (see `vercel.json`). This is expected, not a bug.
- Embedded interactive examples: self-contained HTML files in `public/examples/`, embedded in MDX posts via `src/components/HtmlExample.astro` (same-origin iframe with auto height sync — no scrollbars by design). When adding a new example file, restyle it to the blog theme first (white bg, Raleway, ink `#282728`, gray `#686868`, hairline `#e5e7eb`) — in **both** CSS variables and canvas/JS color constants — or it won't blend into the post.
- The `Dockerfile` (httpd serving `dist/`) is legacy; deployment is Vercel.
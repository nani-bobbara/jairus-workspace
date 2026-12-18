# site: the jairus landing page

The front door to jairus: one hand-written page that says what jairus is, carries the brand, and
points to the public repositories. It installs `@hey-jairus/ui` from the core's registry exactly as a
product does, and GitHub Actions builds and publishes it.

> **Layer:** documentation (development only) · **Imports:** `@hey-jairus/ui` from the registry (GitHub Packages) · **Imported by:** nothing; deployed as `dist/`

It is deliberately small and low upkeep: it reads nothing from the other repositories, so it never
goes stale between deploys. The repositories' READMEs are the reference; the page links to them
rather than copying them.

## Change the page

`@hey-jairus/ui` comes from GitHub Packages (`.npmrc`), which needs a GitHub token with `read:packages`
in your own user config, set once (never in a tracked file):

```bash
gh auth refresh -s read:packages
npm config set //npm.pkg.github.com/:_authToken "$(gh auth token)"
```

Then:

```bash
pnpm --dir site install      # first time, and after a version change
# edit src/pages/Landing.tsx (the words), src/brand.ts (brand, links) or src/site.css (layout)
pnpm --dir site check        # type-check and build → site/dist/ (not committed)
pnpm --dir site preview      # http://localhost:4321/
```

Offline, install from the workspace's local Verdaccio instead (`scripts/registry.sh`, with the core
published to it): `JAIRUS_REGISTRY_URL=http://127.0.0.1:4873/ pnpm --dir site install`.

**The core version.** `@hey-jairus/ui` and `@hey-jairus/tooling` are pinned to one exact core version in
`package.json`, the same way a product pins it. Move both together to a newer snapshot or release,
then `pnpm --dir site install` and `pnpm --dir site check`.

## Publish

`.github/workflows/site.yml` builds the page on every pull request that touches `site/`, and on a
push to `main` builds it again and publishes `dist/` to GitHub Pages (also by hand from the Actions
tab). It installs `@hey-jairus/ui` with the run's own token (`packages: read`): no secret to create or
renew. Once each:

- in the core's `@hey-jairus/ui` and `@hey-jairus/tooling` package settings, *Manage Actions access*: give
  this repository read access;
- in this repository's settings, *Pages → Source*: "GitHub Actions".

`dist/` is plain static files with relative links, so any static host works too.

## Where things go

```
site/
├── .npmrc              the @hey-jairus registry: GitHub Packages (JAIRUS_REGISTRY_URL overrides it)
├── .nvmrc              the Node version (CI reads it)
├── build.ts            brand palette → CSS (Tailwind CLI) → HTML (render.tsx, run in Node) → JS (client.tsx)
├── serve.ts            the local preview
└── src/
    ├── brand.ts        the brand seed (colours, typefaces, radius), the public repository links, fonts
    ├── site.css        @hey-jairus/ui's stylesheet + the brand palette + the page's layout (tokens only)
    ├── render.tsx      server entry: the page as finished HTML
    ├── client.tsx      browser entry (ES module): theme switch, copy buttons; the phone menu by import()
    ├── components/     Chrome (header, footer, CopyCommand, Section), ThemeIsland, SiteMenu, HexIcon, Logo, Inline
    ├── pages/          Document (the HTML shell), Landing (every word on the page)
    └── generated/      brand.css, written by build.ts (gitignored)
```

`dist/` (the built page) and `node_modules/` are gitignored.

## Rules

- **Tokens, never colours.** The CSS reads `@hey-jairus/ui`'s tokens (`var(--primary)`, `var(--ring)`, …).
  The brand is a seed in `src/brand.ts`, expanded by `brandPaletteCss` with the same contrast rules
  as every product; a seed that fails contrast is refused at build time (the build then falls back to
  `midnight-indigo` and says so).
- **Public surface only.** Components come from `@hey-jairus/ui`'s entry points; nothing reaches into
  `data-slot` markup or internal class names except to size a component's outer box.
- **Public links only.** The page links the open repositories (workspace, starter, plugin). The core
  and the sandbox are private: the page describes the core but never links or details it.
- **The hero and footer use the dark tokens** (`class="dark" data-palette=…`) on the light theme's
  primary (`--hero-bg`): one brand in both themes.
- **Pre-rendered, little script.** The page is finished HTML; `assets/site.js` adds the theme switch
  and copy buttons, and loads the phone menu only on narrow screens.

## Placeholders

The page's repository links use `GITHUB_OWNER` in `src/brand.ts`: the `hey-jairus` organisation, the
repositories' public owner (GitHub Packages takes `@hey-jairus/*` only from it). They resolve once the
repositories live there. `npx jairus@latest …` on the page works once the plugin is published to npm.

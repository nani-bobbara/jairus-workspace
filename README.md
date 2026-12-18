# Jairus workspace

**Start here.** Jairus is a platform for building multi-tenant micro-SaaS products: a closed,
versioned core (`@hey-jairus/*`), a template that products are created from, a plugin for any AI coding
tool that drives the work, and a sandbox to see and try it. Each part is its own git repository; this
workspace checks them out side by side and holds what connects them.

**Two ways in:**
- **Building a product with jairus?** You need none of this: install the plugin in your AI coding
  tool (`npx jairus@latest init`, see jairus-plugin's README). The landing page in `site/` says
  what jairus is.
- **Working on jairus itself?** Read on: this README tells you what each repository is, how to set
  them up side by side and where to start. It is also the platform roadmap: the architecture across
  repositories, what is built and every open item (sections 1 to 3).

The core (`jairus-packages`) and the sandbox are private; the workspace, the starter and the plugin
are open source under the MIT licence (`LICENSE`).

## The workspace at a glance

```
jairus-workspace/                  this repository: developer setup, and the landing page
├── README.md                      start here; the roadmap
├── LICENSE                        MIT (the starter and the plugin carry the same)
│
│  1. developer setup (runs on your machine)
├── scripts/
│   ├── bootstrap.sh               clone the repositories beside this one: the open ones, the private ones with access
│   ├── status.sh                  branch, changes and sync state of each (--pull to fast-forward clean ones)
│   └── registry.sh                the offline fallback registry for @hey-jairus/* (Verdaccio on 127.0.0.1:4873)
├── registry/config.yaml           its configuration (its storage is git-ignored)
├── make-clean-zips.ps1            zip each repository's non-ignored files, this workspace's included (jairus-workspace.NNN.zip)
│
│  2. the landing page (the public front door, published to GitHub Pages)
├── site/                          one hand-written page, a direct consumer of @hey-jairus/ui from the registry (site/README.md)
├── .github/workflows/site.yml     builds it on pull requests; builds and publishes it to GitHub Pages from main
│
├── jairus-packages/               own repo, private · the @hey-jairus/* core, published to GitHub Packages
│   ├── packages/                  24 packages: domain, application, guards, branding, plugin-kit,
│   │                              ui, config, tooling, testing, infra-kit, one per provider,
│   │                              app-runtime (the apps' composition roots), portal-pages and
│   │                              admin-pages (the screens' behaviour) and cli (the operations commands)
│   ├── scripts/                   publish.mjs (pnpm registry:publish: a development snapshot)
│   └── .changeset/                release notes; every @hey-jairus/* package shares one version
│
├── jairus-starter/                own repo, open · the product template, installs @hey-jairus/* from GitHub Packages
│   ├── apps/                      portal (:3001, customers) · admin (:3002, operators) · cli (operations)
│   ├── branding/                  @product/branding: name, palette, plans, roles, features, policies
│   ├── plugins/                   @product/plugin-<id>: the product's business domains
│   └── neon.ts                    Neon services as code
│
├── jairus-plugin/                 own repo · the control plane for any AI coding tool (npm package `jairus`)
│   ├── skills/ agents/            the commands (/jairus:* in Claude Code) and their subagents
│   ├── rules/ templates/          the contracts and the files the commands write
│   └── bin/                       deterministic tools: doctor, copy-starter, backlog, state, dashboard, env-defer…
│
└── jairus-sandbox/                own repo · see and try the platform; never imported elsewhere
    ├── showcase/                  the design system and every screen as clickable mocks
    └── spikes/                    isolated experiments (neon-auth)
```

```
jairus-packages ──publish @hey-jairus/*──▶ GitHub Packages ──▶ jairus-starter ──copied by jairus-plugin──▶ products
       │                                       └──────────▶ jairus-workspace/site (the landing page)
       └──────────── link: (live source, local only) ─────────────▶ jairus-sandbox/showcase
```

## The repositories

### jairus-packages: the platform core

The `@hey-jairus/*` packages every product runs on, in a hexagonal (ports and adapters) design: business
rules in `domain` and `application`, edge policy in `guards`, the design system in `ui`, the env schema in
`config`, development tooling in `tooling` and `testing`, one package per vendor (Neon Postgres and Auth, Stripe, Resend, Sentry,
OpenTelemetry, Upstash), and the composition the apps build on (`app-runtime`, `portal-pages`,
`admin-pages`, `cli`). Products never edit it; they install it at one pinned version and extend it through
configuration, ports, props, slots and plugins.
**Work here when** you change a business rule, a use case, a component or a provider.
**Read first:** its `README.md`, then the README of the package you change.

### jairus-starter: the product template

Two Next.js apps (a customer portal and an operator console) and an operations CLI, wired to the
core through one composition root per app. It holds only the product zone: the apps, `branding/`
and `plugins/`. A new product is a copy of it.
**Work here when** you change how the apps are wired, a page, the CLI, or the template's defaults.
**Read first:** its `README.md` (section 12, *Making a change*), then the README of the folder you change.

### jairus-plugin: the control plane

A plugin for any AI coding tool (a Claude Code plugin, or `npx jairus init` for the others) that takes
a product intent to a running product: `/jairus:doctor` checks the machine, `/jairus:init`
interviews you and writes the intent, `/jairus:board` plans the backlog, `/jairus:ship` runs each card
(the first copies the starter and proves it builds; the environment card sets up Neon and the env
files), and `/jairus:dashboard` is the status page to start from. Every step stops at a human
approval gate. This build covers the Start phase; the build and release commands are planned.
**Work here when** you change a command, a rule the agents follow, or a tool in `bin/`.
**Read first:** its `README.md` (*Maintaining this repo*).

### jairus-sandbox: see and try

`showcase/` renders the real `@hey-jairus/ui` as the design-system page and clickable mocks of every
portal and admin screen: the specification the apps are built against. `spikes/` holds experiments.
Products created by the plugin to prove core upgrades live here too.
**Work here when** you design a screen or try an idea before it reaches the core.
**Read first:** its `README.md`, then `showcase/README.md`.

### Where to start, by role

| You are… | Start with |
|---|---|
| New to the platform | this README, then the starter's `README.md` (the architecture tour) |
| Building core features | jairus-packages' `README.md` |
| Building app screens or wiring | the starter's `README.md` and `apps/<app>/README.md`; the screen in `jairus-sandbox/showcase` |
| Building a product | jairus-plugin's `README.md`, then `/jairus:init` in an empty folder |
| Designing UI | `jairus-sandbox/showcase/README.md` and the `@hey-jairus/ui` README |

## Getting started

Needs Node (the version in each repository's `.nvmrc`), pnpm, git, bash (Git Bash on Windows) and
the GitHub CLI (`gh`).

```bash
./scripts/bootstrap.sh       # clone the repositories beside this one (idempotent)
./scripts/status.sh          # branch, changes and sync state of each (--pull to fast-forward clean ones)
```

`bootstrap.sh` clones the open repositories (starter, plugin) for everyone, and the private ones
(`jairus-packages`, `jairus-sandbox`) when your account can read them; without access it skips
them and says so, which is not an error. Repository URLs resolve from `JAIRUS_<REPO>` environment
variables (the repository name in capitals, `-` as `_`: `JAIRUS_JAIRUS_PACKAGES`), then a local
`workspace.local.json`, then this repository's own remote with only the name swapped (same host,
owner and protocol). It exits non-zero only when an open repository could not be cloned.

**The core comes from GitHub Packages.** The starter and `site/` install `@hey-jairus/*` from
`https://npm.pkg.github.com/` (their `.npmrc`), which needs a GitHub token in your own user config,
set once and never in a tracked file. Reading needs `read:packages` (and, while the core is private,
read access to its packages); publishing it needs `write:packages`:

```bash
gh auth refresh -s read:packages           # core developers: -s read:packages,write:packages
npm config set //npm.pkg.github.com/:_authToken "$(gh auth token)"

cd jairus-starter && pnpm install && pnpm gate       # the template, against the published core
```

**Core developers** publish a development snapshot and move the starter onto it:

```bash
cd jairus-packages && pnpm install && pnpm registry:publish   # build and publish; prints the snapshot
cd ../jairus-starter
node ../jairus-packages/packages/tooling/bin/jairus.mjs use <snapshot>   # every @hey-jairus/* pin and jairus.json
pnpm install && pnpm gate
```

`jairus use` runs from the core's checkout here because the starter cannot install until it pins a
version the registry holds; once installed it is `pnpm exec jairus use`.

**Offline fallback.** Without network or a token, the same commands work against a local Verdaccio:
start `./scripts/registry.sh` and set `JAIRUS_REGISTRY_URL=http://127.0.0.1:4873/` for the publish
and the installs. It holds only what was published to it.

## Rules

- **Each repository is independent.** Commit and push a change in the repository it belongs to;
  this repository tracks coordination only and ignores the four folders.
- **One direction.** A change the starter or a product needs from the core is made in
  `jairus-packages` and published; it is never copied or patched downstream.
- **README files only.** Each repository documents itself in README files: one at its root, with a
  *Repository structure* tree, and one per package or folder that holds code, whose *Where things
  go* tree places every file. A rule or open item goes in the README it concerns, or in this
  roadmap; no other documentation files.
- **No account names.** Nothing in any repository names a GitHub user, and no URL names an owner:
  repository locations come from environment variables or the workspace's own remote, and the
  registry URL (`https://npm.pkg.github.com/`) has none. The one fixed name is the `hey-jairus`
  organisation, the public owner: GitHub Packages takes the `@hey-jairus` scope only from it, and the
  core's `package.json` `repository` fields and the landing page's links name it.

---

## 1. Architecture

Dependencies flow one way, as the diagram above shows: the core is published, the starter installs
it, products are copied from the starter. The showcase alone links the core's source, so a change to
`@hey-jairus/ui` shows on its next build.

### The platform core (hexagonal)

Business rules never depend on a framework or a vendor; every vendor sits behind a port; tenant
isolation is enforced twice, in the use cases and in Postgres row-level security.

| Layer | Packages | May import |
|---|---|---|
| Domain | `domain`: entities, rules, outbound ports, open registries | nothing |
| Application | `application`: use cases (`make<Verb><Noun>(deps)`) and inbound ports | `domain` |
| Edge policy | `guards`: session, audience, permission, organization, rate limit | `domain` |
| Contracts | `branding` (product-configuration shapes), `plugin-kit` (`definePlugin`, `composePlugins`, `bindPlugins`) | `domain` |
| Presentation | `ui`: React and Tailwind v4 components, tokens, curated palettes, brand-seed generator | no `@hey-jairus` package |
| Tooling | `config` (the env schema, read at run time), `tooling` (tsconfig, lint boundaries, the `jairus` command; development only), `testing` (port doubles and conformance suites; tests only) | `config`, `tooling`: none; `testing`: `domain` |
| Providers | `infra-kit` (timeout, circuit breaker, retry, lazy clients), `observability-otel`, `db-postgres`, `auth-neon`, `billing-stripe`, `email-resend`, `errors-sentry`, `jobs-inline`, `rate-limit-memory`, `rate-limit-upstash`, `cache-upstash` | `domain`, `infra-kit`, `observability-otel` |
| Composition | `app-runtime`: the apps' composition roots (`createPortalRuntime`, `createAdminRuntime`), the boot (`registerApp`) and the proxy (`createAppProxy`); imported only by an app's wiring files | the core (not `guards`), `config`, `ui`, the providers |
| Operations | `cli`: the commands that set up and verify an environment (`main(argv, { branding, plugins, env })`); imported by the product's CLI entry | `domain`, `branding`, `config`, `plugin-kit`, the providers' `/cli` and `/provisioning` |

Every boundary is enforced by lint. Only provider packages import vendor SDKs. Only
`@hey-jairus/config/env` and the apps' wiring files read `process.env`. Each app has one composition
root (`src/server/composition.ts`) that chooses the providers; nothing else constructs adapters.

### Principles

**Authentication: Neon Managed Better Auth.** Neon runs one user pool per branch and does not
separate apps, so isolation is ours, in four layers:
- separate domains;
- an audience pre-check before sign-in;
- a post-check after sign-in;
- a per-request guard that also applies suspension at once.

The rest of the model:
- `proxy.ts` running Neon's middleware is mandatory: without it, a revoked session crashes a Server Component.
- Tenancy is ours, in the `app` schema, under RLS; Neon's organization plugin stays off.
- Three database roles:
  - `app_user` for requests, under RLS;
  - `app_admin` for admin privileged ports, bypassing RLS in `app` only, with no access to `neon_auth`;
  - `neondb_owner` for `apps/cli` only.
- Accepted trade-offs: a pre-1.0 SDK (pinned, behind ports; the older `better-auth` it pins is lifted by `pnpm.overrides`), brief per-account lockouts, AWS regions only.

**Upgradeable core.** Products depend on the core and never modify it.
- Every `@hey-jairus/*` package shares one version, following semantic versioning; a product records its version in `jairus.json`.
- A product extends only through configuration (`@product/branding`), ports (its own adapters), props and slots, and plugin contributions.
- Anything a product cannot express that way is a missing extension point, fixed in the core.
- Theming comes from curated palettes or a validated brand seed. Products never write tokens or raw colours.
- Core migrations ship inside `db-postgres` and run before product and plugin streams. Until the first release to products the core is one initial migration (`0000_init.sql`), and every product, the starter included, starts its database from it.
- Core schema changes are expand-then-contract; contraction happens only in a major release.
- `jairus check` refuses:
  - patched packages;
  - local packages named `@hey-jairus/*`;
  - overrides that redirect `@hey-jairus/*`;
  - redefined tokens.
- An eject is recorded in `jairus.json` and excluded from upgrade guarantees.

**Extension model.** The core declares contribution points and plugins fill them. Every name is
namespaced by the plugin id and validated when composed:
- permissions, nav items, tables and migrations;
- email templates and jobs (open registries by declaration merging);
- environment variables (validated at boot with the core's);
- domain-event subscribers (run after the transaction commits);
- audit actions, organization actions and staff roles;
- pages and slots (with the page packages).

The port conformance suites in `@hey-jairus/testing` prove every provider, core or product, against the
same contract.

**Runtime feature control.** The core and each plugin declare feature switches in code.
- `FeaturesPort.isEnabled(key, { orgId })` combines three levels: installed, switched on, and available (by plan or per-organization exception).
- A switch that is off globally wins over any exception.
- Only staff holding `features:write` change switches, and every change is audited.
- Switching a feature off never deletes data.

**Plugins.** A plugin is named `@product/plugin-<id>` and lives in `plugins/<id>`.
- It imports only `domain`, `application`, `infra-kit` and `plugin-kit`, and no vendor SDK.
- A vendor gets its own provider package behind a port.
- The apps compose plugins.

**Releases.** Releasing the core and bumping product versions will be `jairus-plugin` commands with
approval gates (planned, P4); the repositories hold no release automation.

**Registry.** The core has one registry, GitHub Packages, which takes `@hey-jairus/*` only from the GitHub
organisation `hey-jairus` (the repositories' public owner):
1. `pnpm registry:publish` in jairus-packages publishes a new snapshot (`<version>-dev.<UTC timestamp>`, tag `dev`) and never replaces one (also by hand in GitHub Actions: `publish.yml`, with the run's own token);
2. `pnpm exec jairus use <snapshot> && pnpm install` in the starter, a product or `site/` (which pins `@hey-jairus/ui` and `@hey-jairus/tooling`).

The workspace's local Verdaccio (`scripts/registry.sh`, `JAIRUS_REGISTRY_URL=http://127.0.0.1:4873/`) is the offline fallback.

**Dependency overrides.** `pnpm.overrides` never travel with packages, so jairus-packages and
jairus-starter (and every product) carry the same list in their root `package.json`: one React;
`better-auth`, `zod` and `@better-fetch/fetch`, lifted past the versions with security advisories
that `@neondatabase/auth` still pins; and, in products, `happy-dom` (a test peer). Drop them once
`@neondatabase/auth` requires fixed versions.

**Design specification.** The showcase page (`index.html`: Portal, Admin and Components views, with
Spec notes) is the specification the apps' screens are built against. Their browser suite checks every screen at
phone, tablet and desktop size, including real colour contrast.

---

## 2. What is built

| Area | State |
|---|---|
| **Core packages** | All 24 implemented and unit-tested above the 90% gate, each building a publishable `dist/` with an API report. The extension model, feature switches, conformance suites, vendor-neutral domain and audited use cases are in place, and so is the composition the apps build on (`app-runtime`, `portal-pages`, `admin-pages`, `cli`). |
| **`apps/cli`** | Every database and provisioning command (`db:migrate`, `db:provision`, `db:seed`, `db:verify-rls`, `db:setup`, `auth:setup`, `env:setup`): idempotent, with refusals for unsafe targets. The database CI workflow runs them on a throwaway Neon branch. |
| **`apps/portal`** | Every member screen (sign-in to profile, members, billing, settings, the notifications inbox, plugin pages) over `@hey-jairus/app-runtime` and `@hey-jairus/portal-pages`, built only from `@hey-jairus/ui`; the auth, billing, plugin and organization routes. |
| **`apps/admin`** | Every console screen (overview, staff, roles, permissions, features, subscribers, audit, system setup, profile, plugin pages) over `@hey-jairus/admin-pages`; the cron routes for billing, maintenance and plugins. |
| **Product zone** | `branding/` with the Jairus sample values; `plugins/` holds the plugin list and no plugin. |
| **Showcase** | The design system and every portal and admin screen, with browser checks at phone, tablet and desktop size. |
| **Registry and tooling** | GitHub Packages for the core with development snapshots (a local Verdaccio as the offline fallback); the starter installs the published core, moves between versions with `jairus use` and runs `jairus check` first in its gate; each repository has its own gate; jairus-packages also checks its packed packages as a product receives them. |
| **`jairus-plugin`** | Start commands `doctor`, `init`, `board`, `ship`, `help`, `dashboard`, script-tested; the status page is the developer's starting point. Build and release commands are planned (section 3). |

---

## 3. Open items

The goal: the core owns everything generic (behaviour, components and tokens), so a product is
`branding/`, its plugins and its own screens composed from `@hey-jairus/ui`, and a core upgrade is a
version bump that brings component improvements without breaking the product's layout or branding. Work runs in one order: **jairus-packages**
(phases P0 to P3), then **jairus-sandbox/showcase** (S), then **jairus-starter** (T), then the
core SaaS capabilities once the live check passes (C), then the release (P4). Until T, the starter takes only what keeps it installing and passing its gate, and
moves to each new core version as a phase lands.

Item IDs: `P<phase>-<n>` for roadmap items; `<folder>-<4 hex>` for a README's Deferred row, kept
in the *Refs* column. Status is **Open**, **Doing** or **Done**; Done rows stay until the first release, as the record
of what each phase delivered.

### Decisions

| Decision | Outcome |
|---|---|
| Generic app code (composition roots, CLI, edge files, page logic) | Moves into the core: P3 |
| UI/UX ownership | The product owns its layouts, screens, navigation and flow; the starter ships the default ones (the showcase's Portal and Admin views) as product code. The core owns behaviour (`@hey-jairus/portal-pages`, `@hey-jairus/admin-pages`: loaders, actions, schemas, guards) and `@hey-jairus/ui` (components, shell, page sections, tokens): P3-9, P3-10, T-1 |
| UI contract | Product code uses only `@hey-jairus/ui` components and tokens, customised through their public surface (tokens, variants, sizes, slots, composition, layout-only `className` on a component's outer element); never another UI library, raw colours, selectors into a component's internals or a copied component. `@hey-jairus/ui` keeps that surface under strict semver with deprecation before removal; what it cannot express is an extension request: P3-11 |
| Core migrations | One initial migration (`0000_init.sql`) until the first release to products: a schema change is folded into it (`pnpm db:init`, which `pnpm test` checks against the schema), and a database migrated by an older file is refused. From that release on it is frozen and changes are new migrations, expand then contract |
| Fixed stack | Next.js and Neon: the database, auth, file storage, AI gateway and realtime are Neon, one provider each (named for Neon, with Neon's env names, declared in the starter's `neon.ts`), with no alternatives. Billing, email, error reporting, telemetry and the shared cache and rate limits are replaceable: a default provider behind a port, swapped through the composition root. Every capability still has a port, so the core is tested against fakes: C |
| Durable side effects | A Postgres transactional outbox drained by a scheduled worker, behind `JobsPort`, swappable for a queue service later: P2 |
| Shared rate-limit store and cache | Upstash Redis behind `RateLimitPort` and a `CachePort`: P2 |
| Versioning | One shared version for every `@hey-jairus/*` package, guarded by API reports: P1 |
| Breaking renames and reshapes | Done now, in 0.x, before any product exists: P1 |
| Hosted registry | **GitHub Packages**, under the GitHub organisation `hey-jairus` (the registry takes a scope only from the owner of that name, and `jairus` was taken, so the scope is `@hey-jairus`). Each core package's `repository` field links it to `jairus-packages`, so it follows that repository's access. Consumers read with a `read:packages` token in their user config; CI with the run's own token where the package grants the repository access. The local Verdaccio stays as the offline fallback |

### P0 · Hygiene (jairus-packages, then the small starter fixes)

| ID | Item | Refs | Status |
|---|---|---|---|
| P0-1 | Peer dependencies as ranges: `next` (>=16.4.1 <17) and `react` (^19.3) in `ui` and `auth-neon`; `react` a peer of `email-resend`; `@opentelemetry/api` a peer of `observability-otel`; `tw-animate-css` a peer of `ui`; `eslint` an optional peer of `config`. (`zod` moves with the env redesign, P1-11: `config/env` exposes zod types today) | | Done |
| P0-2 | Package metadata: `default` export condition and `./package.json`; `license`, `engines`; build target ES2022 | | Done |
| P0-3 | Server-only entry points (`config/env`, every database entry, the auth admin, webhook and provisioning entries, billing, email) refuse a browser build (`browser` condition), and keep the real module on the edge runtime (`edge-light`) | | Done |
| P0-4 | Source maps, with their sources, in every build (declaration maps would point at sources the packages do not ship) | `errors-sentry-f685` (the package side) | Done |
| P0-5 | `@hey-jairus/ui` CSS contract: CSS kept by bundlers, its own `@source`, `tw-animate-css` declared | | Done |
| P0-6 | Published-build checks in the gate (`pnpm check:packed`): publint, and a fixture product that installs the packed packages, imports and type-checks every entry point (bundler and nodenext resolution) and checks the server-only conditions | | Done |
| P0-7 | `jairus check` hardening: exact versions, every dependency field, aliases and local specifiers, installed versions against `jairus.json`, the `base.css` tokens, nested npm overrides, bundler aliases, unreadable YAML refused, copies in output folders, per-file errors instead of a crash | `config-dcae`, `config-60bd`, `config-6e8f`, `config-d3c7` | Done |
| P0-8 | Development snapshots (`<version>-dev.<timestamp>`, tag `dev`) instead of republishing one version; `jairus use <version>` moves a product's every `@hey-jairus/*` dependency and `jairus.json` together | | Done |
| P0-9 | jairus-packages CI: the gate workflow (`ci.yml`) on every pull request; it first runs when the repository has a remote | | Done |
| P0-10 | Starter: `jairus.json`, `jairus check` first in `gate:core`, the registry from `JAIRUS_REGISTRY_URL` (token from a CI secret), only `@product/*` in `transpilePackages`, Next.js 16.4.6 (16.4.0 had critical advisories, including remote code execution) | | Done |

### P1 · Contracts (jairus-packages; breaking, before 1.0)

| ID | Item | Refs | Status |
|---|---|---|---|
| P1-1 | API reports: each package's `api-report.md`, generated from the built declarations and checked in the gate (`pnpm api:check`); stability by TSDoc (stable by default, `@experimental`, `@deprecated`); ports grow expand-then-contract (the packages root README, *Public API and stability*) | | Done |
| P1-2 | Domain events in an envelope: subscribers receive `DomainEvent` `{ id, name, version, occurredAt, payload }`; use cases still publish a name and a payload | | Done |
| P1-3 | A narrow unit of work for plugins (`PluginDbPort`: its repositories, `audit.record`, a read-only `CoreView`), applied by `narrowPluginDb` to every handler and plugin use case | | Done |
| P1-4 | The plugin SQL contract (`PLUGIN_SQL_CONTRACT`: the functions and columns plugin SQL may use, proven by a test); `requires: { core, plugins }` in the manifest, checked by `composePlugins`; migration streams ordered by dependency | | Done |
| P1-5 | Vendor-neutral names: `billing_customer_id` (in the initial migration), the product's name sent to Stripe (`appName`). The subscription status vocabulary stays: it is already a normalised superset the adapters map into | `db-postgres-4c4d` | Done |
| P1-7 | Cursor pagination (`PageRequest` → `Page`, an opaque keyset cursor) for the audit trail, members, the members screen and subscribers; maintenance purges in batches; rules over every member read every page | | Done |
| P1-8 | The error model: `ErrorCodes` (open registry), `FieldIssue` details, `cause`, `messageKey`, and `errorState()` for forms | | Done |
| P1-9 | Branding: `schemaVersion` (`BRANDING_SCHEMA_VERSION`), strict parsing, limit keys checked (`CORE_LIMITS`, or an enabled plugin's `<id>.<name>`) | | Done |
| P1-10 | Audit naming and guards: `*_AUDIT_ACTIONS` in `audit-actions.ts`, one guard for both plugin audit helpers | | Done |
| P1-11 | `@hey-jairus/config` is the runtime env schema only (`zod` a peer); the lint rules, TypeScript base and `jairus` command are `@hey-jairus/tooling` (development only). Each provider's own env group moves to P3-1 | | Done |
| P1-12 | `@hey-jairus/ui` free of Next.js: `NavigationProvider` / `AppLink` / `usePathname`, `@hey-jairus/ui/next` for Next apps; `lucide-react` a peer | | Done |
| P1-13 | `@hey-jairus/testing`: the fake's internals marked `@experimental`; plugin fake data rolled back with the core's | | Done |

### P2 · Durability (jairus-packages)

Database items are proven through the product, never from this repository: the core ships its
real-service checks as `/verification` suites (`@hey-jairus/db-postgres/verification`,
`@hey-jairus/auth-neon/verification`), and jairus-starter runs them in `pnpm --filter cli test:db` on a
throwaway Neon branch per run (`db.yml`). Items marked **Doing** are complete in code and pass the
fakes and the static checks; they become Done when that run passes (P4-4).

| ID | Item | Refs | Status |
|---|---|---|---|
| P2-1 | Transactional outbox for events and jobs, drained by a scheduled worker with retries and a dead-letter state; payloads carry ids only. The billing reconciliation job (P2-2) runs on it | `jobs-inline-a728`, `jobs-inline-2981` | Open (proven by the starter's `db.yml`) |
| P2-2 | Billing: the organization's billing lock, an upsert, newer-state-only (`observedAt` against `providerStateAt`, a skipped event is `stale`); the ledger keeps the organization and the normalised event. The reconciliation job moves to P2-1 | | Doing (live proof pending) |
| P2-3 | Migration safety: the migration lock, `lock_timeout`, pending migrations by content, an out-of-order migration refused instead of skipped. Concurrent index builds (outside drizzle's per-migration transaction) still open | | Doing (live proof pending) |
| P2-4 | Upstash Redis: `@hey-jairus/rate-limit-upstash` (shared fixed windows; allow or refuse on an outage) and `@hey-jairus/cache-upstash` behind the new `CachePort`; the `redis` env group. `@hey-jairus/app-runtime` chooses them when the group is set | `infra-edb5`, `infra-116b`, `rate-limit-memory-2cb0` (closed); `rate-limit-upstash-f7f2`, `cache-upstash-9b2f` | Done |
| P2-5 | Observability: error reports flushed after the response and tagged with the trace; `MetricsPort` over OpenTelemetry; breakers announce open and close (`onCircuitChange`); jobs count their outcomes; database spans carry the organization and user. The portal is wired | `errors-sentry-8f66` | Done |
| P2-6 | Database connections: one shared pool per URL (`createDb` and `createSystemDb` no longer hold one each), a connection lifetime cap | | Doing (live proof pending) |
| P2-7 | Auth webhook: an unknown signing key is retryable (5xx), never a dropped event; concurrent deliveries share one key refetch | | Done |
| P2-8 | Audit: a contract test of `recordUserAudit` against the real database port; retention for the audit log | | Open (proven by the starter's `db.yml`) |
| P2-9 | The core reads users from its own projection, `app.user_account` (indexed on the normalised email), not from `neon_auth`. Neon Auth sends only `user.created`, so it is kept current by one owner-defined function, `app.sync_user_account(user)`, called by the auth webhook, the sign-in fallback, a name change and staff creation, and by the scheduled worker for every account (P2-1) | moved from P1-6 | Open (proven by the starter's `db.yml`) |

### P3 · The core owns the runtime (jairus-packages)

| ID | Item | Refs | Status |
|---|---|---|---|
| P3-1 | `@hey-jairus/app-runtime`: `createPortalRuntime()` and `createAdminRuntime()`, providers as defaults with overrides (the Upstash limiter and cache when the `redis` group is set, from P2-4), instrumentation in one call; each provider declares its own env group (from P1-11) | | Done: `@hey-jairus/app-runtime`: `createPortalRuntime`, `createAdminRuntime` (every core use case, read port, webhook handler, plugin binding and guard dependency over a default provider per port; any port an override; Upstash limiter and cache when `hasEnv("redis")`), `registerApp` and `requestErrorHandler` (`/instrumentation`), `createAppProxy` (`/proxy`); `appEnvGroups` derives the env groups from the providers in use. The starter's portal and admin run on it (the admin app's first wiring, with tests); `plugin-kit-4484` narrowed to the shells rendering contributed nav (P3-9, P3-10), `admin-e20f` to the audit and cron tests |
| P3-2 | `@hey-jairus/cli`: the database, auth and env commands as a package; a product keeps a five-line entry | | Done: `@hey-jairus/cli`: `main(argv, { branding, plugins, env, io? })` runs every command for the product it is given, over the providers' `/cli` and `/provisioning` building blocks; `runWhenExecuted`; `COMMANDS`, `dispatch`, `composeProduct` for a product's own command. The starter's `apps/cli` is its entry (`src/index.ts`) plus the database verification (`test:db`) |
| P3-3 | Edge helpers: `createProxy({ publicPaths })` with an allow-list of auth routes, `safeRedirect` in `@hey-jairus/guards`, the client IP from the platform's trusted header | `guards-603d` | Done: `createProxy`, `CORE_PUBLIC_PATHS`, `isPublicPath` (`@hey-jairus/auth-neon`); `safeRedirect`, `clientIp` (`@hey-jairus/guards`). Both apps' proxies are `createAppProxy` over `createProxy`; the starter's own `safeRedirect` is gone |
| P3-4 | Plugin wiring: one plugin list, an `api` contribution instead of hand-written binding, plugin rate limits, the env naming convention, `productBoundaries()` lint (plugins and product adapters) | | Done: `api` and `rateLimits` contributions (`bindPlugins(…).api`, `composition.rateLimits`, `PluginApi`); `productBoundaries()` with `PLUGIN_ALLOWED` and `BRANDING_ALLOWED` in `@hey-jairus/tooling`, spread by the starter's root lint; the starter's one list `@product/plugins` (`plugins/index.ts`), read by the portal and the CLI, the admin app with P3-1; the portal's limits take `product.rateLimits`. Variables were already `<PLUGIN_ID>_<NAME>`. A product-adapter zone gets its rules when one exists |
| P3-5 | Contributions: export and erase hooks, schedules, routes and inbound webhooks, pages and slots, per-organization settings, limits; an uninstall path; `businessTable()`; cascade checked by `verify-rls` | `plugins-444c`, `db-postgres-85e2` (closed) | Done: `routes` (public or session, under `/api/plugins/<id>`, the portal's catch-all route), `schedules` (UTC cron → one of the plugin's jobs, the admin's scheduler route every 5 minutes, `bearerMatches` on `CRON_SECRET`), `exportData` (in `exportOrg`); erasure is the `org_id` cascade, now required by `verifyRls`, plus the existing events; plugins act with no user in `context.system` (one organization's system scope); `businessTableSql`; `plugin:uninstall <id> --yes`. Live proof of the cascade check and the uninstall waits for a plugin with tables on a Neon branch (as P2). Pages and slots (`plugins-e40f`) move to P3-9 and P3-10; per-organization settings and limits to P3-6 |
| P3-6 | Entitlements and usage ports; seats enforced; `subscription.changed`; a plugin's per-organization settings and limits (from P3-5) | | Done: `EntitlementsPort` (`planOf`, `limit`, `entitled`) and `UsageRepo` in `@hey-jairus/domain`, `makeEntitlements` in `@hey-jairus/application`; seats enforced on invitation and acceptance (`LimitReachedError`, members plus pending invitations); `subscription.changed` announced after a billing event changes the plan or status; a plugin's `limits` and per-organization `settings` (validated by its schema; owners and admins save) |
| P3-7 | Organization roles defined as data, mapped to the three base roles | | Done: `OrgRoleDef` in `@product/branding`'s `orgRoles` (an id, a label, a base role of admin or member, the plugin actions it grants), `resolveOrgRole` and `canInOrgAs` in `@hey-jairus/domain`, `custom_role` on memberships and invitations; the guards' `requireOrg` and the portal pages' permission flags read them |
| P3-8 | Plugin test harness and conformance, with a fixture plugin exercising every contribution point | | Done: `pluginHarness` and `pluginConformance` in `@hey-jairus/plugin-kit`, over the fakes of `@hey-jairus/testing`, proven on a fixture plugin that uses every contribution point (pages and slot panels included) |
| P3-11 | Before P3-9 and P3-10, so the default screens are built under it. The UI contract, as lint in `productBoundaries()` and `appBoundaries()`: product UI imports only `@hey-jairus/ui` (other component, primitive and icon libraries banned); no selectors into a component's internals (`[&_…]`, `[&>…]`, `data-slot` in product code or CSS); no copied `@hey-jairus/ui` components. The member-space button rule becomes a product option. `@hey-jairus/ui`'s public surface (props, variants, sizes, slots, token names) in its API report, removals only after a deprecation release, a changelog entry for every visual change, and showcase coverage of every public variant and slot | | Done: `ui-contract.mjs` in `@hey-jairus/tooling`: `uiLibraryBan` and `UI_INTERNALS_RULES` in `appBoundaries` and `productBoundaries`, `jairus check` 4 on product CSS; `appBoundaries({ iconOnlySecondaryActions: false })`; `@hey-jairus/ui`'s API report lists its design tokens, theme attributes, custom variants and utilities; the showcase's `surface.pw.ts` fails when an exported component or a `variant` or `size` value is not shown. The starter passes its gate on it |
| P3-9 | `@hey-jairus/portal-pages`: the behaviour behind every portal screen, with no layout of its own (loaders and read ports, server actions, form schemas, permission checks for auth, onboarding, dashboard, members, billing, settings, profile); auth and webhook route handlers; security headers; email verification; `renameOrganization`; plugin page and slot contributions as data the product's shell renders | `portal-1592`, `portal-a45b`, `portal-bce1`, `application-960c`, `auth-neon-7885`, `ui-9388`, `ui-7ded`, `ui-e4e4`, `ui-102a`, `plugin-kit-8fb0`, `plugins-e40f` (page and slot contributions) | Done: `@hey-jairus/portal-pages` (`createPortalPages`): every portal screen's behaviour with no layout of its own: the workspace shell, dashboard, members, billing, settings, the deleted organization, the invitation link, profile, new organization, sign-in, sign-up, email verification (`AuthPort.verifyEmail`, `VerifyEmailForm`) and plugin pages; their actions (behind the guards' limits, pre-checks and admission) and client-safe schemas; the auth, webhook (verified in `@hey-jairus/app-runtime`), plugin, export and organization-switch routes; `securityHeaders`. `renameOrganization` (owner, an existing RLS policy). Plugin page and slot contributions in `@hey-jairus/plugin-kit`, drawn with `@hey-jairus/ui` (now allowed in plugins). The UI contract refuses inline styles, one-off class values and product CSS rules. The starter's portal binds it all; its screens are T-1 |
| P3-10 | `@hey-jairus/admin-pages`: the behaviour behind every admin screen and the Features page, with no layout of its own; admin read ports, resending a set-password link, first-admin email verification, the https check on the set-password URL, the environment marker | `admin-1592`, `admin-7d89`, `admin-89c2`, `application-016e`, `application-b254`, `ui-4c34` | Done: `@hey-jairus/admin-pages` (`createAdminPages`): the console's shell (the staff member, the screens and plugin items their permissions open, the environment, production warning-toned through `WorkspaceSwitcher`'s `tone`) and every screen's data behind its permission, denied without it (overview, subscribers, one subscriber through the audited `viewSubscriber`, staff with `staff.list()`, roles, permissions, features, audit, system with `systemStatus()`, profile); its writes through their use cases (sign-in and password, staff with `resendStaffPasswordLink`, suspension, roles, permissions, plan overrides, switches) and client-safe schemas; a set-password link only to an https page (`requireSecureLink`); the auth and cron routes behind the scheduler's bearer; plugin pages and panels in the console (`pages.admin`, `slots.admin`). The starter's admin binds it all, with maintenance and reconciliation scheduled daily; its screens are T-1. The console's email-verification screen is T-7 |

### S · Showcase (jairus-sandbox)

The showcase previews `@hey-jairus/ui` and holds the Portal and Admin mock-ups, with sample data and no server: the design the starter's screens are built from. It never runs the page packages; their behaviour is proven in their own tests and used by the starter (T-1).

| ID | Item | Refs | Status |
|---|---|---|---|
| S-0 | One page (`index.html`) switching Portal, Admin and Components views, with one toolbar (device, palette, mode, radius, density, mobile mode), a Spec notes layer and the Jairus sample brand; built only from `@hey-jairus/ui` | | Done |
| S-2 | Pixel-baseline visual regression, generated in CI | `design-d7b9` | Open |
| S-3 | Publish the design system to a Claude Design project (optional) | `ui-c483` | Open |

### T · Starter adoption (jairus-starter)

| ID | Item | Refs | Status |
|---|---|---|---|
| T-1 | The apps run on `@hey-jairus/app-runtime`, `@hey-jairus/portal-pages`, `@hey-jairus/admin-pages` and `@hey-jairus/cli`; the hand-written wiring, CLI and edge files go; the default layouts and screens ship as product code built only from `@hey-jairus/ui`, under the UI contract (P3-11): the showcase's Portal and Admin views ported as they are, a bootstrap a product team replaces from its own wireframes | | Done: the apps run on `@hey-jairus/app-runtime` (the hand-written wiring, auth, observability and redirect files are gone); the CLI runs on `@hey-jairus/cli` (its commands, dispatcher and composition are gone). The portal's screens are built on `@hey-jairus/portal-pages`: sign-in, sign-up, email verification, password reset, the invitation link, a new organization, the deleted organization, and the member space (the shell with the brand, organization switcher and plugin nav; dashboard, members, billing, settings, profile; plugin pages and panels). The console's screens are built on `@hey-jairus/admin-pages`: sign-in and passwords, and the console (the shell with the environment marker and the permission-filtered nav; overview, subscribers and one subscriber, staff, roles, permissions, features, audit log, system setup, profile; plugin pages and panels; access denied without a screen's permission). Not yet in the screens, for want of a read or action in the core: a member's own password change, search and filters on the members and subscribers lists, a member's suspension state on the subscriber page, staff name changes, and the command menu (`ui-102a`). Not yet proven against a live database |
| T-2 | The create-next-app leftovers: the apps' `tsconfig.json` extend `@hey-jairus/tooling/tsconfig.base.json` (the favicons are gone) | | Done: both apps' `tsconfig.json` extend `@hey-jairus/tooling/tsconfig.base.json` (strict, `noUncheckedIndexedAccess`), adding only the dom libs, JSX, the next plugin and the alias |
| T-3 | Tests: portal branch coverage back to the 90% gate; every `brand.logo` path exists; branding's palette ids equal `@hey-jairus/ui`'s catalog | `branding-e50b`, `branding-f64a` | Done: portal and admin coverage meet the gate (100%); both apps test every `brand.logo` path (`public-assets.test.ts`); `@hey-jairus/ui`'s `themes --check` fails when `PALETTE_IDS` differ from its palettes |
| T-4 | Deploy workflows: a Neon branch per preview, migrate then deploy then the post-deploy migration step, environment values per target | | Open |
| T-5 | The smoke harness: the real apps on a throwaway Neon branch, its browser suite and CI workflow | `guards-7dda`, `email-resend-fe71`, `rate-limit-memory-9a47` | Open |
| T-6 | The screens' gaps the core can close: a member's own password change (`AuthPort.changePassword` and `ChangePasswordForm` exist; the use case, wiring and action do not), search and filters on the members and subscribers lists, a member's suspension state on the subscriber page, staff name changes, the command menu (a Command component in `@hey-jairus/ui`) | `ui-102a` | Done: `makeChangeOwnPassword` (audited) and the `changePassword` action in both apps; members search (`?q=`) and subscribers search and filters (`?q=`, `?tier=`, `?status=`) in the queries; each member's suspension on the subscriber page; staff name changes; `CommandMenu` in `@hey-jairus/ui`, in both shells |
| T-7 | Production hardening of the apps: the security headers in the admin app too (from a package both apps may import), a Content-Security-Policy in both, `global-error.tsx` and `manifest.ts` in both, email verification for the first admin | `portal-bce1` | Done: `securityHeaders` with a Content-Security-Policy from `@hey-jairus/guards` in both apps; `global-error.tsx` and `manifest.ts` in both; the console's `/verify-email` screen, where sign-in sends an unverified address; `/verify-email` and the manifest are core public paths. Hash-based SRI stays `portal-bce1` |
| T-8 | The starter's `.github/workflows/` match the release-branch workflows (the active copies call `gate:dev` and `design-review`, which are gone) | | Done: `.github/workflows/` hold the release-branch `ci`, `db` and `security` workflows; the disabled copies are gone |
| T-9 | Development guidelines for products: core or product (a domain feature is always a plugin; a core gap is an extension request), stated in the starter's `AGENTS.md` and README §12; jairus-plugin's `rules/starter-contract.md` also reads each folder's *Deferred* table | | Done: *Core or product* in the starter's `AGENTS.md` and README §12; `rules/starter-contract.md` makes every card apply it and read the *Deferred* tables |

### C · Core SaaS capabilities (jairus-packages, then jairus-starter)

What every product gets from the core, on top of what is built (sign-in, organizations, roles, invitations, billing, entitlements, audit, export and erasure, email, feature switches, jobs, rate limits, cache, observability, the admin console). After the live check: the starter's apps set up and walked on a Neon development branch (`pnpm env:setup`, `test:db`, every screen), so these build on a proven core. Each service capability is a port in the core (for the fakes the tests use), its Neon provider package, an env group, the runtime's wiring, a feature switch per plan, `@hey-jairus/portal-pages` and `@hey-jairus/admin-pages` behaviour, `@hey-jairus/ui` components, plugin access through `@hey-jairus/plugin-kit`, and the starter's screens; with the env group unset, the capability is off and its screens hidden. Order: C-0, the C-3 inbox (no new service), C-1, C-2, then C-3a (beta); each lands as a core release and the starter's screens.

**What Neon provides** (its docs, checked 2026-12-08):

| Service | Facts the design rests on |
|---|---|
| Regions | Object Storage, the AI Gateway and Realtime run only in `aws-us-east-1`, `aws-us-east-2`, `aws-eu-central-1` and `aws-ap-southeast-1`: a product's Neon project must be in one of them (the region is fixed when the project is created) |
| Object Storage | S3 API, path-style and SigV4 only (`forcePathStyle: true`); presigned GET, PUT and browser form POST; buckets declared in `neon.ts` (`buckets`, private by default) come with a CORS rule allowing every origin, so the core replaces it with the app origins (`PutBucketCors`); objects up to 5 GiB in one request, 10 GiB multipart; 5 GB per project on the Free plan. Credentials are the AWS-standard `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION`, branch-scoped and valid for child branches; no tie to Neon Auth |
| AI Gateway | `aiGateway: true` in `neon.ts`; `NEON_AI_GATEWAY_TOKEN` and `NEON_AI_GATEWAY_BASE_URL` (the bare branch host), read by `@neon/ai-sdk-provider` with no configuration; streaming, tool calls, structured output, embeddings (`neon.embeddingModel`) and image generation (streamed, through the image tool); the live model list at `/v1/models` (`enabled` per model). Every model is refused (`403`, `paid_plan_required`) until the account has a card and prepaid credits. Neon meters only the account: per-organization metering is the core's |
| Realtime | Beta, free during the beta. Needs **Postgres 18** (fixed when the project is created). Enabling it turns on logical replication for the **whole project, permanently**, restarting every compute on every branch, production included. Refuses any query reading a table with row-level security (`unsupported query: row security`; support aimed for general availability). The server seals a read-only query with `NEON_REALTIME_SECRET` (`@neon/realtime/server`, `drizzleAdapter`); a sealed query is a bearer token that expires after 60 seconds and is renewed through a Route Handler; the browser subscribes with `@neon/realtime/client` and `useLiveQuery` (`@neon/realtime-react`) on `NEON_REALTIME_URL`, passed from the server as a prop; `allowedOrigins` must list each app origin; delivery of every change is not guaranteed (results stay consistent) |
| Setup | `neon deploy` applies `neon.ts` and writes the services' variables (`DATABASE_URL` as the owner, `NEON_AUTH_BASE_URL`, the storage, gateway and realtime variables) to `.env.local`; `neon env pull` does the same for an existing branch |

| ID | Item | Refs | Status |
|---|---|---|---|
| C-0 | **Shared groundwork** for C-1 to C-3a: what every capability builds on, with nothing a product sees yet. Each capability brings the rest with its own rules: its tables, limits, switches, audit actions, plugin access (`ctx.files`, `ctx.ai`, `ctx.notify`), provider in `INFRA_PACKAGES`, row on the console's system screen, `neon.ts` declaration and `/verification` suite | | Done: `@hey-jairus/domain`: `FileStorePort` (keys under `<org id>/`, signed upload and download links, `head`, `delete`, `list`), `ModelPort` (`generate`, `stream`, `generateObject`, `embed`; tools run with the requester's permissions; usage on every result) and `RealtimePort` (`grant` for a feed of `LIVE_FEEDS`), with the checks every provider runs first and `modelUnavailable()` (the `ai.unavailable` refusal). `@hey-jairus/config`: the optional groups `storage` (switched on by `AWS_ENDPOINT_URL_S3` alone, since the AWS tools set the other three machine-wide), `ai` and `realtime`. `@hey-jairus/app-runtime`: `APP_OPTIONAL_GROUPS` (storage in both apps; AI and live updates in the portal), and `registerApp` fails the boot on a half-set group. `@hey-jairus/testing`: `fakeFileStore`, `fakeModel`, `fakeRealtime` and their conformance suites, which each provider will run |
| C-1 | **File storage.** `@hey-jairus/storage-neon` (the AWS S3 client with `forcePathStyle`, or the Files SDK's `neon` adapter) behind a `FileStorePort` (signed upload and download links, head, delete, list by prefix). Use cases: `requestUpload` (permission, type, size and the plan's storage limit, a pending `app.file` row, a signed upload link under `<org id>/`), `confirmUpload` (head the object, check it, mark it ready, count the bytes), `fileUrl` (permission, then a short signed link), `deleteFile`; an organization's logo and a member's avatar. A scheduled job deletes the objects of erased organizations and of uploads never confirmed (the cascade removes only rows). `env:setup` sets the bucket's CORS to the app origins. `@hey-jairus/ui`: `FileUpload` and `FileList`, images in avatars, `BrandLockup` and `WorkspaceSwitcher`; the console shows storage used per subscriber | | Done: `@hey-jairus/storage-neon` (the AWS S3 client, path-style, behind the circuit breaker) runs the file store suite; one private `files` bucket, keys `<org id>/<kind>/<file id>`. `app.file` rows (pending, then ready) under RLS; `requestUpload` checks the kind's writers, type, size and the plan's `storageMb`, `confirmUpload` heads the object and marks it ready (audited), links are short, a new logo replaces the old. Objects are erased before an organization's rows (account deletion and maintenance), and maintenance sweeps uploads pending over 24 hours. Plugins declare file kinds and get `ctx.files` for their own kinds. `storage:setup` (run by `env:setup`) sets the bucket's CORS to the two apps' origins. `@hey-jairus/ui` `FileUpload`; the starter's settings upload and remove the logo and show storage used, the switcher shows the logo, the console shows storage per subscriber. Deferred: member avatars (`domain-a7c3`: a user's file has no organization prefix), and the live bucket proof (`storage-neon-78e2`: CORS and signed headers on a real Neon bucket) |
| C-2 | **AI and chat.** `@hey-jairus/ai-neon` (the AI SDK over `@neon/ai-sdk-provider`) behind a `ModelPort` (generate, stream, structured output, embed). A chat in the member space: `app.ai_conversation` and `app.ai_message`, private to each member; `sendMessage` checks the organization's monthly token quota, saves the message, streams the reply (a Route Handler), saves the answer and records the tokens the call reports in `UsageRepo`; list, rename and delete. Plugins contribute tools (`aiTools`: schema, handler, the permission it needs), run with the member's own permissions. One default model in the core, a product's own in `branding`; a model the branch reports as not enabled, or an account without credits, is a clear refusal, not an error page. `@hey-jairus/ui`: the chat (messages, composer, streamed reply, stop, retry), with the AI SDK's React client and a sanitising Markdown renderer as its new dependencies; the console shows usage per subscriber. Conversations are erased with their organization and included in its export. To prove live: the token usage reported through the gateway | | Open |
| C-3 | **Notifications** (optional per product). An inbox: `app.notification` under row-level security (the member's own), `notify()` inside the caller's transaction, subscribers turning core events into notifications (an invitation, a billing problem, a role change, `subscription.changed`), email copies through the outbox by the member's preferences (`app.notification_preference`), the unread count, mark read, mark all read, purge in maintenance. `@hey-jairus/ui`: `NotificationBell`, `NotificationList`, the preferences form, a bell slot in `AppShell`. `@hey-jairus/plugin-kit`: `notificationKinds` and `ctx.notify`; `@hey-jairus/email-resend`: the notification email. With live delivery off, the inbox refreshes on navigation | | In progress. Done: `app.notification` (a member of the active organization's own, gone with the membership; the organization's system scope reads its members to notify them), `notify()` inside the caller's transaction, the inbox use cases (list, unread count, mark read, mark all read), the core kinds `tenancy.role-changed` (a role change, a new owner) and `billing.subscription-changed` (to the owners), written when a use case is built with `inbox: true`, and the purge in maintenance (90 days); always written, shown by a product that renders the bell (no switch: the product owns its UI); a notification is only ever marked read (a trigger); `tenancy.member-joined` to the owners and admins (a core subscriber to `invitation.accepted`, in the system scope, run before the plugins'); `@hey-jairus/portal-pages`: the inbox screen (`load.notifications`), the bell's unread count on the workspace view, mark read and mark all read; `@hey-jairus/ui`: `NotificationBell` (a link in `AppShell`'s `actions`, which needed no new slot) and `NotificationList`; `@hey-jairus/plugin-kit`: a manifest's `notifications` (text and link per kind) and `repos.notify` in the plugin's own transaction (its own kinds only; plugin SQL may not touch the table), in place of `ctx.notify`; a plugin's link that leaves the portal is dropped. The starter shows it: the bell in its shell and an inbox page at `/notifications`. Open: the preferences and email copies (`app.notification_preference`, the `@hey-jairus/email-resend` template) |
| C-3a | **Live delivery** through `@hey-jairus/realtime-neon` behind a `RealtimePort`. Realtime refuses tables under row-level security, so it reads `app.notification_delivery` (ids only: the notification, the member, a primary key), and the server seals "this member's deliveries" for the signed-in member alone; the browser then reads each notification through its own row-level security. `@hey-jairus/portal-pages`: the sealing and renewal Route Handler (`Cache-Control: private, no-store`, refused for another user); the realtime URL passed to the shell as a prop, the secret never in the browser. Opt-in per product, because enabling Realtime restarts every compute of the project and permanently turns on logical replication, and needs Postgres 18; the beta's protocol may change. When Realtime supports row-level security, the delivery table goes and the inbox query is sealed directly | | Open |
| C-4 | **Two-factor authentication**: authenticator apps (TOTP) and recovery codes for members and staff, required for staff, and optionally required by an organization for its members; through Neon Auth's two-factor support once confirmed, otherwise in the core over the auth port | | Open: after the basic core features (C-1, C-2, C-3a); Neon Auth lists MFA as "coming soon" (not available on Managed Auth), so it is built through Neon when it ships, otherwise in the core; not a launch requirement |
| C-5 | **Account and list basics** missing from the screens (T-1): a member's own password change, search and filters on the members and subscribers lists, a member's suspension state on the subscriber page, staff name changes, the command menu | `ui-102a` | Done: built as T-6 |

### P4 · Release and live services

| ID | Item | Refs | Status |
|---|---|---|---|
| P4-1 | The hosted registry (decision above); the starter's CI installs from it | `config-0a39` | Doing: GitHub Packages wired in the publish script, the starter, `site/` and their CI; open until the repositories live under the `hey-jairus` organisation and the first snapshot is published there |
| P4-2 | Release workflow: Changesets end to end, one changelog, publish with provenance | | Open |
| P4-3 | A compatibility matrix (Node, Next.js, React, TypeScript per version) checked by `jairus check`; an upgrade codemod runner | | Open |
| P4-4 | The starter's `db.yml` runs on GitHub (a remote, the Neon secrets and a development parent branch): `db:setup`, the core's verification suites and `auth:setup` on a throwaway branch, on every core upgrade. The core's own `test:db` and `test:neon` are gone: the suites ship as `/verification` entry points | `cli-c7aa` | Open |
| P4-5 | Nightly suites against vendor sandboxes: Stripe, Resend, Sentry, live Neon Auth | `billing-stripe-bd70`, `-4c19`, `-37f7`, `email-resend-94f3`, `-021c`, `-91f9`, `errors-sentry-ca33`, `auth-neon-78d5`, `auth-neon-bd4a` | Open |
| P4-6 | End to end on a deployed preview: Neon-signed webhooks and branded auth emails, Google sign-in, the cross-app isolation matrix, the first admin's set-password link, the mobile layers on real phones | `auth-neon-4c4f`, `email-resend-8061`, `auth-neon-ad20`, `guards-fdc1`, `cli-2995`, `ui-e3cc` | Open |
| P4-7 | The first publish: a product installs the core from the hosted registry and passes `jairus check` | | Open |

### Repositories

| Item | Status |
|---|---|
| Each repository on its remote, with the secret-scan hooks installed | Done |
| Licences: MIT for the workspace, the starter (not copied into products) and the plugin; the core stays proprietary | Done |
| Move the repositories to the `hey-jairus` organisation (created); give the starter's and the workspace's repositories read access to `jairus-packages`' packages; publish the first snapshot there and re-pin the starter and `site/` to it | Open |
| Make the workspace, the starter and the plugin public, each from a fresh first commit under a neutral author (the current history records a personal name and email) | Open |
| CI secrets (the registry, Neon) and Actions turned on (P4-1, P4-4) | Open |
| Rotate the Resend API key that once sat in an uncommitted `.env.example` | Open |
| Dependency advisories: none critical or high (`pnpm.overrides` for `better-auth`, `zod`, `@better-fetch/fetch`, `happy-dom`; `@sentry/node` 11.25.0). Drop the overrides once `@neondatabase/auth` requires fixed versions; one low advisory left in lint tooling (`minimatch` via `typescript-eslint`) | Doing |

### `jairus-plugin`

| Item | Status |
|---|---|
| Build commands: `extend`, `design`, `develop`, `review` | Open |
| Release commands: `deploy`, the core release and version-bump skill, upgrades proven against products in `jairus-sandbox` | Open |
| The template's own root files for products, without template-only steps | Open |
| The price-variable check (every plan's price variable declared and passed to the build) in `jairus check` or the plugin | Open |

### When needed

| ID | Item | Trigger |
|---|---|---|
| `portal-c20f` | `apps/api-ingress`: provider webhooks and the outbox drain move out of the portal, with their lint profile | Webhook or drain load affects the portal |
| `auth-neon-deb8` | Cancellation of Neon server calls, once the SDK forwards the abort signal | Each SDK upgrade |
| | Enterprise sign-in: SAML or OIDC single sign-on per organization, and SCIM provisioning | A customer asks for it |
| | A public API: organization API keys with scopes, and outgoing webhooks signed per endpoint | A product exposes an API |
| | Translations of the core's screens and emails | A product sells outside English |

# Jairus workspace

**Start here.** Jairus is a platform for building multi-tenant micro-SaaS products: a closed,
versioned core (`@jairus/*`), a template that products are created from, a Claude Code plugin that
drives the work, and a sandbox to see and try it. Each part is its own git repository; this
workspace checks them out side by side and holds what connects them.

This README tells you what each repository is and where to start. It is also the platform roadmap:
the architecture across repositories, what is built and every open item (sections 1 to 3).

## The workspace at a glance

```
jairus-workspace/                  this repository: coordination only
├── README.md                      start here; the roadmap
├── scripts/
│   ├── bootstrap.sh               clone the four repositories (idempotent)
│   ├── status.sh                  branch, changes and sync state of each (--pull to fast-forward clean ones)
│   └── registry.sh                run the local @jairus registry (Verdaccio) on 127.0.0.1:4873
├── registry/config.yaml           the local registry's configuration (its storage is git-ignored)
├── make-clean-zips.ps1            zip each repository's non-ignored files, this workspace's included (jairus-workspace.NNN.zip)
├── mocks/                         jairus-portals-wireframes.html: the portal and admin wireframes (a standalone page)
│
├── jairus-packages/               own repo · the @jairus/* core, published to the registry
│   ├── packages/                  22 packages: domain, application, guards, branding, plugin-kit,
│   │                              ui, config, tooling, testing, infra-kit, one per provider,
│   │                              app-runtime (the apps' composition roots) and cli (the operations commands)
│   ├── scripts/                   publish-local.mjs (pnpm registry:publish)
│   └── .changeset/                release notes; every @jairus/* package shares one version
│
├── jairus-starter/                own repo · the product template, installs @jairus/* from the registry
│   ├── apps/                      portal (:3001, customers) · admin (:3002, operators) · cli (operations)
│   ├── branding/                  @product/branding: name, palette, plans, roles, features, policies
│   ├── plugins/                   @product/plugin-<id>: the product's business domains
│   └── neon.ts                    Neon services as code
│
├── jairus-plugin/                 own repo · the Claude Code plugin (/jairus:* commands)
│   ├── skills/ agents/            the commands and their subagents
│   ├── rules/ templates/          the contracts and the files the commands write
│   └── bin/                       deterministic tools: doctor, copy-starter, backlog, state…
│
└── jairus-sandbox/                own repo · see and try the platform; never imported elsewhere
    ├── showcase/                  the design system and every screen as clickable mocks
    └── spikes/                    isolated experiments (neon-auth)
```

```
jairus-packages ──publish @jairus/*──▶ registry ──▶ jairus-starter ──copied by jairus-plugin──▶ products
       └──────────── link: (live source, local only) ─────────────▶ jairus-sandbox/showcase
```

## The repositories

### jairus-packages: the platform core

The `@jairus/*` packages every product runs on, in a hexagonal (ports and adapters) design: business
rules in `domain` and `application`, edge policy in `guards`, the design system in `ui`, the env schema in
`config`, development tooling in `tooling` and `testing`, and one package per vendor (Neon Postgres and Auth, Stripe, Resend, Sentry,
OpenTelemetry). Products never edit it; they install it at one pinned version and extend it through
configuration, ports, props, slots and plugins.
**Work here when** you change a business rule, a use case, a component or a provider.
**Read first:** its `README.md`, then the README of the package you change.

### jairus-starter: the product template

Two Next.js apps (a customer portal and an operator console) and an operations CLI, wired to the
core through one composition root per app. It holds only the product zone: the apps, `branding/`
and `plugins/`. A new product is a copy of it.
**Work here when** you change how the apps are wired, a page, the CLI, or the template's defaults.
**Read first:** its `README.md` (section 12, *Making a change*), then the README of the folder you change.

### jairus-plugin: the Claude Code control plane

A Claude Code plugin that takes a product intent to a verified product: `/jairus:init` interviews
you and writes the intent, `/jairus:board` plans the backlog, `/jairus:ship` runs each card (the
first one copies the starter and proves it builds). Every step stops at a human approval gate.
**Work here when** you change a command, a rule the agents follow, or a tool in `bin/`.
**Read first:** its `README.md` (*Maintaining this repo*).

### jairus-sandbox: see and try

`showcase/` renders the real `@jairus/ui` as the design-system page and clickable mocks of every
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
| Designing UI | `jairus-sandbox/showcase/README.md` and the `@jairus/ui` README |

## Getting started

Needs Node (the version in jairus-packages' and jairus-starter's `.nvmrc`), pnpm, git and bash (Git Bash on Windows).

```bash
./scripts/bootstrap.sh       # clone the four repositories (idempotent)
./scripts/status.sh          # branch, changes and sync state of each (--pull to fast-forward clean ones)

./scripts/registry.sh        # the local @jairus registry on 127.0.0.1:4873; keep it running
cd jairus-packages && pnpm install && pnpm registry:publish   # build and publish the core to it
cd ../jairus-starter && pnpm install && pnpm gate              # the template, against the published core
```

Repository URLs resolve from `JAIRUS_<REPO>` environment variables, then a local
`workspace.local.json`, then this repository's GitHub owner.

## Rules

- **Each repository is independent.** Commit and push a change in the repository it belongs to;
  this repository tracks coordination only and ignores the four folders.
- **One direction.** A change the starter or a product needs from the core is made in
  `jairus-packages` and published; it is never copied or patched downstream.
- **README files only.** Each repository documents itself in README files: one at its root, with a
  *Repository structure* tree, and one per package or folder that holds code, whose *Where things
  go* tree places every file. A rule or open item goes in the README it concerns, or in this
  roadmap; no other documentation files.
- **No account names.** Nothing in any repository names a GitHub owner, user or organization:
  repository locations come from environment variables or the workspace's own remote.

---

## 1. Architecture

Dependencies flow one way, as the diagram above shows: the core is published, the starter installs
it, products are copied from the starter. The showcase alone links the core's source, so a change to
`@jairus/ui` shows on its next build.

### The platform core (hexagonal)

Business rules never depend on a framework or a vendor; every vendor sits behind a port; tenant
isolation is enforced twice, in the use cases and in Postgres row-level security.

| Layer | Packages | May import |
|---|---|---|
| Domain | `domain`: entities, rules, outbound ports, open registries | nothing |
| Application | `application`: use cases (`make<Verb><Noun>(deps)`) and inbound ports | `domain` |
| Edge policy | `guards`: session, audience, permission, organization, rate limit | `domain` |
| Contracts | `branding` (product-configuration shapes), `plugin-kit` (`definePlugin`, `composePlugins`, `bindPlugins`) | `domain` |
| Presentation | `ui`: React and Tailwind v4 components, tokens, curated palettes, brand-seed generator | no `@jairus` package |
| Tooling | `config` (the env schema, read at run time), `tooling` (tsconfig, lint boundaries, the `jairus` command; development only), `testing` (port doubles and conformance suites; tests only) | `config`, `tooling`: none; `testing`: `domain` |
| Providers | `infra-kit` (timeout, circuit breaker, retry, lazy clients), `observability-otel`, `db-postgres`, `auth-neon`, `billing-stripe`, `email-resend`, `errors-sentry`, `jobs-inline`, `rate-limit-memory`, `rate-limit-upstash`, `cache-upstash` | `domain`, `infra-kit`, `observability-otel` |
| Composition | `app-runtime`: the apps' composition roots (`createPortalRuntime`, `createAdminRuntime`), the boot (`registerApp`) and the proxy (`createAppProxy`); imported only by an app's wiring files | the core (not `guards`), `config`, `ui`, the providers |
| Operations | `cli`: the commands that set up and verify an environment (`main(argv, { branding, plugins, env })`); imported by the product's CLI entry | `domain`, `branding`, `config`, `plugin-kit`, the providers' `/cli` and `/provisioning` |

Every boundary is enforced by lint. Only provider packages import vendor SDKs. Only
`@jairus/config/env` and the apps' wiring files read `process.env`. Each app has one composition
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
- Accepted trade-offs: a pre-1.0 SDK (pinned, behind ports), brief per-account lockouts, AWS regions only.

**Upgradeable core.** Products depend on the core and never modify it.
- Every `@jairus/*` package shares one version, following semantic versioning; a product records its version in `jairus.json`.
- A product extends only through configuration (`@product/branding`), ports (its own adapters), props and slots, and plugin contributions.
- Anything a product cannot express that way is a missing extension point, fixed in the core.
- Theming comes from curated palettes or a validated brand seed. Products never write tokens or raw colours.
- Core migrations ship inside `db-postgres` and run before product and plugin streams. Until the first release to products the core is one initial migration (`0000_init.sql`), and every product, the starter included, starts its database from it.
- Core schema changes are expand-then-contract; contraction happens only in a major release.
- `jairus check` refuses:
  - patched packages;
  - local packages named `@jairus/*`;
  - overrides that redirect `@jairus/*`;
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

The port conformance suites in `@jairus/testing` prove every provider, core or product, against the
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

**Releases.** Releasing the core and bumping product versions is a `jairus-plugin` skill with
approval gates; the repositories hold no release automation.

**Registry.** Development uses a local Verdaccio registry:
1. `scripts/registry.sh` in the workspace;
2. `pnpm registry:publish` in jairus-packages, which replaces the local copy of the current version;
3. `pnpm install` in the starter.

Releases use a hosted private registry; only the `@jairus:registry` URL in a product's `.npmrc` changes.

**Design specification.** The showcase page (`index.html`: Portal, Admin and Components views, with
Spec notes) is the specification the apps' screens are built against. Their browser suite checks every screen at
phone, tablet and desktop size, including real colour contrast.

---

## 2. What is built

| Area | State |
|---|---|
| **Core packages** | All 20 implemented and unit-tested above the 90% gate, each building a publishable `dist/`. The extension model, feature switches, conformance suites, vendor-neutral domain and audited use cases are in place. |
| **`apps/cli`** | Every database and provisioning command (`db:migrate`, `db:provision`, `db:seed`, `db:verify-rls`, `db:setup`, `auth:setup`, `env:setup`): idempotent, with refusals for unsafe targets. The database CI workflow runs them on a throwaway Neon branch. |
| **`apps/portal`** | Wiring in place: composition root, instrumentation, proxy, guards, plugin binding, with tests. Screens not built. |
| **`apps/admin`** | Route groups and a placeholder composition root. |
| **Product zone** | `branding/` with sample values; `plugins/` empty. |
| **Showcase** | The design system and every portal and admin screen, with 72 browser checks. |
| **Registry and tooling** | A local Verdaccio registry with development snapshots; the starter installs the published core, moves between versions with `jairus use` and runs `jairus check` first in its gate; each repository has its own gate; jairus-packages also checks its packed packages as a product receives them. |
| **`jairus-plugin`** | Start commands `doctor`, `init`, `board`, `ship`, `help`, script-tested. Build and release commands drafted. |

---

## 3. Open items

The goal: the core owns everything generic (behaviour, components and tokens), so a product is
`branding/`, its plugins and its own screens composed from `@jairus/ui`, and a core upgrade is a
version bump that brings component improvements without breaking the product's layout or branding. Work runs in one order: **jairus-packages**
(phases P0 to P3), then **jairus-sandbox/showcase** (S), then **jairus-starter** (T), then the
release (P4). Until T, the starter takes only what keeps it installing and passing its gate, and
moves to each new core version as a phase lands.

Item IDs: `P<phase>-<n>` for roadmap items; `<folder>-<4 hex>` for a README's Deferred row, kept
in the *Refs* column. Status is **Open**, **Doing** or **Done**; Done rows stay until the first release, as the record
of what each phase delivered.

### Decisions

| Decision | Outcome |
|---|---|
| Generic app code (composition roots, CLI, edge files, page logic) | Moves into the core: P3 |
| UI/UX ownership | The product owns its layouts, screens, navigation and flow; the starter ships the default ones (the showcase's Portal and Admin views) as product code. The core owns behaviour (`@jairus/portal-pages`, `@jairus/admin-pages`: loaders, actions, schemas, guards) and `@jairus/ui` (components, shell, page sections, tokens): P3-9, P3-10, T-1 |
| UI contract | Product code uses only `@jairus/ui` components and tokens, customised through their public surface (tokens, variants, sizes, slots, composition, layout-only `className` on a component's outer element); never another UI library, raw colours, selectors into a component's internals or a copied component. `@jairus/ui` keeps that surface under strict semver with deprecation before removal; what it cannot express is an extension request: P3-11 |
| Core migrations | One initial migration (`0000_init.sql`) until the first release to products: a schema change is folded into it (`pnpm db:init`, which `pnpm test` checks against the schema), and a database migrated by an older file is refused. From that release on it is frozen and changes are new migrations, expand then contract |
| Durable side effects | A Postgres transactional outbox drained by a scheduled worker, behind `JobsPort`, swappable for a queue service later: P2 |
| Shared rate-limit store and cache | Upstash Redis behind `RateLimitPort` and a `CachePort`: P2 |
| Versioning | One shared version for every `@jairus/*` package, guarded by API reports: P1 |
| Breaking renames and reshapes | Done now, in 0.x, before any product exists: P1 |
| Hosted registry for releases | **Pending**: GitHub Packages under an owner whose name matches the `@jairus` npm scope, an Azure Artifacts feed, or an npm organisation. Needed by P4 and by the starter's CI |

### P0 · Hygiene (jairus-packages, then the small starter fixes)

| ID | Item | Refs | Status |
|---|---|---|---|
| P0-1 | Peer dependencies as ranges: `next` (>=16.4.1 <17) and `react` (^19.3) in `ui` and `auth-neon`; `react` a peer of `email-resend`; `@opentelemetry/api` a peer of `observability-otel`; `tw-animate-css` a peer of `ui`; `eslint` an optional peer of `config`. (`zod` moves with the env redesign, P1-11: `config/env` exposes zod types today) | | Done |
| P0-2 | Package metadata: `default` export condition and `./package.json`; `license`, `engines`; build target ES2022 | | Done |
| P0-3 | Server-only entry points (`config/env`, every database entry, the auth admin, webhook and provisioning entries, billing, email) refuse a browser build (`browser` condition), and keep the real module on the edge runtime (`edge-light`) | | Done |
| P0-4 | Source maps, with their sources, in every build (declaration maps would point at sources the packages do not ship) | `errors-sentry-f685` (the package side) | Done |
| P0-5 | `@jairus/ui` CSS contract: CSS kept by bundlers, its own `@source`, `tw-animate-css` declared | | Done |
| P0-6 | Published-build checks in the gate (`pnpm check:packed`): publint, and a fixture product that installs the packed packages, imports and type-checks every entry point (bundler and nodenext resolution) and checks the server-only conditions | | Done |
| P0-7 | `jairus check` hardening: exact versions, every dependency field, aliases and local specifiers, installed versions against `jairus.json`, the `base.css` tokens, nested npm overrides, bundler aliases, unreadable YAML refused, copies in output folders, per-file errors instead of a crash | `config-dcae`, `config-60bd`, `config-6e8f`, `config-d3c7` | Done |
| P0-8 | Development snapshots (`<version>-dev.<timestamp>`, tag `dev`) instead of republishing one version; `jairus use <version>` moves a product's every `@jairus/*` dependency and `jairus.json` together | | Done |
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
| P1-11 | `@jairus/config` is the runtime env schema only (`zod` a peer); the lint rules, TypeScript base and `jairus` command are `@jairus/tooling` (development only). Each provider's own env group moves to P3-1 | | Done |
| P1-12 | `@jairus/ui` free of Next.js: `NavigationProvider` / `AppLink` / `usePathname`, `@jairus/ui/next` for Next apps; `lucide-react` a peer | | Done |
| P1-13 | `@jairus/testing`: the fake's internals marked `@experimental`; plugin fake data rolled back with the core's | | Done |

### P2 · Durability (jairus-packages)

Database items are proven through the product, never from this repository: the core ships its
real-service checks as `/verification` suites (`@jairus/db-postgres/verification`,
`@jairus/auth-neon/verification`), and jairus-starter runs them in `pnpm --filter cli test:db` on a
throwaway Neon branch per run (`db.yml`). Items marked **Doing** are complete in code and pass the
fakes and the static checks; they become Done when that run passes (P4-4).

| ID | Item | Refs | Status |
|---|---|---|---|
| P2-1 | Transactional outbox for events and jobs, drained by a scheduled worker with retries and a dead-letter state; payloads carry ids only. The billing reconciliation job (P2-2) runs on it | `jobs-inline-a728`, `jobs-inline-2981` | Open (proven by the starter's `db.yml`) |
| P2-2 | Billing: the organization's billing lock, an upsert, newer-state-only (`observedAt` against `providerStateAt`, a skipped event is `stale`); the ledger keeps the organization and the normalised event. The reconciliation job moves to P2-1 | | Doing (live proof pending) |
| P2-3 | Migration safety: the migration lock, `lock_timeout`, pending migrations by content, an out-of-order migration refused instead of skipped. Concurrent index builds (outside drizzle's per-migration transaction) still open | | Doing (live proof pending) |
| P2-4 | Upstash Redis: `@jairus/rate-limit-upstash` (shared fixed windows; allow or refuse on an outage) and `@jairus/cache-upstash` behind the new `CachePort`; the `redis` env group. `@jairus/app-runtime` chooses them when the group is set | `infra-edb5`, `infra-116b`, `rate-limit-memory-2cb0` (closed); `rate-limit-upstash-f7f2`, `cache-upstash-9b2f` | Done |
| P2-5 | Observability: error reports flushed after the response and tagged with the trace; `MetricsPort` over OpenTelemetry; breakers announce open and close (`onCircuitChange`); jobs count their outcomes; database spans carry the organization and user. The portal is wired | `errors-sentry-8f66` | Done |
| P2-6 | Database connections: one shared pool per URL (`createDb` and `createSystemDb` no longer hold one each), a connection lifetime cap | | Doing (live proof pending) |
| P2-7 | Auth webhook: an unknown signing key is retryable (5xx), never a dropped event; concurrent deliveries share one key refetch | | Done |
| P2-8 | Audit: a contract test of `recordUserAudit` against the real database port; retention for the audit log | | Open (proven by the starter's `db.yml`) |
| P2-9 | The core reads users from its own projection, `app.user_account` (indexed on the normalised email), not from `neon_auth`. Neon Auth sends only `user.created`, so it is kept current by one owner-defined function, `app.sync_user_account(user)`, called by the auth webhook, the sign-in fallback, a name change and staff creation, and by the scheduled worker for every account (P2-1) | moved from P1-6 | Open (proven by the starter's `db.yml`) |

### P3 · The core owns the runtime (jairus-packages)

| ID | Item | Refs | Status |
|---|---|---|---|
| P3-1 | `@jairus/app-runtime`: `createPortalRuntime()` and `createAdminRuntime()`, providers as defaults with overrides (the Upstash limiter and cache when the `redis` group is set, from P2-4), instrumentation in one call; each provider declares its own env group (from P1-11) | | Done: `@jairus/app-runtime`: `createPortalRuntime`, `createAdminRuntime` (every core use case, read port, webhook handler, plugin binding and guard dependency over a default provider per port; any port an override; Upstash limiter and cache when `hasEnv("redis")`), `registerApp` and `requestErrorHandler` (`/instrumentation`), `createAppProxy` (`/proxy`); `appEnvGroups` derives the env groups from the providers in use. The starter's portal and admin run on it (the admin app's first wiring, with tests); `plugin-kit-4484` narrowed to the shells rendering contributed nav (P3-9, P3-10), `admin-e20f` to the audit and cron tests |
| P3-2 | `@jairus/cli`: the database, auth and env commands as a package; a product keeps a five-line entry | | Done: `@jairus/cli`: `main(argv, { branding, plugins, env, io? })` runs every command for the product it is given, over the providers' `/cli` and `/provisioning` building blocks; `runWhenExecuted`; `COMMANDS`, `dispatch`, `composeProduct` for a product's own command. The starter's `apps/cli` is its entry (`src/index.ts`) plus the database verification (`test:db`) |
| P3-3 | Edge helpers: `createProxy({ publicPaths })` with an allow-list of auth routes, `safeRedirect` in `@jairus/guards`, the client IP from the platform's trusted header | `guards-603d` | Done: `createProxy`, `CORE_PUBLIC_PATHS`, `isPublicPath` (`@jairus/auth-neon`); `safeRedirect`, `clientIp` (`@jairus/guards`). Both apps' proxies are `createAppProxy` over `createProxy`; the starter's own `safeRedirect` is gone |
| P3-4 | Plugin wiring: one plugin list, an `api` contribution instead of hand-written binding, plugin rate limits, the env naming convention, `productBoundaries()` lint (plugins and product adapters) | | Done: `api` and `rateLimits` contributions (`bindPlugins(…).api`, `composition.rateLimits`, `PluginApi`); `productBoundaries()` with `PLUGIN_ALLOWED` and `BRANDING_ALLOWED` in `@jairus/tooling`, spread by the starter's root lint; the starter's one list `@product/plugins` (`plugins/index.ts`), read by the portal and the CLI, the admin app with P3-1; the portal's limits take `product.rateLimits`. Variables were already `<PLUGIN_ID>_<NAME>`. A product-adapter zone gets its rules when one exists |
| P3-5 | Contributions: export and erase hooks, schedules, routes and inbound webhooks, pages and slots, per-organization settings, limits; an uninstall path; `businessTable()`; cascade checked by `verify-rls` | `plugins-444c`, `db-postgres-85e2` (closed) | Done: `routes` (public or session, under `/api/plugins/<id>`, the portal's catch-all route), `schedules` (UTC cron → one of the plugin's jobs, the admin's scheduler route every 5 minutes, `bearerMatches` on `CRON_SECRET`), `exportData` (in `exportOrg`); erasure is the `org_id` cascade, now required by `verifyRls`, plus the existing events; plugins act with no user in `context.system` (one organization's system scope); `businessTableSql`; `plugin:uninstall <id> --yes`. Live proof of the cascade check and the uninstall waits for a plugin with tables on a Neon branch (as P2). Pages and slots (`plugins-e40f`) move to P3-9 and P3-10; per-organization settings and limits to P3-6 |
| P3-6 | Entitlements and usage ports; seats enforced; `subscription.changed`; a plugin's per-organization settings and limits (from P3-5) | | Done: `EntitlementsPort` (`planOf`, `limit`, `entitled`) and `UsageRepo` in `@jairus/domain`, `makeEntitlements` in `@jairus/application`; seats enforced on invitation and acceptance (`LimitReachedError`, members plus pending invitations); `subscription.changed` announced after a billing event changes the plan or status; a plugin's `limits` and per-organization `settings` (validated by its schema; owners and admins save) |
| P3-7 | Organization roles defined as data, mapped to the three base roles | | Done: `OrgRoleDef` in `@product/branding`'s `orgRoles` (an id, a label, a base role of admin or member, the plugin actions it grants), `resolveOrgRole` and `canInOrgAs` in `@jairus/domain`, `custom_role` on memberships and invitations; the guards' `requireOrg` and the portal pages' permission flags read them |
| P3-8 | Plugin test harness and conformance, with a fixture plugin exercising every contribution point | | Done: `pluginHarness` and `pluginConformance` in `@jairus/plugin-kit`, over the fakes of `@jairus/testing`, proven on a fixture plugin that uses every contribution point (pages and slot panels included) |
| P3-11 | Before P3-9 and P3-10, so the default screens are built under it. The UI contract, as lint in `productBoundaries()` and `appBoundaries()`: product UI imports only `@jairus/ui` (other component, primitive and icon libraries banned); no selectors into a component's internals (`[&_…]`, `[&>…]`, `data-slot` in product code or CSS); no copied `@jairus/ui` components. The member-space button rule becomes a product option. `@jairus/ui`'s public surface (props, variants, sizes, slots, token names) in its API report, removals only after a deprecation release, a changelog entry for every visual change, and showcase coverage of every public variant and slot | | Done: `ui-contract.mjs` in `@jairus/tooling`: `uiLibraryBan` and `UI_INTERNALS_RULES` in `appBoundaries` and `productBoundaries`, `jairus check` 4 on product CSS; `appBoundaries({ iconOnlySecondaryActions: false })`; `@jairus/ui`'s API report lists its design tokens, theme attributes, custom variants and utilities; the showcase's `surface.pw.ts` fails when an exported component or a `variant` or `size` value is not shown. The starter passes its gate on it |
| P3-9 | `@jairus/portal-pages`: the behaviour behind every portal screen, with no layout of its own (loaders and read ports, server actions, form schemas, permission checks for auth, onboarding, dashboard, members, billing, settings, profile); auth and webhook route handlers; security headers; email verification; `renameOrganization`; plugin page and slot contributions as data the product's shell renders | `portal-1592`, `portal-a45b`, `portal-bce1`, `application-960c`, `auth-neon-7885`, `ui-9388`, `ui-7ded`, `ui-e4e4`, `ui-102a`, `plugin-kit-8fb0`, `plugins-e40f` (page and slot contributions) | Done: `@jairus/portal-pages` (`createPortalPages`): every portal screen's behaviour with no layout of its own: the workspace shell, dashboard, members, billing, settings, the deleted organization, the invitation link, profile, new organization, sign-in, sign-up, email verification (`AuthPort.verifyEmail`, `VerifyEmailForm`) and plugin pages; their actions (behind the guards' limits, pre-checks and admission) and client-safe schemas; the auth, webhook (verified in `@jairus/app-runtime`), plugin, export and organization-switch routes; `securityHeaders`. `renameOrganization` (owner, an existing RLS policy). Plugin page and slot contributions in `@jairus/plugin-kit`, drawn with `@jairus/ui` (now allowed in plugins). The UI contract refuses inline styles, one-off class values and product CSS rules. The starter's portal binds it all; its screens are T-1 |
| P3-10 | `@jairus/admin-pages`: the behaviour behind every admin screen and the Features page, with no layout of its own; admin read ports, resending a set-password link, first-admin email verification, the https check on the set-password URL, the environment marker | `admin-1592`, `admin-7d89`, `admin-89c2`, `application-016e`, `application-b254`, `ui-4c34` | Done: `@jairus/admin-pages` (`createAdminPages`): the console's shell (the staff member, the screens and plugin items their permissions open, the environment, production warning-toned through `WorkspaceSwitcher`'s `tone`) and every screen's data behind its permission, denied without it (overview, subscribers, one subscriber through the audited `viewSubscriber`, staff with `staff.list()`, roles, permissions, features, audit, system with `systemStatus()`, profile); its writes through their use cases (sign-in and password, staff with `resendStaffPasswordLink`, suspension, roles, permissions, plan overrides, switches) and client-safe schemas; a set-password link only to an https page (`requireSecureLink`); the auth and cron routes behind the scheduler's bearer; plugin pages and panels in the console (`pages.admin`, `slots.admin`). The starter's admin binds it all, with maintenance and reconciliation scheduled daily; its screens are T-1. The first admin's email verification waits for an unverified first admin (`admin-pages-91ac`) |

### S · Showcase (jairus-sandbox)

The showcase previews `@jairus/ui` and holds the Portal and Admin mock-ups, with sample data and no server: the design the starter's screens are built from. It never runs the page packages; their behaviour is proven in their own tests and used by the starter (T-1).

| ID | Item | Refs | Status |
|---|---|---|---|
| S-0 | One page (`index.html`) switching Portal, Admin and Components views, with one toolbar (device, palette, mode, radius, density, mobile mode), a Spec notes layer and the Jairus sample brand; built only from `@jairus/ui` | | Done |
| S-2 | Pixel-baseline visual regression, generated in CI | `design-d7b9` | Open |
| S-3 | Publish the design system to a Claude Design project (optional) | `ui-c483` | Open |

### T · Starter adoption (jairus-starter)

| ID | Item | Refs | Status |
|---|---|---|---|
| T-1 | The apps run on `@jairus/app-runtime`, `@jairus/portal-pages`, `@jairus/admin-pages` and `@jairus/cli`; the hand-written wiring, CLI and edge files go; the default layouts and screens ship as product code built only from `@jairus/ui`, under the UI contract (P3-11): the showcase's Portal and Admin views ported as they are, a bootstrap a product team replaces from its own wireframes | | Done: the apps run on `@jairus/app-runtime` (the hand-written wiring, auth, observability and redirect files are gone); the CLI runs on `@jairus/cli` (its commands, dispatcher and composition are gone). The portal's screens are built on `@jairus/portal-pages`: sign-in, sign-up, email verification, password reset, the invitation link, a new organization, the deleted organization, and the member space (the shell with the brand, organization switcher and plugin nav; dashboard, members, billing, settings, profile; plugin pages and panels). The console's screens are built on `@jairus/admin-pages`: sign-in and passwords, and the console (the shell with the environment marker and the permission-filtered nav; overview, subscribers and one subscriber, staff, roles, permissions, features, audit log, system setup, profile; plugin pages and panels; access denied without a screen's permission). Not yet in the screens, for want of a read or action in the core: a member's own password change, search and filters on the members and subscribers lists, a member's suspension state on the subscriber page, staff name changes, and the command menu (`ui-102a`). Not yet proven against a live database |
| T-2 | The create-next-app leftovers: favicons and the apps' `tsconfig.json` | | Open |
| T-3 | Tests: portal branch coverage back to the 90% gate; every `brand.logo` path exists; branding's palette ids equal `@jairus/ui`'s catalog | `branding-e50b`, `branding-f64a` | Doing: portal coverage meets the gate (100%: its branching wiring moved into the core) and the starter's `pnpm gate` passes; every `brand.logo` path is checked by the portal's `public-assets.test.ts`; the palette-id check is open |
| T-4 | Deploy workflows: a Neon branch per preview, migrate then deploy then the post-deploy migration step, environment values per target | | Open |
| T-5 | The smoke harness: the real apps on a throwaway Neon branch, its browser suite and CI workflow | `guards-7dda`, `email-resend-fe71`, `rate-limit-memory-9a47` | Open |

### P4 · Release and live services

| ID | Item | Refs | Status |
|---|---|---|---|
| P4-1 | The hosted registry (decision above); the starter's CI installs from it | `config-0a39` | Open |
| P4-2 | Release workflow: Changesets end to end, one changelog, publish with provenance | | Open |
| P4-3 | A compatibility matrix (Node, Next.js, React, TypeScript per version) checked by `jairus check`; an upgrade codemod runner | | Open |
| P4-4 | The starter's `db.yml` runs on GitHub (a remote, the Neon secrets and a development parent branch): `db:setup`, the core's verification suites and `auth:setup` on a throwaway branch, on every core upgrade. The core's own `test:db` and `test:neon` are gone: the suites ship as `/verification` entry points | `cli-c7aa` | Open |
| P4-5 | Nightly suites against vendor sandboxes: Stripe, Resend, Sentry, live Neon Auth | `billing-stripe-bd70`, `-4c19`, `-37f7`, `email-resend-94f3`, `-021c`, `-91f9`, `errors-sentry-ca33`, `auth-neon-78d5`, `auth-neon-bd4a` | Open |
| P4-6 | End to end on a deployed preview: Neon-signed webhooks and branded auth emails, Google sign-in, the cross-app isolation matrix, the first admin's set-password link, the mobile layers on real phones | `auth-neon-4c4f`, `email-resend-8061`, `auth-neon-ad20`, `guards-fdc1`, `cli-2995`, `ui-e3cc` | Open |
| P4-7 | The first publish: a product installs the core from the hosted registry and passes `jairus check` | | Open |

### Repositories

| Item | Status |
|---|---|
| Commit and push the current state of each repository, then set up remotes and CI secrets | Open |
| Rotate the Resend API key that once sat in an uncommitted `.env.example` | Open |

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
| `admin-04ba` | `pnpm audit`: a high advisory in a lint-time dependency (`braces`), with no patch yet | Re-check regularly |

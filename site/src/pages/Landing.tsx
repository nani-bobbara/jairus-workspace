// The landing page: the gateway to jairus. Every word is written here by hand and changes rarely: it
// says what jairus is and points to the public repositories, whose READMEs are the reference. It reads
// nothing from the repositories, so nothing on it can go stale between deploys.
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@hey-jairus/ui"
import { BRAND } from "../brand"
import { CopyCommand, Section, SiteFooter, SiteHeader } from "../components/Chrome"
import { HexIcon, type Glyph } from "../components/HexIcon"
import { Inline } from "../components/Inline"
import type { PageFrame } from "./Document"

const PRINCIPLES: { glyph: Glyph; title: string; body: string }[] = [
  {
    glyph: "core",
    title: "The rules know no vendor",
    body: "`@hey-jairus/domain` depends on nothing. Rules take `now` as an argument and return a `Result`; nothing in the middle imports Next.js, Postgres or Stripe.",
  },
  {
    glyph: "plug",
    title: "Every vendor sits behind a port",
    body: "Database, auth, billing, email, storage, cache and rate limits are interfaces in the domain. Each provider package implements one, for one vendor, with timeout, retry and a circuit breaker.",
  },
  {
    glyph: "check",
    title: "Swap by proof",
    body: "A replacement adapter passes the same conformance suite as the one it replaces, and the runtime takes it as an override.",
  },
  {
    glyph: "plus",
    title: "Features plug in, the core stays closed",
    body: "Your product's own domain is a plugin with its own rules, use cases and adapters: the same hexagon, one ring further out.",
  },
]

const PROBLEMS: [string, string][] = [
  [
    "Each new product re-solves auth, tenancy and billing",
    "The core ships them as use cases that re-check permission, then write and audit in one transaction, over Postgres with row-level security forced on every business table.",
  ],
  [
    "A forked template starts to rot the day you copy it",
    "The core stays closed. A product pins one published version in `jairus.json`; an upgrade is `jairus use <version>`, not a merge, and `jairus check` refuses patches of `@hey-jairus/*`.",
  ],
  [
    "AI coding tools drift without a structure to follow",
    "The plugin gives every tool the same commands, approval gates and state files. Skills talk, scripts decide and write, pages only show.",
  ],
  [
    "Secrets end up in chats, commits and screenshots",
    "Values arrive by pipe into gitignored env files, pages hold names only, and git hooks scan every commit.",
  ],
]

const REPOS: { glyph: Glyph; name: string; title: string; open: boolean; body: string; href?: string }[] = [
  {
    glyph: "core",
    name: "@hey-jairus/*",
    title: "Platform core",
    open: false,
    body: "The domain and its ports, use cases, edge guards, provider adapters, the app runtime, the design system and the CLI. Products install it at one pinned version and never patch it.",
  },
  {
    glyph: "stack",
    name: "jairus-starter",
    title: "Product starter",
    open: true,
    body: "A customer portal, an admin console and an operations CLI wired to the core in a handful of files, plus branding, plugins and Neon services as code.",
    href: BRAND.repos.starter,
  },
  {
    glyph: "term",
    name: "jairus-plugin",
    title: "Control plane",
    open: true,
    body: "`doctor`, `init`, `board`, `ship` and a live dashboard, in the AI coding tool you already use.",
    href: BRAND.repos.plugin,
  },
  {
    glyph: "box",
    name: "jairus-workspace",
    title: "Workspace",
    open: true,
    body: "Where work on jairus itself starts: the scripts that clone and check the repositories, the roadmap and this site.",
    href: BRAND.repos.workspace,
  },
]

const STEPS: { glyph: Glyph; cmd: string; body: string; gate: string }[] = [
  { glyph: "check", cmd: "doctor", body: "Checks this machine and this tool, then prints a verdict and the next step.", gate: "Changes nothing" },
  { glyph: "plus", cmd: "init", body: "A short interview, `INTENT.md`, the `.jairus/` scaffold and MCP config.", gate: "Gate F1" },
  { glyph: "stack", cmd: "board", body: "Turns the intent into ordered cards: bootstrap, environment, branding, then features.", gate: "Gate 2" },
  { glyph: "bolt", cmd: "ship", body: "Runs the next card: copies the starter, proves the build, creates the Neon project with you.", gate: "Gates per card" },
  { glyph: "eye", cmd: "dashboard", body: "A live status page, rebuilt after every state write. No server.", gate: "Read only" },
]

export function Landing({ frame }: { frame: PageFrame }) {
  const { palette } = frame
  return (
    <>
      <SiteHeader />
      <main id="main">
        {/* The hero renders @hey-jairus/ui in its dark tokens on the light theme's primary: one brand, both themes. */}
        <section className="hero dark" data-palette={palette}>
          <svg className="hero-backdrop" viewBox="0 0 600 600" aria-hidden="true">
            <path d="M300 20 542.5 160v280L300 580 57.5 440V160Z" />
            <path d="M300 120 455.9 210v180L300 480 144.1 390V210Z" />
            <path d="M300 220 369.3 260v80L300 380 230.7 340v-80Z" />
          </svg>
          <div className="wrap">
            <div className="hero-copy">
              <p className="hero-kicker">
                <strong>jairus</strong> · preview
              </p>
              <h1>Build micro-SaaS around a hexagonal core you never patch</h1>
              <p className="hero-lede">
                A platform core built on ports and adapters, a product starter with a portal, an admin console and an operations CLI, and a control plane that
                drives the build from your AI coding tool. Your product lives at the edge; sign-in, organisations, roles, billing, audit and row-level security
                already sit in the middle.
              </p>
              <div className="hero-ctas">
                <Button asChild size="lg">
                  <a href="#how">Get started</a>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <a href="#ideology">See the hexagon</a>
                </Button>
                <Button asChild size="lg" variant="ghost">
                  <a href={BRAND.repos.workspace}>View on GitHub</a>
                </Button>
              </div>
              <CopyCommand label="One command, in any supported AI tool" command="npx jairus@latest init" />
            </div>
          </div>
        </section>

        <Section id="ideology">
          <div className="split">
            <div>
              <h2>Ports and adapters, all the way out</h2>
              <p className="intro">
                jairus follows hexagonal architecture as Alistair Cockburn described it: the application in the middle talks to the world only through ports, and
                every technology is an adapter that plugs into one. Nothing in the middle knows which vendor is on the other side.
              </p>
              <div className="scale">
                <span>
                  <b>Core</b> domain → ports → providers
                </span>
                <span>
                  <b>Product</b> plugin rules → use cases → adapters
                </span>
              </div>
            </div>
            <div className="principles">
              {PRINCIPLES.map((p) => (
                <div key={p.title}>
                  <HexIcon glyph={p.glyph} />
                  <h3>{p.title}</h3>
                  <p>
                    <Inline text={p.body} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Section>

        <Section id="why" tone="muted">
          <h2>Every micro-SaaS rebuilds the same foundation. jairus makes it a dependency.</h2>
          <p className="intro">Sign-in, organisations, roles, plans and webhooks, audit, tenant isolation: none of it is the product, and all of it has to be right.</p>
          <div className="problems">
            {PROBLEMS.map(([q, a]) => (
              <div key={q}>
                <p className="problem">{q}</p>
                <p>
                  <Inline text={a} />
                </p>
              </div>
            ))}
          </div>
        </Section>

        <Section id="components">
          <h2>What ships in jairus</h2>
          <p className="intro">A closed core and three open repositories. The plugin copies the starter into every new product; the starter installs the core.</p>
          <div className="cards">
            {REPOS.map((r) => (
              <Card key={r.name} className="repo-card">
                <CardHeader>
                  <HexIcon glyph={r.glyph} />
                  <CardTitle>{r.title}</CardTitle>
                  <CardDescription>
                    <code>{r.name}</code>
                    <Badge variant="outline">{r.open ? "Open source" : "Closed, installed as packages"}</Badge>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p>
                    <Inline text={r.body} />
                  </p>
                  {r.href ? (
                    <Button asChild variant="link" className="card-link">
                      <a href={r.href}>Repository</a>
                    </Button>
                  ) : null}
                </CardContent>
              </Card>
            ))}
          </div>
        </Section>

        <Section id="how" tone="muted">
          <h2>How a product gets built</h2>
          <p className="intro">You work in your AI tool. The plugin keeps the plan in files, stops at gates for your approval, and never asks you to paste a secret.</p>
          <ol className="steps">
            {STEPS.map((s) => (
              <li key={s.cmd}>
                <HexIcon glyph={s.glyph} />
                <code className="step-cmd">{s.cmd}</code>
                <p>
                  <Inline text={s.body} />
                </p>
                <span className="step-gate">{s.gate}</span>
              </li>
            ))}
          </ol>
          <CopyCommand label="Start here" command="npx jairus@latest doctor" />
        </Section>

        <Section id="community">
          <div className="split">
            <div>
              <h2>Built in the open</h2>
              <p className="intro">
                The starter, the plugin and the workspace are open to contributions. Each repository's README says how it is laid out and how to make a change;
                the workspace README is where to start.
              </p>
              <div className="hero-ctas">
                <Button asChild>
                  <a href={BRAND.repos.workspace}>Open the workspace</a>
                </Button>
                <Button asChild variant="outline">
                  <a href={BRAND.repos.plugin}>Open the plugin</a>
                </Button>
              </div>
            </div>
            <CopyCommand label="Work on jairus: clone the repositories side by side" command={"git clone " + BRAND.repos.workspace + ".git\ncd jairus-workspace\n./scripts/bootstrap.sh"} />
          </div>
        </Section>
      </main>
      <SiteFooter palette={palette} />
    </>
  )
}

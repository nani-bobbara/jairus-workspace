// The frame of the page: the header and the footer. The header leaves two fixed-size slots the
// browser fills (client.tsx): the theme switch (ThemeIsland) and the phone menu (SiteMenu). Both need
// script anyway, so the server leaves them empty instead of hydrating, and no generated id can
// mismatch. The islands live in their own files so the browser loads only what each one uses.
import { Button } from "@hey-jairus/ui"
import type { ReactNode } from "react"
import { BRAND } from "../brand"
import { LogoMark, Wordmark } from "./Logo"
import { NAV_LINKS } from "./SiteMenu"

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Wordmark href="./" />
        <nav aria-label="Site" className="site-nav">
          {NAV_LINKS.map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="site-actions">
          <div data-island="theme-toggle" className="island-slot" />
          <div data-island="site-menu" className="island-slot site-menu-slot" />
          <Button asChild variant="outline" size="sm">
            <a href={BRAND.repos.workspace}>GitHub</a>
          </Button>
        </div>
      </div>
    </header>
  )
}

export function SiteFooter({ palette }: { palette: string }) {
  return (
    <footer className="site-footer dark" data-palette={palette}>
      <div className="wrap">
        <div className="footer-brand">
          <a href="./" className="wordmark wordmark-light" aria-label="jairus home">
            <LogoMark />
            <span>jairus</span>
          </a>
          <p>{BRAND.tagline}: a closed core in the middle, your product at the edge.</p>
        </div>
        <div className="footer-cols">
          <FooterCol title="Project" links={[["Why jairus", "#why"], ["What ships", "#components"], ["The hexagon", "#ideology"]]} />
          <FooterCol
            title="Repositories"
            links={[["Workspace", BRAND.repos.workspace], ["Starter", BRAND.repos.starter], ["Plugin", BRAND.repos.plugin]]}
          />
          <FooterCol title="Community" links={[["Contribute", "#community"], ["GitHub", BRAND.repos.workspace]]} />
        </div>
      </div>
    </footer>
  )
}

function FooterCol({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div>
      <h2>{title}</h2>
      {links.map(([label, href]) => (
        <a key={label} href={href}>
          {label}
        </a>
      ))}
    </div>
  )
}

/** A command with a Copy button (client.tsx wires the button; without script it is still selectable). */
export function CopyCommand({ label, command }: { label?: string; command: string }) {
  return (
    <div className="copy-command">
      {label ? <p className="copy-label">{label}</p> : null}
      <div className="copy-body">
        <pre>
          <code>{command}</code>
        </pre>
        <Button type="button" variant="secondary" size="sm" data-copy={command}>
          Copy
        </Button>
      </div>
    </div>
  )
}

export function Section({ id, tone, children }: { id?: string; tone?: "plain" | "muted"; children: ReactNode }) {
  return (
    <section id={id} className={tone === "muted" ? "band band-muted" : "band"}>
      <div className="wrap">{children}</div>
    </section>
  )
}

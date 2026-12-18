// The HTML shell of every page, set up the way @hey-jairus/ui asks an app to be: the palette on <html>,
// ThemeColorMeta and ThemeScript in <head> (no dark-mode flash), the stylesheet the build compiled.
import { ThemeColorMeta, ThemeScript } from "@hey-jairus/ui"
import type { ReactNode } from "react"
import { BRAND, FONTS } from "../brand"

export interface PageFrame {
  root: string
  title: string
  description: string
  palette: string
  colors: { light: string; dark: string }
}

export function Document({ frame, children }: { frame: PageFrame; children: ReactNode }) {
  const { root, title, description, palette, colors } = frame
  return (
    <html lang="en" data-palette={palette} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:site_name" content={BRAND.name} />
        <ThemeColorMeta colors={colors} />
        <ThemeScript />
        <link rel="icon" href={`${root}favicon.svg`} type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={FONTS} />
        <link rel="stylesheet" href={`${root}assets/site.css`} />
        {/* A module: deferred like defer, and able to load its chunks with import(). */}
        <script type="module" src={`${root}assets/site.js`} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  )
}

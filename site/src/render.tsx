// The server entry: turns the landing page into finished HTML. build.ts bundles this with esbuild (one
// React, like the showcase) and calls renderSite(); nothing here runs in the browser.
import { renderToStaticMarkup } from "react-dom/server"
import { NavigationProvider } from "@hey-jairus/ui"
import type { ComponentProps } from "react"
import { BRAND } from "./brand"
import { Document, type PageFrame } from "./pages/Document"
import { Landing } from "./pages/Landing"

export interface RenderOptions {
  palette: string
  colors: { light: string; dark: string }
}

/** Links stay plain anchors: the site has no router. */
const Link = (props: ComponentProps<"a"> & { href: string }) => <a {...props} />

export function renderSite(options: RenderOptions): { path: string; html: string }[] {
  const frame: PageFrame = {
    root: "./",
    title: `${BRAND.name}: ${BRAND.tagline.toLowerCase()}`,
    description: BRAND.description,
    ...options,
  }
  const body = renderToStaticMarkup(
    <NavigationProvider link={Link} usePathname={() => "/"}>
      <Landing frame={frame} />
    </NavigationProvider>,
  )
  const shell = renderToStaticMarkup(
    <Document frame={frame}>
      <div id="__body" />
    </Document>,
  )
  return [{ path: "index.html", html: `<!doctype html>\n${shell.replace('<div id="__body"></div>', () => body)}\n` }]
}

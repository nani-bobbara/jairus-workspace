// The jairus mark: an outer hexagon (the core's boundary), an inner hexagon (the domain) and one
// port on the right edge, in the signature colour. The same geometry is the favicon (build.ts).
export const LOGO_PATHS = {
  outer: "M16 2 28.1 9v14L16 30 3.9 23V9Z",
  inner: "M16 10.5 20.8 13.25v5.5L16 21.5l-4.8-2.75v-5.5Z",
  port: { cx: 28.1, cy: 16, r: 3.2 },
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className ?? "logo-mark"}>
      <path d={LOGO_PATHS.outer} className="logo-outer" />
      <path d={LOGO_PATHS.inner} className="logo-inner" />
      <circle {...LOGO_PATHS.port} className="logo-port" />
    </svg>
  )
}

export function Wordmark({ href }: { href: string }) {
  return (
    <a href={href} className="wordmark" aria-label="jairus home">
      <LogoMark />
      <span>jairus</span>
    </a>
  )
}

/** The favicon: the same mark with fixed colours (a favicon cannot read the page's tokens). */
export const faviconSvg = (primary: string, signature: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="${LOGO_PATHS.outer}" fill="${primary}"/><path d="${LOGO_PATHS.inner}" fill="#fff"/><circle cx="${LOGO_PATHS.port.cx}" cy="${LOGO_PATHS.port.cy}" r="${LOGO_PATHS.port.r}" fill="${signature}"/></svg>`

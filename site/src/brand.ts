// The site's own identity: data only, like a product's branding. Colours come from this seed through
// @hey-jairus/ui's palette generator (the same ladder and contrast rules every product gets); nothing on
// the site writes a raw colour. Change the brand here, never in CSS.
import type { BrandSeedInput } from "@hey-jairus/ui/theme"

/** The GitHub organisation that owns the public repositories (and, through the @hey-jairus scope, the
 *  core's packages). The one place the site names it. */
export const GITHUB_OWNER = "hey-jairus"
const GITHUB = `https://github.com/${GITHUB_OWNER}`

export const BRAND = {
  name: "jairus",
  tagline: "The hexagonal workspace for micro-SaaS",
  description:
    "A closed platform core built on ports and adapters, a product starter and an AI-tool control plane: build micro-SaaS products on Next.js and Neon without patching the core.",
  /** The public repositories. jairus-packages (the core) and jairus-sandbox are private, so the site
   *  never links them. */
  repos: {
    workspace: `${GITHUB}/jairus-workspace`,
    starter: `${GITHUB}/jairus-starter`,
    plugin: `${GITHUB}/jairus-plugin`,
  },
}

/** Ultramarine primary, coral signature (the focus ring and the port markers), blue-tinted neutrals.
 *  Checked by brandPaletteCss at build time: a seed that needs a contrast repair is refused. */
export const SEED: BrandSeedInput = {
  primary: { h: 266, c: 0.23, light: 0.46, dark: 0.74, darkC: 0.15 },
  accent: { h: 36, c: 0.16, light: 0.56, dark: 0.76 },
  neutral: { h: 266, c: 0.008 },
  neutralDark: { h: 266, c: 0.02 },
  darkDepth: -0.01,
  chartHue: 266,
  typeface: {
    sans: '"Inter", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
    heading: '"Sora", "Inter", ui-sans-serif, system-ui, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
  },
  radius: "0.625rem",
}

/** Used only if the seed is ever refused, so a brand typo never blocks a docs update. */
export const FALLBACK_PALETTE = "midnight-indigo"

export const FONTS =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700&family=JetBrains+Mono:wght@400;500&display=swap"

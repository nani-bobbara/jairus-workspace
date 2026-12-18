// Small hexagon badges with a line glyph inside: the site's icon language. The "core" glyph is the
// only filled one, in the signature colour, like the logo's port.
const GLYPHS = {
  core: "M20 14 27 18v8l-7 4-7-4v-8Z",
  stack: "M12 17h16M12 22h16M12 27h10",
  plug: "M16 13v5M24 13v5M13 18h14v4a7 7 0 0 1-14 0ZM20 29v4",
  box: "M12 18l8-4 8 4v8l-8 4-8-4ZM12 18l8 4 8-4M20 22v8",
  grid: "M13 15h6v6h-6ZM21 15h6v6h-6ZM13 23h6v6h-6ZM21 23h6v6h-6Z",
  check: "M13 22l5 5 9-10",
  plus: "M20 15v14M13 22h14",
  term: "M13 17l5 5-5 5M21 28h7",
  eye: "M11 22c3-5 6-7 9-7s6 2 9 7c-3 5-6 7-9 7s-6-2-9-7ZM20 25a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  cog: "M20 18a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM20 12v4M20 28v4M11 22h4M25 22h4",
  bolt: "M22 13l-7 10h5l-2 8 7-10h-5Z",
} as const

export type Glyph = keyof typeof GLYPHS

/** The hexagon every icon sits in (viewBox 0 0 40 44): PackageIcon draws its glyphs in the same frame. */
export const HEX_FRAME = "M20 2 37.3 12v20L20 42 2.7 32V12Z"

export function HexIcon({ glyph }: { glyph: Glyph }) {
  return (
    <svg viewBox="0 0 40 44" aria-hidden="true" className="hex-icon">
      <path className="hex-icon-frame" d={HEX_FRAME} />
      <path className={glyph === "core" ? "hex-icon-core" : "hex-icon-glyph"} d={GLYPHS[glyph]} />
    </svg>
  )
}

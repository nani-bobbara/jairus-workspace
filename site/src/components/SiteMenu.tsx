// The site's sections (the header nav, Chrome.tsx) and the phone menu island, which client.tsx loads
// with import() only when the screen is narrow enough to show it.
import { Button, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@hey-jairus/ui"
import { Menu } from "lucide-react"
import { BRAND } from "../brand"

/** The landing page's sections, for the header nav and the phone menu alike. */
export const NAV_LINKS = [
  { href: "#ideology", label: "Architecture" },
  { href: "#components", label: "What ships" },
  { href: "#how", label: "Get started" },
  { href: "#community", label: "Contribute" },
]

/** The phone menu island: @hey-jairus/ui's DropdownMenu behind a ghost icon Button. Phones only (site.css),
 *  where the header has no room for the nav; client.tsx mounts it into its slot, like the theme switch. */
export function MenuIsland() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Menu">
          <Menu aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {NAV_LINKS.map((l) => (
          <DropdownMenuItem key={l.href} asChild>
            <a href={l.href}>{l.label}</a>
          </DropdownMenuItem>
        ))}
        <DropdownMenuItem asChild>
          <a href={BRAND.repos.workspace}>GitHub</a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

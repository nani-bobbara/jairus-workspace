// The browser entry (assets/site.js, an ES module): the theme switch island and small behaviours on
// server-rendered markup. The phone menu is a chunk, loaded with import() only on narrow screens.
import { createRoot } from "react-dom/client"
import { ThemeIsland } from "./components/ThemeIsland"

// The theme switch: @hey-jairus/ui's ThemeToggle, rendered into its slot.
for (const slot of document.querySelectorAll<HTMLElement>('[data-island="theme-toggle"]')) {
  createRoot(slot).render(<ThemeIsland />)
}

// The phone menu: the header's nav as @hey-jairus/ui's DropdownMenu, where the nav has no room (site.css
// shows its slot up to 720px). Loaded the first time the screen is that narrow.
const narrow = window.matchMedia("(max-width: 720px)")
let menuMounted = false
const mountMenu = async () => {
  if (menuMounted || !narrow.matches) return
  menuMounted = true
  const { MenuIsland } = await import("./components/SiteMenu")
  for (const slot of document.querySelectorAll<HTMLElement>('[data-island="site-menu"]')) {
    createRoot(slot).render(<MenuIsland />)
  }
}
void mountMenu()
narrow.addEventListener("change", () => void mountMenu())

// Copy buttons next to commands.
document.addEventListener("click", async (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>("[data-copy]")
  if (!button) return
  const label = button.textContent
  try {
    await navigator.clipboard.writeText(button.dataset.copy ?? "")
    button.textContent = "Copied"
  } catch {
    button.textContent = "Select to copy"
  }
  setTimeout(() => (button.textContent = label), 1600)
})

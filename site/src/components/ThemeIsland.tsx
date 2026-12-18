// The theme island, on every page's first load (client.tsx), so it imports nothing but the switch.
import { ThemeToggle, TooltipProvider } from "@hey-jairus/ui"

/** The theme island: @hey-jairus/ui's own theme switch (light → dark → system). */
export const ThemeIsland = () => (
  <TooltipProvider>
    <ThemeToggle />
  </TooltipProvider>
)

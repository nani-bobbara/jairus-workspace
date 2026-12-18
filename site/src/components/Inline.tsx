// Text from the repositories keeps its `code` spans: render them as <code>, everything else as text.
// Never dangerouslySetInnerHTML: README text is data, not markup.
import { Fragment } from "react"

export function Inline({ text }: { text: string | null | undefined }) {
  if (!text) return null
  return (
    <>
      {text.split(/(`[^`]+`)/).map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? <code key={i}>{part.slice(1, -1)}</code> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  )
}

export type Box = { left: number; top: number; right: number; bottom: number }

/** Share of the screen width a text column ends before, past it the text spans the screen. */
const columnShare = 0.6

export function clearZone(screen: Box, text: Box): Box {
  if (text.right <= screen.left + (screen.right - screen.left) * columnShare) {
    return { ...screen, left: text.right }
  }
  return { ...screen, bottom: Math.min(screen.bottom, text.top) }
}

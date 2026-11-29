import type { Box } from '~/widgets/stage/clear-zone'

export type Layout = { screen: Box; text: Box }

/** Stage pixels: the screen between the pill and the bar, and the captions where they rest once snapped. */
export function restingLayout(stage: HTMLElement, articles: HTMLElement[]): Layout {
  const frame = stage.getBoundingClientRect()
  const item = articles[0]?.parentElement
  if (!item) {
    const whole = { left: 0, top: 0, right: frame.width, bottom: frame.height }
    return { screen: whole, text: { ...whole, top: frame.height } }
  }
  const style = getComputedStyle(item)
  const screen = {
    left: 0,
    top: parseFloat(style.paddingTop),
    right: frame.width,
    bottom: frame.height - parseFloat(style.paddingBottom),
  }
  return { screen, text: articles.map((article) => resting(article, frame)).reduce(union) }
}

function resting(article: HTMLElement, frame: DOMRect): Box {
  const box = article.getBoundingClientRect()
  const item = article.parentElement?.getBoundingClientRect() ?? box
  return { left: box.left - frame.left, top: box.top - item.top, right: box.right - frame.left, bottom: box.bottom - item.top }
}

function union(a: Box, b: Box): Box {
  return { left: Math.min(a.left, b.left), top: Math.min(a.top, b.top), right: Math.max(a.right, b.right), bottom: Math.max(a.bottom, b.bottom) }
}

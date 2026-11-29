import json from './looks.json'

export type StepName = 'coupe' | 'couleur' | 'balayage' | 'brillance' | 'ongles' | 'esthetique'

export type Shape = {
  turns: number
  radius: number
  length: number
  wave: number
  waves: number
  spread: number
  frizz: number
  cut: number
}

export type Hair = { root: string; tip: string; balayage: number }

export type Look = {
  step: StepName
  alt: string
  tone: [number, number, number]
  gloss: number
  shape: Shape
  hair: Hair
}

type Colour = [number, number, number]

export type Blend = {
  tone: Colour
  gloss: number
  shape: Shape
  hair: { root: Colour; tip: Colour; balayage: number }
}

export function looks(): Look[] {
  return json as Look[]
}

export function blendLooks(from: Look, to: Look, amount: number): Blend {
  const share = Math.min(1, Math.max(0, amount))
  return {
    tone: mixColours(from.tone, to.tone, share),
    gloss: mix(from.gloss, to.gloss, share),
    shape: mixShapes(from.shape, to.shape, share),
    hair: {
      root: mixColours(linear(from.hair.root), linear(to.hair.root), share),
      tip: mixColours(linear(from.hair.tip), linear(to.hair.tip), share),
      balayage: mix(from.hair.balayage, to.hair.balayage, share),
    },
  }
}

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

function mixColours(from: Colour, to: Colour, share: number): Colour {
  return [mix(from[0], to[0], share), mix(from[1], to[1], share), mix(from[2], to[2], share)]
}

function mixShapes(from: Shape, to: Shape, share: number): Shape {
  const names = Object.keys(from) as (keyof Shape)[]
  return Object.fromEntries(names.map((name) => [name, mix(from[name], to[name], share)])) as Shape
}

function linear(hex: string): Colour {
  const value = parseInt(hex.slice(1), 16)
  return [channel(value >> 16), channel((value >> 8) & 255), channel(value & 255)]
}

function channel(byte: number): number {
  const srgb = byte / 255
  if (srgb <= 0.04045) {
    return srgb / 12.92
  }
  return ((srgb + 0.055) / 1.055) ** 2.4
}

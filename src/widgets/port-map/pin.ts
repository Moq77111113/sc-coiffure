import { CanvasTexture, SRGBColorSpace, Sprite, SpriteMaterial } from 'three'
import { logomarkPaths, logomarkSize } from '~/widgets/logomark/logomark-paths'

const ink = '#1a1412'
const cream = '#efe8df'
const peach = '#e8c7ae'

/** Sprite scale without size attenuation: the pin keeps its screen size from the bay to the salon. */
const height = 0.12

export function createPin(): Sprite {
  const canvas = Object.assign(document.createElement('canvas'), { width: 160, height: 360 })
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  draw(canvas)
  const pin = new Sprite(new SpriteMaterial({ map: texture, sizeAttenuation: false, depthTest: false, transparent: true }))
  pin.center.set(0.5, 0)
  pin.scale.set((height * 160) / 360, height, 1)
  pin.renderOrder = 10
  return pin
}

function draw(canvas: HTMLCanvasElement): void {
  const context = canvas.getContext('2d')
  if (!context) {
    console.warn('port map: pin not drawn, no 2d context')
    return
  }
  context.clearRect(0, 0, canvas.width, canvas.height)
  drawFoot(context)
  drawStick(context)
  drawDisc(context)
}

function drawFoot(context: CanvasRenderingContext2D): void {
  context.beginPath()
  context.ellipse(80, 348, 26, 9, 0, 0, Math.PI * 2)
  context.fillStyle = 'rgb(26 20 18 / 0.35)'
  context.fill()
}

function drawStick(context: CanvasRenderingContext2D): void {
  context.beginPath()
  context.moveTo(74, 130)
  context.lineTo(86, 130)
  context.lineTo(80, 350)
  context.closePath()
  context.fillStyle = ink
  context.strokeStyle = cream
  context.lineWidth = 4
  context.stroke()
  context.fill()
}

function drawDisc(context: CanvasRenderingContext2D): void {
  context.beginPath()
  context.arc(80, 78, 70, 0, Math.PI * 2)
  context.fillStyle = cream
  context.fill()
  context.beginPath()
  context.arc(80, 78, 62, 0, Math.PI * 2)
  context.fillStyle = peach
  context.fill()
  drawMonogram(context)
}

function drawMonogram(context: CanvasRenderingContext2D): void {
  const scale = 116 / logomarkSize.height
  context.save()
  context.translate(80 - (logomarkSize.width * scale) / 2, 78 - (logomarkSize.height * scale) / 2)
  context.scale(scale * 0.1, -scale * 0.1)
  context.translate(0, -logomarkSize.height * 10)
  context.fillStyle = ink
  for (const path of logomarkPaths) {
    context.fill(new Path2D(path))
  }
  context.restore()
}

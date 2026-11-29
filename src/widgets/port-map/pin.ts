import { CanvasTexture, SRGBColorSpace, Sprite, SpriteMaterial } from 'three'

const ink = '#1a1412'
const cream = '#efe8df'
const font = 'italic 500 58px "Fraunces Variable", Georgia, serif'

/** Sprite scale without size attenuation: the pin keeps its screen size from the bay to the salon. */
const height = 0.085

export function createPin(): Sprite {
  const canvas = Object.assign(document.createElement('canvas'), { width: 128, height: 320 })
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  draw(canvas)
  void document.fonts.load(font).then(() => {
    draw(canvas)
    texture.needsUpdate = true
  })
  const pin = new Sprite(new SpriteMaterial({ map: texture, sizeAttenuation: false, depthTest: false, transparent: true }))
  pin.center.set(0.5, 0)
  pin.scale.set(height * 0.4, height, 1)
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
  drawStick(context)
  drawDisc(context)
}

function drawStick(context: CanvasRenderingContext2D): void {
  context.beginPath()
  context.moveTo(60, 110)
  context.lineTo(68, 110)
  context.lineTo(64, 318)
  context.closePath()
  context.fillStyle = ink
  context.strokeStyle = cream
  context.lineWidth = 3
  context.stroke()
  context.fill()
}

function drawDisc(context: CanvasRenderingContext2D): void {
  context.beginPath()
  context.arc(64, 64, 56, 0, Math.PI * 2)
  context.fillStyle = cream
  context.fill()
  context.lineWidth = 6
  context.strokeStyle = ink
  context.stroke()
  context.fillStyle = ink
  context.font = font
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  context.fillText('SC', 62, 68)
}

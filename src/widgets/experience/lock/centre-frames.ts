import type { Shape } from '~/entities/look/look'

type Vector = [number, number, number]

const probe = 0.004

export function centreFrames(shape: Shape, segments: number, time: number, out: Float32Array): void {
  const rows = segments + 1
  let up: Vector = [0, 0, 1]
  for (let step = 0; step <= segments; step++) {
    const along = step / segments
    const centre = centreAt(shape, along, time)
    const tangent = tangentAt(shape, along, time, centre)
    const binormal = normalize(cross(tangent, up))
    const normal = normalize(cross(binormal, tangent))
    up = normal
    out.set([...centre, 1], step * 4)
    out.set([...normal, 1], (rows + step) * 4)
    out.set([...binormal, 1], (2 * rows + step) * 4)
  }
}

function centreAt(shape: Shape, along: number, time: number): Vector {
  const angle = along * shape.turns * Math.PI * 2 + time * 0.2
  const radius = shape.radius * (1 - 0.3 * along)
  const sway = Math.sin(along * shape.waves * Math.PI * 2 + time * 0.8) * shape.wave
  return [Math.cos(angle) * radius + sway, shape.length / 2 - along * shape.length, Math.sin(angle) * radius]
}

function tangentAt(shape: Shape, along: number, time: number, centre: Vector): Vector {
  if (along >= 1) {
    return normalize(minus(centre, centreAt(shape, along - probe, time)))
  }
  return normalize(minus(centreAt(shape, Math.min(1, along + probe), time), centre))
}

function minus(a: Vector, b: Vector): Vector {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
}

function cross(a: Vector, b: Vector): Vector {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
}

function normalize(vector: Vector): Vector {
  const length = Math.hypot(...vector) || 1
  return [vector[0] / length, vector[1] / length, vector[2] / length]
}

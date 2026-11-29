import { readFile, writeFile } from 'node:fs/promises'

const HALF_SIDE = 900
const EARTH_RADIUS = 6371000
const MIN_STEP = 0.5
const TOLERANCE = 1
const MIN_AREA = 25
const MIN_HEIGHT = 3
const MAX_HEIGHT = 80
const LEVEL_HEIGHT = 3.2
const DEFAULT_HEIGHT = 9
const OVERPASS = 'https://overpass-api.de/api/interpreter'
const AGENT = 'sc-coiffure-site-build/1.0 (one-off port map extraction)'
const RETRY_PAUSE = 30000
const OUTPUT = new URL('../../src/entities/port/buildings.json', import.meta.url)
const SALON = new URL('../../src/entities/salon/salon.json', import.meta.url)

const { geo } = JSON.parse(await readFile(SALON, 'utf8'))
const metresPerDegree = (EARTH_RADIUS * Math.PI) / 180
const metre = (value) => Math.round(value)
const round = (value) => Math.round(value * 10) / 10

function project({ lat, lon }) {
  const x = (lon - geo.lon) * Math.cos((geo.lat * Math.PI) / 180) * metresPerDegree
  const y = (lat - geo.lat) * metresPerDegree
  return [x, y]
}

function bbox() {
  const south = geo.lat - HALF_SIDE / metresPerDegree
  const north = geo.lat + HALF_SIDE / metresPerDegree
  const lonSpan = HALF_SIDE / (metresPerDegree * Math.cos((geo.lat * Math.PI) / 180))
  return `${south},${geo.lon - lonSpan},${north},${geo.lon + lonSpan}`
}

async function ask() {
  const box = bbox()
  const body = `[out:json][timeout:60];(way["building"](${box});way["natural"="coastline"](${box});way["natural"="water"](${box}););out geom;`
  return fetch(OVERPASS, {
    method: 'POST',
    headers: { 'User-Agent': AGENT, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ data: body }),
  })
}

async function query() {
  let response = await ask()
  if (!response.ok) {
    console.error(`overpass ${response.status}, retrying`)
    await new Promise((resume) => setTimeout(resume, RETRY_PAUSE))
    response = await ask()
  }
  if (!response.ok) throw new Error(`overpass ${response.status}`)
  return (await response.json()).elements
}

function simplify(points) {
  const kept = []
  for (const point of points) {
    const last = kept.at(-1)
    if (!last || Math.hypot(point[0] - last[0], point[1] - last[1]) >= MIN_STEP) kept.push(point)
  }
  return kept
}

function offset(point, from, to) {
  const dx = to[0] - from[0]
  const dy = to[1] - from[1]
  const length = Math.hypot(dx, dy) || 1
  return Math.abs(dy * (point[0] - from[0]) - dx * (point[1] - from[1])) / length
}

function straighten(points) {
  if (points.length < 3) return points
  const from = points[0]
  const to = points.at(-1)
  let farthest = 0
  let index = 0
  for (let i = 1; i < points.length - 1; i++) {
    const distance = offset(points[i], from, to)
    if (distance > farthest) (farthest = distance), (index = i)
  }
  if (farthest <= TOLERANCE) return [from, to]
  return [...straighten(points.slice(0, index + 1)).slice(0, -1), ...straighten(points.slice(index))]
}

function distance(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1])
}

function farthestIndex(ring) {
  let farthest = 0
  ring.forEach((point, i) => {
    if (distance(point, ring[0]) > distance(ring[farthest], ring[0])) farthest = i
  })
  return farthest
}

function straightenRing(ring) {
  const split = farthestIndex(ring)
  const first = straighten(ring.slice(0, split + 1))
  const second = straighten([...ring.slice(split), ring[0]])
  return [...first.slice(0, -1), ...second.slice(0, -1)]
}

function area(ring) {
  const next = (i) => ring[(i + 1) % ring.length]
  const twice = ring.reduce((sum, [x, y], i) => sum + x * next(i)[1] - next(i)[0] * y, 0)
  return Math.abs(twice) / 2
}

function grid(points) {
  return points
    .map(([x, y]) => [metre(x), metre(y)])
    .filter((point, i, all) => i === 0 || point[0] !== all[i - 1][0] || point[1] !== all[i - 1][1])
}

function height(tags) {
  const tagged = parseFloat(tags.height)
  if (tagged > 0) return tagged
  const levels = parseFloat(tags['building:levels'])
  if (levels > 0) return levels * LEVEL_HEIGHT
  return DEFAULT_HEIGHT
}

function inside([x, y]) {
  return Math.abs(x) <= HALF_SIDE && Math.abs(y) <= HALF_SIDE
}

function centroid(ring) {
  const sum = ring.reduce((total, point) => [total[0] + point[0], total[1] + point[1]], [0, 0])
  return [sum[0] / ring.length, sum[1] / ring.length]
}

function crossing(from, to) {
  const found = []
  for (const axis of [0, 1]) {
    for (const edge of [-HALF_SIDE, HALF_SIDE]) {
      const t = (edge - from[axis]) / (to[axis] - from[axis])
      if (!(t > 0 && t < 1)) continue
      const point = [from[0] + t * (to[0] - from[0]), from[1] + t * (to[1] - from[1])]
      point[axis] = edge
      if (inside(point)) found.push({ t, point })
    }
  }
  return found.sort((a, b) => a.t - b.t).map(({ point }) => point)
}

function clip(line) {
  const runs = []
  let run = []
  line.forEach((point, i) => {
    if (i > 0) {
      for (const edge of crossing(line[i - 1], point)) {
        if (run.length) (run.push(edge), runs.push(run), (run = []))
        else run.push(edge)
      }
    }
    if (inside(point)) run.push(point)
  })
  if (run.length) runs.push(run)
  return runs.filter((kept) => kept.length > 1)
}

function perimeter([x, y]) {
  if (y === HALF_SIDE) return x + HALF_SIDE
  if (x === HALF_SIDE) return 2 * HALF_SIDE + (HALF_SIDE - y)
  if (y === -HALF_SIDE) return 4 * HALF_SIDE + (HALF_SIDE - x)
  return 6 * HALF_SIDE + (y + HALF_SIDE)
}

function corner(at) {
  const corners = [[HALF_SIDE, HALF_SIDE], [HALF_SIDE, -HALF_SIDE], [-HALF_SIDE, -HALF_SIDE], [-HALF_SIDE, HALF_SIDE]]
  return { at: at * 2 * HALF_SIDE, point: corners[at - 1] }
}

function ahead(from, to) {
  const full = 8 * HALF_SIDE
  return (perimeter(to) - perimeter(from) + full) % full
}

function clockwise(from, to) {
  const full = 8 * HALF_SIDE
  const length = ahead(from, to)
  return [1, 2, 3, 4]
    .map(corner)
    .map(({ at, point }) => ({ step: (at - perimeter(from) + full) % full, point }))
    .filter(({ step }) => step > 0 && step < length)
    .sort((a, b) => a.step - b.step)
    .map(({ point }) => point)
}

function sea(runs) {
  const ring = []
  let current = runs[0]
  for (;;) {
    ring.push(...current)
    const exit = current.at(-1)
    const next = runs.reduce((best, run) => (ahead(exit, run[0]) < ahead(exit, best[0]) ? run : best))
    ring.push(...clockwise(exit, next[0]))
    if (next === runs[0]) return ring
    current = next
  }
}

function join(ways) {
  const chains = ways.map((way) => ({ first: way.nodes[0], last: way.nodes.at(-1), points: way.points }))
  for (let merged = true; merged; ) {
    merged = false
    for (const chain of chains) {
      const next = chains.find((other) => other !== chain && other.first === chain.last)
      if (!next) continue
      chain.points = [...chain.points, ...next.points.slice(1)]
      chain.last = next.last
      chains.splice(chains.indexOf(next), 1)
      merged = true
      break
    }
  }
  return chains.map((chain) => chain.points)
}

const elements = await query()
const footprints = []
const coastlines = []
const water = []
let clamped = 0

for (const way of elements) {
  const points = way.geometry.map(project)
  if (way.tags.natural === 'coastline') {
    coastlines.push({ nodes: way.nodes, points })
    continue
  }
  const ring = simplify(points).slice(0, -1)
  if (way.tags.natural === 'water') {
    water.push(grid(straightenRing(ring)))
    continue
  }
  if (ring.length < 3 || area(ring) < MIN_AREA) continue
  const wanted = height(way.tags)
  const bounded = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, wanted))
  if (bounded !== wanted) clamped += 1
  const kept = grid(straightenRing(ring))
  if (kept.length >= 3 && inside(centroid(kept))) footprints.push({ ring: kept, height: round(bounded) })
}

const runs = join(coastlines).flatMap(clip)
if (runs.length) water.push(grid(straighten(sea(runs))))

const output = { footprints, water, bounds: { size: HALF_SIDE } }
await writeFile(OUTPUT, JSON.stringify(output))
console.log(`footprints ${footprints.length}, water rings ${water.length}, clamped ${clamped}`)

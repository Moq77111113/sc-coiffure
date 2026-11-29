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
const OUTPUT = new URL('../../src/entities/port/buildings.json', import.meta.url)
const SALON = new URL('../../src/entities/salon/salon.json', import.meta.url)

const { geo } = JSON.parse(await readFile(SALON, 'utf8'))
const metresPerDegree = (EARTH_RADIUS * Math.PI) / 180
const round = (value) => Math.round(value * 10) / 10
const metre = (value) => Math.round(value)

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

async function query() {
  const box = bbox()
  const body = `[out:json][timeout:60];(way["building"](${box});way["natural"="coastline"](${box}););out geom;`
  for (const attempt of [1, 2]) {
    const response = await fetch(OVERPASS, {
      method: 'POST',
      headers: { 'User-Agent': AGENT, 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ data: body }),
    })
    if (response.ok) return (await response.json()).elements
    console.error(`overpass ${response.status} (attempt ${attempt})`)
    if (attempt === 2) throw new Error(`overpass ${response.status}`)
    await new Promise((resume) => setTimeout(resume, 30000))
  }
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

function straightenRing(ring) {
  const start = ring[0]
  let split = 0
  ring.forEach((point, i) => {
    if (Math.hypot(point[0] - start[0], point[1] - start[1]) > Math.hypot(ring[split][0] - start[0], ring[split][1] - start[1])) split = i
  })
  const first = straighten(ring.slice(0, split + 1))
  const second = straighten([...ring.slice(split), start])
  return [...first.slice(0, -1), ...second.slice(0, -1)]
}

function area(ring) {
  const twice = ring.reduce((sum, [x, y], i) => sum + x * ring[(i + 1) % ring.length][1] - ring[(i + 1) % ring.length][0] * y, 0)
  return Math.abs(twice) / 2
}

function grid(points) {
  return points.map(([x, y]) => [metre(x), metre(y)]).filter((point, i, all) => i === 0 || point[0] !== all[i - 1][0] || point[1] !== all[i - 1][1])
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

function clip(line) {
  const runs = []
  let run = []
  for (const point of line) {
    if (inside(point)) run.push(point)
    else if (run.length) (runs.push(run), (run = []))
  }
  if (run.length) runs.push(run)
  return runs.filter((kept) => kept.length > 1)
}

const elements = await query()
const footprints = []
const coast = []
let clamped = 0

for (const way of elements) {
  const points = simplify(way.geometry.map(project))
  if (way.tags.natural === 'coastline') {
    coast.push(...clip(points).map((line) => grid(straighten(line))))
    continue
  }
  if (points.length < 4 || area(points) < MIN_AREA) continue
  const ring = grid(straightenRing(points.slice(0, -1)))
  if (ring.length < 3) continue
  const wanted = height(way.tags)
  const bounded = Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, wanted))
  if (bounded !== wanted) clamped += 1
  footprints.push({ ring, height: round(bounded) })
}

const output = { footprints, coast, bounds: { size: HALF_SIDE } }
await writeFile(OUTPUT, JSON.stringify(output))
console.log(`footprints ${footprints.length}, coast lines ${coast.length}, clamped ${clamped}`)

/* -------------------------------------------------------------------------- */
/* 2D Raycasted Volumetric Light & Architectural Shadow Engine                */
/* -------------------------------------------------------------------------- */

export const LIGHT_TEMPS = [
  {
    id: 'daylight',
    label: '5600K',
    core: 'rgba(232, 247, 255, 0.56)',
    mid: 'rgba(176, 224, 248, 0.24)',
    far: 'rgba(92, 168, 212, 0.06)',
    rim: 'rgba(244, 251, 255, 0.92)',
    dot: '#e6f7ff',
    glow: 'rgba(168, 228, 255, 0.75)',
  },
  {
    id: 'tungsten',
    label: '3200K',
    core: 'rgba(255, 232, 198, 0.56)',
    mid: 'rgba(246, 186, 122, 0.24)',
    far: 'rgba(180, 108, 56, 0.06)',
    rim: 'rgba(255, 242, 220, 0.92)',
    dot: '#ffe8c6',
    glow: 'rgba(255, 198, 132, 0.72)',
  },
  {
    id: 'cyan',
    label: 'CYAN',
    core: 'rgba(178, 246, 255, 0.56)',
    mid: 'rgba(72, 212, 236, 0.24)',
    far: 'rgba(22, 118, 148, 0.06)',
    rim: 'rgba(198, 250, 255, 0.94)',
    dot: '#9eefff',
    glow: 'rgba(110, 234, 255, 0.8)',
  },
]

function makeRect(cx, cy, w, h, angle = 0) {
  const hw = w * 0.5
  const hh = h * 0.5
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const raw = [
    [-hw, -hh],
    [hw, -hh],
    [hw, hh],
    [-hw, hh],
  ]
  return raw.map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c])
}

function makePolyCircle(cx, cy, r, sides = 12) {
  const pts = []
  for (let i = 0; i < sides; i += 1) {
    const a = (i / sides) * Math.PI * 2
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
  }
  return pts
}

/* -------------------------------------------------------------------------- */
/* Architectural Floorplans (normalized [-1..1] space)                        */
/* -------------------------------------------------------------------------- */

function buildVaultPlan() {
  const polys = []
  // 4 monumental corner masonry piers
  const corners = [
    [-0.78, -0.58],
    [0.78, -0.58],
    [-0.78, 0.58],
    [0.78, 0.58],
  ]
  corners.forEach(([x, y]) => {
    polys.push(makeRect(x, y, 0.22, 0.22))
  })

  // Rhythmic colonnade piers along top & bottom with narrow daylight slits
  ;[-0.36, 0, 0.36].forEach((x) => {
    polys.push(makeRect(x, -0.62, 0.14, 0.1))
    polys.push(makeRect(x, 0.62, 0.14, 0.1))
  })
  // Left & right courtyard baffle walls
  ;[-0.2, 0.2].forEach((y) => {
    polys.push(makeRect(-0.82, y, 0.1, 0.18))
    polys.push(makeRect(0.82, y, 0.1, 0.18))
  })

  // Inner 42-degree solar louver fins flanking the central lightwell void
  const tilt = (42 * Math.PI) / 180
  ;[-0.36, -0.18, 0.18, 0.36].forEach((x) => {
    polys.push(makeRect(x, -0.24, 0.14, 0.032, tilt))
  })

  // Central courtyard monolith columns (hollow void at exact center)
  ;[
    [-0.22, 0.24],
    [0.22, 0.24],
  ].forEach(([x, y]) => {
    polys.push(makePolyCircle(x, y, 0.055, 8))
  })

  // Anodized signage rail blade
  polys.push(makeRect(0.46, 0.26, 0.24, 0.036, 0))

  return {
    polys,
    // Callout marker coordinates in normalized space
    markers: [
      { x: -0.32, y: -0.34, idealLight: [-0.08, -0.42] }, // A1 Solar Aperture 42°
      { x: 0.0, y: 0.04, idealLight: [0.0, 0.02] }, // A2 Central Void 28.5m
      { x: 0.5, y: 0.34, idealLight: [0.58, 0.14] }, // A3 Anodized Signage Rail
    ],
    // Gentle resting sun arc when untouched
    idleCenter: [0.0, -0.02],
    idleRx: 0.56,
    idleRy: 0.38,
  }
}

function buildPulsePlan() {
  const polys = []
  // 84HP Eurorack top & bottom enclosure rails
  polys.push(makeRect(-0.56, -0.64, 0.68, 0.055))
  polys.push(makeRect(0.56, -0.64, 0.68, 0.055))
  polys.push(makeRect(-0.56, 0.64, 0.68, 0.055))
  polys.push(makeRect(0.56, 0.64, 0.68, 0.055))

  // OLED screen bezel walls (upper left)
  polys.push(makeRect(-0.62, -0.34, 0.44, 0.04))
  polys.push(makeRect(-0.62, -0.08, 0.44, 0.04))

  // Center DSP divider rib
  polys.push(makeRect(0.08, -0.22, 0.045, 0.34))
  polys.push(makeRect(0.08, 0.28, 0.045, 0.3))

  // Stepped Attenuator rotary knobs (machined cylinders casting radial fans)
  polys.push(makePolyCircle(-0.66, 0.26, 0.115, 14))
  polys.push(makePolyCircle(-0.28, 0.26, 0.115, 14))
  polys.push(makePolyCircle(-0.47, 0.48, 0.068, 12))

  // 3x4 CV / Gate Patch Matrix micro-jacks (right side)
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const x = 0.32 + col * 0.2
      const y = -0.32 + row * 0.3
      polys.push(makePolyCircle(x, y, 0.046, 8))
    }
  }

  return {
    polys,
    markers: [
      { x: -0.62, y: -0.21, idealLight: [-0.26, -0.22] }, // P1 OLED Readout 120Hz
      { x: -0.47, y: 0.28, idealLight: [-0.47, 0.06] }, // P2 Stepped Attenuators
      { x: 0.62, y: 0.02, idealLight: [0.42, -0.14] }, // P3 CV / Gate Patch Matrix
    ],
    idleCenter: [0.02, 0.0],
    idleRx: 0.64,
    idleRy: 0.36,
  }
}

function buildHorizonPlan() {
  const polys = []
  const tilt = (-6.2 * Math.PI) / 180

  // Central plumb structural shear core
  polys.push(makeRect(0.0, 0.0, 0.22, 0.26, 0))

  // Inclined 6.2-degree curtain-wall mullion fins (north & south rows)
  ;[-0.84, -0.56, -0.28, 0.28, 0.56, 0.84].forEach((x) => {
    polys.push(makeRect(x, -0.52 + x * 0.11, 0.042, 0.22, tilt))
    polys.push(makeRect(x, 0.52 + x * 0.11, 0.042, 0.22, tilt))
  })

  // Cantilevered harbor wind-baffle blades
  polys.push(makeRect(-0.56, -0.06, 0.26, 0.055, tilt))
  polys.push(makeRect(0.56, 0.06, 0.26, 0.055, tilt))

  // Crown parapet anchor blocks
  polys.push(makeRect(-0.98, 0.0, 0.08, 0.36, tilt))
  polys.push(makeRect(0.98, 0.0, 0.08, 0.36, tilt))

  return {
    polys,
    markers: [
      { x: 0.68, y: -0.24, idealLight: [0.42, -0.24] }, // F1 Crown Parapet +138m
      { x: 0.0, y: 0.28, idealLight: [0.22, 0.26] }, // F2 6.2° Cantilever Axis
      { x: -0.56, y: 0.28, idealLight: [-0.42, 0.18] }, // F3 Mullion Pitch 1,500mm
    ],
    idleCenter: [0.0, 0.0],
    idleRx: 0.68,
    idleRy: 0.32,
  }
}

const PLAN_BUILDERS = [buildVaultPlan, buildPulsePlan, buildHorizonPlan]

/* -------------------------------------------------------------------------- */
/* Geometry Transform & Raycast Math                                          */
/* -------------------------------------------------------------------------- */

export function buildSceneGeometry(planIndex, width, height) {
  const builder = PLAN_BUILDERS[planIndex] ?? PLAN_BUILDERS[0]
  const raw = builder()
  const narrow = width < 860
  const scale = Math.min(width * (narrow ? 0.44 : 0.41), height * (narrow ? 0.32 : 0.37))
  const cx = width * 0.5
  const cy = height * (narrow ? 0.48 : 0.505)

  const toScreen = (x, y) => [cx + x * scale, cy + y * scale]

  const polygons = raw.polys.map((poly) => poly.map(([x, y]) => toScreen(x, y)))
  const segments = []
  const endpoints = []

  // Viewport boundary segments
  const pad = 2
  const bounds = [
    [-pad, -pad],
    [width + pad, -pad],
    [width + pad, height + pad],
    [-pad, height + pad],
  ]
  for (let i = 0; i < 4; i += 1) {
    const a = bounds[i]
    const b = bounds[(i + 1) % 4]
    segments.push([a[0], a[1], b[0], b[1], -1])
    endpoints.push(a)
  }

  // Obstacle segments + endpoints
  polygons.forEach((poly, pIdx) => {
    for (let i = 0; i < poly.length; i += 1) {
      const a = poly[i]
      const b = poly[(i + 1) % poly.length]
      segments.push([a[0], a[1], b[0], b[1], pIdx])
      endpoints.push(a)
    }
  })

  const markers = raw.markers.map((m) => {
    const [x, y] = toScreen(m.x, m.y)
    const [lx, ly] = toScreen(m.idealLight[0], m.idealLight[1])
    return { x, y, idealX: lx, idealY: ly }
  })

  return {
    cx,
    cy,
    scale,
    polygons,
    segments,
    endpoints,
    markers,
    idle: {
      cx: cx + raw.idleCenter[0] * scale,
      cy: cy + raw.idleCenter[1] * scale,
      rx: raw.idleRx * scale,
      ry: raw.idleRy * scale,
    },
  }
}

function pointInPolygon(px, py, poly) {
  let inside = false
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const xi = poly[i][0]
    const yi = poly[i][1]
    const xj = poly[j][0]
    const yj = poly[j][1]
    const intersect = yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi + 1e-9) + xi
    if (intersect) inside = !inside
  }
  return inside
}

// Push a light point outside any solid obstacle so beams never black out
export function clampLightOutside(lx, ly, polygons) {
  for (let p = 0; p < polygons.length; p += 1) {
    const poly = polygons[p]
    if (!pointInPolygon(lx, ly, poly)) continue
    let bestX = lx
    let bestY = ly
    let bestDistSq = Infinity
    for (let i = 0; i < poly.length; i += 1) {
      const a = poly[i]
      const b = poly[(i + 1) % poly.length]
      const abx = b[0] - a[0]
      const aby = b[1] - a[1]
      const lenSq = abx * abx + aby * aby || 1
      const t = Math.max(0, Math.min(1, ((lx - a[0]) * abx + (ly - a[1]) * aby) / lenSq))
      const projX = a[0] + abx * t
      const projY = a[1] + aby * t
      const dx = lx - projX
      const dy = ly - projY
      const dSq = dx * dx + dy * dy
      if (dSq < bestDistSq) {
        bestDistSq = dSq
        const len = Math.sqrt(lenSq)
        // Outward normal (polygons are clockwise in screen space -> left normal)
        const nx = aby / len
        const ny = -abx / len
        bestX = projX + nx * 3.5
        bestY = projY + ny * 3.5
      }
    }
    return [bestX, bestY]
  }
  return [lx, ly]
}

// Exact analytical 2D ray-segment visibility polygon
export function computeVisibility(ox, oy, segments, endpoints) {
  const hits = []
  const eps = 0.00018

  for (let i = 0; i < endpoints.length; i += 1) {
    const baseAngle = Math.atan2(endpoints[i][1] - oy, endpoints[i][0] - ox)
    for (let k = -1; k <= 1; k += 1) {
      const angle = baseAngle + k * eps
      const dx = Math.cos(angle)
      const dy = Math.sin(angle)
      let minT = Infinity

      for (let s = 0; s < segments.length; s += 1) {
        const seg = segments[s]
        const ax = seg[0]
        const ay = seg[1]
        const sx = seg[2] - ax
        const sy = seg[3] - ay
        const denom = dx * sy - dy * sx
        if (denom > -1e-9 && denom < 1e-9) continue
        const qx = ax - ox
        const qy = ay - oy
        const t = (qx * sy - qy * sx) / denom
        if (t < 0 || t >= minT) continue
        const u = (qx * dy - qy * dx) / denom
        if (u >= -1e-6 && u <= 1 + 1e-6) {
          minT = t
        }
      }

      if (minT < Infinity) {
        hits.push([ox + dx * minT, oy + dy * minT, angle])
      }
    }
  }

  hits.sort((a, b) => a[2] - b[2])
  return hits
}

// Fast unobstructed line-of-sight check between two points (for marker ignition + lit edges)
export function hasLineOfSight(x1, y1, x2, y2, segments, ignorePoly = -2) {
  const dx = x2 - x1
  const dy = y2 - y1
  for (let s = 4; s < segments.length; s += 1) {
    const seg = segments[s]
    if (seg[4] === ignorePoly) continue
    const ax = seg[0]
    const ay = seg[1]
    const sx = seg[2] - ax
    const sy = seg[3] - ay
    const denom = dx * sy - dy * sx
    if (denom > -1e-9 && denom < 1e-9) continue
    const qx = ax - x1
    const qy = ay - y1
    const t = (qx * sy - qy * sx) / denom
    if (t <= 0.015 || t >= 0.985) continue
    const u = (qx * dy - qy * dx) / denom
    if (u >= 0 && u <= 1) return false
  }
  return true
}

/**
 * A simplified plan of the Laniado paediatric ER for the map page.
 *
 * Drawn from Hagit's hand sketch, with the proportions taken from the floor
 * plans (rotated so the entrance is on top). Only a schema: the raw floor
 * plans are not part of the repo or the site. Units are the plan's own
 * (viewBox 1650 × 1600); the room names are in src/data/parent/map.json
 * (`plan.labels`), or the name of the map area the room belongs to.
 */
export type PlanKind = 'main' | 'special' | 'wc' | 'staff' | 'other'

export interface PlanBox {
  x: number
  y: number
  w: number
  h: number
}

export interface PlanRoom extends PlanBox {
  kind: PlanKind
  /** key in `plan.labels`; without it the room shows its area's name, or no name */
  label?: string
  /** the map area (src/data/map.ts) a tap on the room opens */
  area?: string
}

export const PLAN_VIEW = { w: 1650, h: 1600 }

export const planRooms: PlanRoom[] = [
  { x: 140, y: 60, w: 410, h: 290, kind: 'other', label: 'clinics' },
  { x: 550, y: 60, w: 270, h: 180, kind: 'other', label: 'stay' },
  { x: 680, y: 265, w: 145, h: 95, kind: 'wc', area: 'restroom' },
  { x: 20, y: 480, w: 320, h: 180, kind: 'main', label: 'clinicsWaiting', area: 'outside' },
  { x: 425, y: 500, w: 260, h: 145, kind: 'staff' },
  { x: 425, y: 645, w: 260, h: 145, kind: 'other', label: 'elevators' },
  { x: 690, y: 500, w: 140, h: 290, kind: 'other', label: 'stairs' },
  { x: 840, y: 630, w: 135, h: 145, kind: 'main', area: 'waiting' },
  { x: 1110, y: 630, w: 170, h: 145, kind: 'main', area: 'doctor' },
  { x: 1290, y: 630, w: 200, h: 145, kind: 'staff' },
  { x: 425, y: 890, w: 260, h: 205, kind: 'wc', area: 'restroom' },
  { x: 690, y: 870, w: 155, h: 225, kind: 'main', label: 'treatment1', area: 'treatment' },
  { x: 845, y: 870, w: 165, h: 150, kind: 'main', area: 'triage' },
  { x: 690, y: 1210, w: 145, h: 200, kind: 'main', label: 'treatment2', area: 'treatment' },
  { x: 835, y: 1210, w: 175, h: 200, kind: 'main', label: 'shock', area: 'treatment' },
  { x: 1230, y: 870, w: 140, h: 236, kind: 'staff' },
  { x: 1379, y: 870, w: 127, h: 236, kind: 'staff' },
  { x: 1515, y: 857, w: 96, h: 372, kind: 'staff', label: 'store' },
  { x: 1112, y: 1242, w: 122, h: 223, kind: 'special', area: 'quiet-room' },
  { x: 1248, y: 1198, w: 56, h: 70, kind: 'wc', area: 'restroom' },
  { x: 1304, y: 1194, w: 123, h: 83, kind: 'staff' },
  { x: 1296, y: 1299, w: 175, h: 166, kind: 'staff' },
  { x: 1471, y: 1242, w: 131, h: 223, kind: 'main', label: 'cast', area: 'treatment' },
]

/** corridors and halls */
export const planFloor: PlanBox[] = [
  // the whole ER behind the hall: what is not a room is a corridor
  { x: 690, y: 630, w: 940, h: 860 },
  { x: 340, y: 480, w: 85, h: 1010 },
  // the clinics' side, by the floor plan: the corridor in front of the offices,
  // the open waiting space by the clinics' desk, and the open space 022
  { x: 20, y: 340, w: 670, h: 140 },
  { x: 20, y: 660, w: 320, h: 120 },
  { x: 425, y: 1095, w: 265, h: 395 },
  { x: 300, y: 1485, w: 1330, h: 80 },
  { x: 1112, y: 870, w: 118, h: 236 },
  { x: 975, y: 630, w: 135, h: 150 },
  { x: 820, y: 775, w: 795, h: 95 },
  { x: 1010, y: 870, w: 102, h: 610 },
  { x: 690, y: 1095, w: 422, h: 115 },
  { x: 1112, y: 1106, w: 503, h: 88 },
  { x: 690, y: 360, w: 140, h: 140 },
  { x: 340, y: 480, w: 85, h: 620 },
  { x: 425, y: 790, w: 395, h: 100 },
]

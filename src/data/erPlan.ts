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

/** the drawing starts at y = top: nothing of ours is above it */
export const PLAN_VIEW = { top: 230, w: 1650, h: 1370 }

export const planRooms: PlanRoom[] = [
  // snapped to the floor plan's walls: rooms that touch share one edge,
  // and walls that continue each other sit on one line
  { x: 690, y: 270, w: 140, h: 85, kind: 'wc', area: 'restroom' },
  { x: 20, y: 385, w: 320, h: 170, kind: 'main', label: 'clinicsWaiting', area: 'outside' },
  // the clinics along the corridor's other side (Hagit's sketch)
  { x: 20, y: 780, w: 320, h: 220, kind: 'other', label: 'preAnesthesia' },
  { x: 20, y: 1000, w: 320, h: 485, kind: 'other', label: 'clinics' },
  { x: 425, y: 500, w: 260, h: 145, kind: 'staff' },
  { x: 425, y: 645, w: 260, h: 145, kind: 'other', label: 'elevators' },
  { x: 685, y: 500, w: 145, h: 290, kind: 'other', label: 'stairs' },
  { x: 830, y: 640, w: 145, h: 150, kind: 'main', area: 'waiting' },
  { x: 1110, y: 640, w: 175, h: 150, kind: 'main', area: 'doctor' },
  { x: 1285, y: 640, w: 205, h: 150, kind: 'staff', label: 'headNurse' },
  { x: 425, y: 870, w: 260, h: 210, kind: 'wc', area: 'restroom' },
  { x: 685, y: 870, w: 165, h: 210, kind: 'main', label: 'treatment1', area: 'treatment' },
  { x: 850, y: 870, w: 165, h: 150, kind: 'main', area: 'triage' },
  { x: 1230, y: 870, w: 145, h: 235, kind: 'staff', label: 'manager' },
  { x: 1375, y: 870, w: 135, h: 235, kind: 'staff' },
  { x: 1510, y: 870, w: 100, h: 360, kind: 'staff', label: 'store' },
  { x: 425, y: 1180, w: 260, h: 210, kind: 'staff' },
  { x: 685, y: 1180, w: 155, h: 210, kind: 'main', label: 'treatment2', area: 'treatment' },
  { x: 840, y: 1180, w: 175, h: 210, kind: 'main', label: 'shock', area: 'treatment' },
  { x: 1110, y: 1240, w: 150, h: 225, kind: 'special', area: 'quiet-room' },
  { x: 1260, y: 1195, w: 40, h: 75, kind: 'wc', area: 'restroom' },
  { x: 1300, y: 1195, w: 130, h: 75, kind: 'staff' },
  { x: 1260, y: 1270, w: 210, h: 195, kind: 'staff' },
  { x: 1470, y: 1230, w: 140, h: 235, kind: 'main', label: 'cast', area: 'treatment' },
]

/** corridors and halls */
export const planFloor: PlanBox[] = [
  { x: 20, y: 340, w: 670, h: 160 },
  { x: 690, y: 355, w: 140, h: 145 },
  { x: 20, y: 570, w: 320, h: 210 },
  { x: 340, y: 480, w: 85, h: 1005 },
  { x: 830, y: 640, w: 780, h: 150 },
  { x: 425, y: 790, w: 1185, h: 695 },
  { x: 340, y: 1485, w: 1270, h: 80 },
]

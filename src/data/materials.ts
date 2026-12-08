export interface Material { name: string; density: number; restitution: number; breakSpeed?: number } // restitution and breakSpeed (m/s on concrete) are indicative
export const materials: Material[] = [
  { name: 'Plomb', density: 11340, restitution: 0.2 }, { name: 'Acier', density: 7850, restitution: 0.6 },
  { name: 'Aluminium', density: 2700, restitution: 0.5 }, { name: 'Verre', density: 2500, restitution: 0.7, breakSpeed: 3 },
  { name: 'Plastique PVC', density: 1400, restitution: 0.5 }, { name: 'Chêne', density: 700, restitution: 0.5 },
  { name: 'Polystyrène', density: 30, restitution: 0.3 },
]
// Ground: f scales the bounce, cushion scales the speed a fragile object can survive.
export const SURFACES = [
  { name: 'Béton', f: 1, cushion: 1, color: '#94a3b8' }, { name: 'Parquet', f: 0.8, cushion: 1.3, color: '#b08968' },
  { name: 'Herbe / terre', f: 0.3, cushion: 3, color: '#4d7c0f' }, { name: 'Sable', f: 0.02, cushion: 5, color: '#e9c46a' }, { name: 'Boue / argile', f: 0, cushion: 6, color: '#78543a' },
]
export const eFor = (m: number, s: number) => Math.round(Math.min(0.95, materials[m].restitution * SURFACES[s].f) * 20) / 20

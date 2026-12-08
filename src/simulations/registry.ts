import type { ComponentType } from 'react'
import PhysicsSimulation from './PhysicsSimulation'
import Pendulum from './Pendulum'
import BakingSoda from './BakingSoda'
import CabbagePH from './CabbagePH'
import DensityColumn from './DensityColumn'
import OnionCells from './OnionCells'
import PotatoOsmosis from './PotatoOsmosis'
import SeedGermination from './SeedGermination'
// Key = experiment id from data/experiments.ts. To add a simulation: create the component and register it here.
export const sims: Record<string, ComponentType> = {
  'free-fall': PhysicsSimulation, 'pendulum': Pendulum, 'baking-soda-volcano': BakingSoda, 'cabbage-ph': CabbagePH,
  'density-column': DensityColumn, 'onion-cells': OnionCells, 'potato-osmosis': PotatoOsmosis, 'seed-germination': SeedGermination,
}

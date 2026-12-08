import { useSearchParams } from 'react-router-dom'
import { experiments } from '../data/experiments'
import { sims } from '../simulations/registry'
import LabRoom from '../components/LabRoom'
const ELS: Record<string, string[]> = { 'free-fall': ['Pb', 'Fe', 'Al', 'Si', 'O'], pendulum: ['Fe'], 'baking-soda-volcano': ['Na', 'H', 'C', 'O'], 'cabbage-ph': ['H', 'O'], 'density-column': ['H', 'C', 'O'], 'onion-cells': ['I'], 'potato-osmosis': ['Na', 'Cl'], 'seed-germination': ['O', 'N'] }
export default function Laboratory() {
  const [sp, setSp] = useSearchParams()
  const q = sp.get('exp') ?? ''
  const id = q in sims ? q : 'free-fall'
  const exp = experiments.find(e => e.id === id)!
  const Sim = sims[id]
  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold text-deep">Laboratoire virtuel</h1>
        <div className="mt-2 flex flex-wrap gap-2">
          {experiments.filter(e => e.id in sims).map(e => (
            <button key={e.id} onClick={() => setSp({ exp: e.id })} className={`rounded-full px-3 py-1 text-sm border ${e.id === id ? 'bg-deep text-white border-deep' : 'bg-white border-slate-300 hover:bg-slate-100'}`}>{e.name}</button>))}
        </div></div>
      <p className="text-slate-600">{exp.description}</p>
      <LabRoom highlight={ELS[id] ?? []}><Sim key={id} /></LabRoom>
      <details className="rounded-xl bg-white border border-slate-200 p-4">
        <summary className="cursor-pointer font-semibold text-deep">Matériel et instructions de l’expérience réelle</summary>
        <p className="mt-2 text-sm"><b>Matériel :</b> {exp.materials.join(', ')}.</p>
        <ol className="mt-2 list-decimal pl-5 text-sm space-y-1">{exp.steps.map(s => <li key={s}>{s}</li>)}</ol>
      </details>
    </div>
  )
}

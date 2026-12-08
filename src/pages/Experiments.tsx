import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, X, FlaskConical } from 'lucide-react'
import { experiments, type Experiment } from '../data/experiments'
import ExperimentCard from '../components/ExperimentCard'
const subjects = ['Toutes', 'Physique', 'Chimie', 'Biologie']
const levels = ['Tous', 'Collège', 'Lycée']
export default function Experiments() {
  const [q, setQ] = useState(''); const [subject, setSubject] = useState('Toutes'); const [level, setLevel] = useState('Tous')
  const [open, setOpen] = useState<Experiment | null>(null)
  const list = useMemo(() => experiments.filter(e =>
    e.name.toLowerCase().includes(q.trim().toLowerCase()) && (subject === 'Toutes' || e.subject === subject) && (level === 'Tous' || e.level === level)), [q, subject, level])
  const chips = (opts: string[], val: string, set: (v: string) => void) => opts.map(o =>
    <button key={o} onClick={() => set(o)} className={`rounded-full px-3 py-1 text-sm border ${val === o ? 'bg-deep text-white border-deep' : 'bg-white border-slate-300 hover:bg-slate-100'}`}>{o}</button>)
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold text-deep">Annuaire des expériences</h1>
      <div className="relative"><Search size={16} className="absolute left-3 top-3 text-slate-400" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Rechercher par nom" className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2" aria-label="Rechercher une expérience" /></div>
      <div className="flex flex-wrap gap-2">{chips(subjects, subject, setSubject)}<span className="w-2" />{chips(levels, level, setLevel)}</div>
      {list.length === 0
        ? <p className="text-slate-500">Aucune expérience ne correspond. Effacez la recherche ou choisissez « Toutes » / « Tous » dans les filtres.</p>
        : <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{list.map(e => <ExperimentCard key={e.id} exp={e} onOpen={setOpen} />)}</div>}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/50 grid place-items-center p-4" onClick={() => setOpen(null)}>
          <div role="dialog" aria-modal className="max-h-[85vh] w-full max-w-lg overflow-auto rounded-2xl bg-white p-6 space-y-3" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between gap-2"><h2 className="text-xl font-bold text-deep">{open.name}</h2><button onClick={() => setOpen(null)} aria-label="Fermer"><X /></button></div>
            <p className="text-sm text-slate-500">{open.subject} · {open.level} · {open.duration} · {open.difficulty}</p>
            <p>{open.description}</p>
            <Link to={`/laboratory?exp=${open.id}`} className="inline-flex items-center gap-2 rounded-lg bg-deep px-4 py-2 text-sm text-white"><FlaskConical size={16} />Lancer dans le labo virtuel</Link>
            <h3 className="font-semibold">Matériel</h3><ul className="list-disc pl-5 text-sm">{open.materials.map(m => <li key={m}>{m}</li>)}</ul>
            <h3 className="font-semibold">Instructions</h3><ol className="list-decimal pl-5 text-sm space-y-1">{open.steps.map(s => <li key={s}>{s}</li>)}</ol>
          </div>
        </div>
      )}
    </div>
  )
}

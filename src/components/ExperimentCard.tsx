import { Clock } from 'lucide-react'
import type { Experiment } from '../data/experiments'
const color = { Physique: 'bg-sky-100 text-sky-800', Chimie: 'bg-teal-100 text-teal-800', Biologie: 'bg-emerald-100 text-emerald-800' }
export default function ExperimentCard({ exp, onOpen }: { exp: Experiment; onOpen: (e: Experiment) => void }) {
  return (
    <button onClick={() => onOpen(exp)} className="text-left rounded-xl bg-white border border-slate-200 p-4 hover:border-teal-500 hover:shadow-md transition flex flex-col gap-2">
      <div className="flex gap-2 text-xs"><span className={`rounded-full px-2 py-0.5 ${color[exp.subject]}`}>{exp.subject}</span><span className="rounded-full px-2 py-0.5 bg-slate-100">{exp.level}</span></div>
      <h3 className="font-bold text-deep">{exp.name}</h3>
      <p className="text-sm text-slate-600">{exp.description}</p>
      <div className="mt-auto flex items-center gap-3 text-xs text-slate-500"><Clock size={14} />{exp.duration}<span>· {exp.difficulty}</span></div>
    </button>
  )
}

import { useState } from 'react'
import { elements, CAT } from '../data/elements'
export default function PeriodicTable({ highlight }: { highlight: string[] }) {
  const [sel, setSel] = useState<number | null>(null)
  const e = sel ? elements[sel - 1] : null
  return (
    <div className="rounded-md bg-white border-4 border-slate-500 shadow-lg p-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 mb-1">
        <div className="text-xs font-bold text-deep">Tableau périodique des éléments</div>
        <div className="text-xs text-slate-600">{e ? `${e.sym} : ${e.name}, n° ${e.z}, ${CAT[e.cat].label.toLowerCase()}` : 'Cliquez sur un élément'}</div>
      </div>
      <div className="overflow-x-auto"><div className="grid gap-px min-w-[560px]" style={{ gridTemplateColumns: 'repeat(18,minmax(0,1fr))', gridTemplateRows: 'repeat(7,auto) 8px repeat(2,auto)' }}>
        {elements.map(x => (
          <button key={x.z} onClick={() => setSel(x.z)} title={x.name} style={{ gridColumn: x.col, gridRow: x.row, background: CAT[x.cat].color }}
            className={`aspect-square text-[9px] leading-none font-semibold rounded-sm text-slate-800 ${highlight.includes(x.sym) ? 'ring-2 ring-red-600 z-10' : ''} ${sel === x.z ? 'outline outline-2 outline-black z-10' : ''}`}>{x.sym}</button>))}
      </div></div>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[10px] text-slate-600">
        {Object.values(CAT).map(c => <span key={c.label} className="flex items-center gap-1"><span className="inline-block size-2 rounded-sm" style={{ background: c.color }} />{c.label}</span>)}
      </div>
    </div>
  )
}

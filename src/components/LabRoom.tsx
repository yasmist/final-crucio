import type { ReactNode } from 'react'
import { ShieldAlert } from 'lucide-react'
import PeriodicTable from './PeriodicTable'
const Window = () => (
  <svg viewBox="0 0 150 120" className="w-full max-w-[150px]"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7dd3fc" /><stop offset="1" stopColor="#e0f2fe" /></linearGradient></defs>
    <rect x="4" y="4" width="142" height="112" rx="4" fill="#94a3b8" /><rect x="10" y="10" width="130" height="100" fill="url(#sky)" />
    <path d="M10 110 L45 70 L75 95 L105 62 L140 100 V110 Z" fill="#86b79a" /><rect x="72" y="10" width="6" height="100" fill="#94a3b8" /><rect x="10" y="58" width="130" height="6" fill="#94a3b8" /></svg>)
const Shelf = () => (
  <svg viewBox="0 0 220 150" className="w-full max-w-[240px]">
    <rect x="4" y="68" width="212" height="7" rx="2" fill="#a16207" /><rect x="4" y="138" width="212" height="7" rx="2" fill="#a16207" />
    <path d="M30 68 v-14 h8 v-14 l16 -30 v-6 h-6 v-6 h20 v6 h-6 v6 l16 30 v14 h8 v14 z" fill="#f59e0b" opacity="0.55" stroke="#475569" strokeWidth="1.5" transform="translate(-26,0) scale(0.7) translate(0,22)" />
    <path d="M100 68 v-22 h8 v-8 h12 v8 h8 v22 z" fill="#22c55e" opacity="0.6" stroke="#475569" strokeWidth="1.5" />
    <rect x="150" y="30" width="22" height="38" rx="3" fill="#ef4444" opacity="0.7" stroke="#475569" strokeWidth="1.5" /><rect x="156" y="22" width="10" height="8" fill="#475569" />
    <rect x="178" y="42" width="26" height="26" rx="3" fill="#60a5fa" opacity="0.6" stroke="#475569" strokeWidth="1.5" />
    {[16, 30, 44, 58].map((x, i) => <g key={x}><rect x={x} y={108} width="10" height="30" rx="5" fill={['#a78bfa', '#34d399', '#fbbf24', '#f87171'][i]} opacity="0.7" stroke="#475569" strokeWidth="1.2" /></g>)}
    <rect x="86" y="98" width="46" height="40" rx="4" fill="#e2e8f0" stroke="#475569" strokeWidth="1.5" /><text x="109" y="123" textAnchor="middle" fontSize="9" fill="#334155">H₂O</text>
    <rect x="148" y="104" width="54" height="34" rx="4" fill="#fde68a" stroke="#475569" strokeWidth="1.5" /><text x="175" y="125" textAnchor="middle" fontSize="9" fill="#334155">NaCl</text>
  </svg>)
export default function LabRoom({ highlight, children }: { highlight: string[]; children: ReactNode }) {
  return (
    <div className="rounded-3xl overflow-hidden border border-slate-400 shadow-xl">
      <div className="px-4 pt-4 pb-5" style={{ background: 'repeating-linear-gradient(90deg,transparent 0 119px,rgba(100,116,139,.25) 119px 120px),repeating-linear-gradient(0deg,transparent 0 79px,rgba(100,116,139,.2) 79px 80px),linear-gradient(#e9eff6,#d3deea)' }}>
        <div className="grid gap-4 lg:grid-cols-[150px_1fr_230px] items-start">
          <div className="flex lg:flex-col gap-3 items-start"><Window />
            <div className="rounded-md border-2 border-black bg-yellow-300 px-2 py-1.5 text-[11px] font-bold text-black flex items-center gap-1.5 max-w-[150px]"><ShieldAlert size={22} className="shrink-0" />Lunettes et blouse obligatoires</div></div>
          <PeriodicTable highlight={highlight} />
          <Shelf />
        </div>
        {highlight.length > 0 && <div className="mt-2 text-xs text-slate-600">Éléments entourés en rouge : ceux utilisés dans l’expérience en cours.</div>}
      </div>
      <div className="h-3 bg-gradient-to-b from-slate-100 to-slate-400 shadow-[0_4px_8px_rgba(0,0,0,.35)]" />
      <div className="p-4 bg-gradient-to-b from-slate-700 to-slate-800">{children}</div>
    </div>
  )
}

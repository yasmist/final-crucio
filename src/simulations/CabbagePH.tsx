import { useState } from 'react'
import ParameterSlider from '../components/ParameterSlider'
import { SimLayout, Reading, Note } from './ui'
import { Vessel, Liquid } from './glassware'
const stops: [number, string][] = [[1, '#d6264a'], [3, '#e0457b'], [5, '#a35ca5'], [7, '#7a5fb0'], [8, '#5b6fd0'], [9, '#3f86c9'], [10, '#2aa59b'], [12, '#7fc46a'], [13, '#d8cf4a']]
const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
function colorAt(pH: number) {
  if (pH <= stops[0][0]) return stops[0][1]
  for (let i = 1; i < stops.length; i++) if (pH <= stops[i][0]) {
    const [p0, c0] = stops[i - 1], [p1, c1] = stops[i]; const f = (pH - p0) / (p1 - p0); const a = rgb(c0), b = rgb(c1)
    return `rgb(${a.map((x, j) => Math.round(x + (b[j] - x) * f)).join(',')})`
  }
  return stops[stops.length - 1][1]
}
const presets = [['Jus de citron', 2.2], ['Vinaigre', 2.9], ['Eau pure', 7], ['Eau + bicarbonate', 8.3], ['Eau savonneuse', 10], ['Nettoyant à l’ammoniaque', 11.5]] as const
export default function CabbagePH() {
  const [pH, setPH] = useState(7); const [drops, setDrops] = useState(0); const [sub, setSub] = useState('Eau pure')
  const kind = pH < 6.5 ? 'Acide' : pH > 7.5 ? 'Basique' : 'Neutre'
  const col = colorAt(pH)
  const add = (n: string, v: number) => { setPH(v); setSub(n); setDrops(d => d + 1) }
  return (
    <SimLayout
      view={<>
        <svg viewBox="0 0 300 280" className="w-full h-[340px] rounded-xl bg-white/5 border border-white/10">
          <rect x="40" y="258" width="220" height="8" rx="3" fill="#64748b" />
          <path d="M146 6 h8 v26 h-8 z M142 32 h16 l-4 22 h-8 z" fill="#cbd5e1" opacity="0.9" />
          {drops > 0 && <circle key={drops} cx="150" r="4" fill={col} cy="60"><animate attributeName="cy" from="60" to="150" dur="0.55s" fill="freeze" /><animate attributeName="opacity" from="1" to="0" begin="0.5s" dur="0.1s" fill="freeze" /></circle>}
          <Vessel x={85} y={80} w={130} h={178}>
            <Liquid x={85} w={130} top={150} bottom={258} color={col} deep={col} amp={3} />
          </Vessel>
          <text x="150" y="276" textAnchor="middle" fill="#cbd5e1" fontSize="11">{sub}</text>
        </svg>
        <div className="mt-3 relative h-5 rounded-full" style={{ background: `linear-gradient(to right, ${stops.map(([p, c]) => `${c} ${(p / 14) * 100}%`).join(',')})` }}>
          <div className="absolute -top-1 h-7 w-1 bg-white rounded" style={{ left: `${(pH / 14) * 100}%` }} />
        </div>
        <div className="flex justify-between text-xs text-slate-300 mt-1"><span>pH 0</span><span>7</span><span>14</span></div>
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Substance testée</h2>
        <div className="text-xs text-slate-500">Cliquez sur une substance : une goutte tombe dans le chou rouge.</div>
        <div className="flex flex-wrap gap-1">{presets.map(([n, v]) => <button key={n} onClick={() => add(n, v)} className={`text-xs rounded-full px-3 py-1 border ${sub === n ? 'bg-deep text-white border-deep' : 'border-slate-300 hover:bg-slate-100'}`}>{n}</button>)}</div>
        <ParameterSlider label="pH de la solution" unit="" value={pH} min={0} max={14} step={0.1} onChange={v => { setPH(v); setSub('pH réglé à la main') }} />
      </>}
      readings={<>
        <Reading label="pH" value={pH.toFixed(1)} />
        <Reading label="Type" value={kind} />
        <Reading label="[H⁺]" value={`${(10 ** -pH).toExponential(1)} mol/L`} />
        <Note>Le chou rouge contient des anthocyanes dont la couleur change avec le pH : rouge à rose en milieu acide, violet près de la neutralité, bleu à vert en milieu basique. Couleurs et pH des produits sont approximatifs. Ne goûtez jamais les substances.</Note>
      </>}
    />
  )
}

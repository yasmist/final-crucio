import { useState } from 'react'
import { SimLayout, Reading, Note } from './ui'
import { Vessel, Liquid } from './glassware'
const liquids = [{ n: 'Miel', d: 1420, c: '#e0a020', deep: '#b9770e' }, { n: 'Liquide vaisselle', d: 1060, c: '#58d6a0', deep: '#2fa97a' }, { n: 'Eau colorée', d: 1000, c: '#5bb4ea', deep: '#2f86c8' }, { n: 'Huile végétale', d: 920, c: '#f6dc62', deep: '#e0bb2a' }]
const objs = [{ n: 'Liège', d: 240, c: '#c08a55' }, { n: 'Cire de bougie', d: 900, c: '#fff7e6' }, { n: 'Perle en plastique', d: 1050, c: '#ef4444' }, { n: 'Raisin', d: 1090, c: '#7c3aed' }, { n: 'Boulon en acier', d: 7850, c: '#94a3b8' }]
const HL = 62, BOT = 290
export default function DensityColumn() {
  const [sel, setSel] = useState<string[]>(liquids.map(l => l.n)); const [o, setO] = useState(0); const [dropped, setDropped] = useState(false)
  const layers = liquids.filter(l => sel.includes(l.n)).sort((a, b) => a.d - b.d) // du haut vers le bas : le moins dense d’abord
  const off = BOT - layers.length * HL
  const idx = layers.findIndex(l => l.d >= objs[o].d)
  const rest = (idx >= 0 ? off + idx * HL : BOT) - 8
  const result = layers.length === 0 ? 'Ajoutez d’abord un liquide.' : idx === 0 ? `Flotte à la surface, sur ${layers[0].n.toLowerCase()}.` : idx > 0 ? `Traverse ${layers[idx - 1].n.toLowerCase()} et flotte sur ${layers[idx].n.toLowerCase()}.` : 'Coule jusqu’au fond.'
  const toggle = (n: string) => { setSel(s => s.includes(n) ? s.filter(x => x !== n) : [...s, n]); setDropped(false) }
  return (
    <SimLayout
      view={<>
        <svg viewBox="0 0 200 310" className="w-full max-w-[260px] mx-auto h-[420px] rounded-xl bg-white/5 border border-white/10 cursor-pointer" onClick={() => setDropped(true)}>
          <defs><radialGradient id="ob" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#fff" stopOpacity="0.9" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient></defs>
          <Vessel x={55} y={14} w={90} h={BOT - 14}>
            {layers.map((l, i) => <Liquid key={l.n} x={55} w={90} top={off + i * HL} bottom={BOT} color={l.c} deep={l.deep} amp={i === 0 ? 3 : 1.6} dur={3 + i} opacity={0.95} />)}
          </Vessel>
          <g style={{ transform: `translateY(${dropped ? rest : 0}px)`, transition: 'transform 1.6s ease-in' }}>
            <circle cx="100" cy="6" r="10" fill={objs[o].c} stroke="#0f2a47" strokeWidth="1" /><circle cx="100" cy="6" r="10" fill="url(#ob)" />
          </g>
          <rect x="35" y={BOT + 2} width="130" height="8" rx="3" fill="#64748b" />
        </svg>
        <div className="mt-4 flex gap-2">
          <button onClick={() => setDropped(true)} className="rounded-lg bg-cyan px-4 py-2 font-semibold text-navy">Lâcher l’objet</button>
          <button onClick={() => setDropped(false)} className="rounded-lg bg-white/10 px-4 py-2 hover:bg-white/20">Réinitialiser</button>
        </div>
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Liquides</h2>
        {liquids.map(l => <label key={l.n} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sel.includes(l.n)} onChange={() => toggle(l.n)} /><span className="size-3 rounded-full" style={{ background: l.c }} />{l.n} <span className="text-slate-500">({l.d} kg/m³)</span></label>)}
        <label className="block text-sm font-medium">Objet
          <select value={o} onChange={e => { setO(Number(e.target.value)); setDropped(false) }} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-normal">
            {objs.map((x, i) => <option key={x.n} value={i}>{x.n} ({x.d} kg/m³)</option>)}</select></label>
      </>}
      readings={<>
        <Reading label="Masse volumique de l’objet" value={`${objs[o].d} kg/m³`} />
        <Reading label="Liquides" value={`${layers.length}`} />
        <Note>{dropped ? result : 'Choisissez un objet, puis lâchez-le (bouton ou clic sur l’éprouvette).'} Un objet flotte dans un liquide plus dense que lui et coule dans un liquide moins dense. Valeurs typiques ; versez lentement dans la réalité pour que les couches restent séparées.</Note>
      </>}
    />
  )
}

import { useMemo, useRef, useState } from 'react'
import ParameterSlider from '../components/ParameterSlider'
import { SimLayout, Reading, Note } from './ui'
const OPT: Record<number, number> = { 40: 35, 100: 55, 400: 70 } // best focus for each magnification
const FOV: Record<number, number> = { 40: 4.5, 100: 1.8, 400: 0.45 } // field of view in mm (field number 18)
export default function OnionCells() {
  const [mag, setMag] = useState(100); const [off, setOff] = useState({ x: 0, y: 0 }); const last = useRef<{ x: number; y: number } | null>(null); const [stain, setStain] = useState(true); const [focus, setFocus] = useState(20)
  const u = (mag / 40) * 5, w = u * 3, h = u // cell ≈ 0.22 mm × 0.07 mm at the field of view scale
  const cells = useMemo(() => {
    const out: { k: string; x: number; y: number; nx: number }[] = []
    for (let r = -2; r * h < 300; r++) for (let c = -1; c * w < 300; c++) {
      const x = c * w + (r & 1 ? w / 2 : 0); out.push({ k: `${r},${c}`, x, y: r * h, nx: x + w * (0.3 + (0.4 * (((r * 7 + c * 13) % 10 + 10) % 10)) / 10) })
    }
    return out
  }, [w, h])
  const blur = Math.abs(focus - OPT[mag]) / 6
  const showNuc = (stain && mag >= 100) || mag === 400
  return (
    <SimLayout
      view={
        <svg viewBox="0 0 300 300" className="w-full max-w-[420px] mx-auto rounded-xl bg-black/40 border border-white/10 cursor-grab touch-none"
          onPointerDown={e => { last.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={e => { if (!last.current) return; const k = 300 / e.currentTarget.getBoundingClientRect().width; const dx = (e.clientX - last.current.x) * k, dy = (e.clientY - last.current.y) * k; last.current = { x: e.clientX, y: e.clientY }; setOff(o => ({ x: o.x + dx, y: o.y + dy })) }}
          onPointerUp={() => { last.current = null }}>
          <defs><clipPath id="fov"><circle cx="150" cy="150" r="146" /></clipPath></defs>
          <circle cx="150" cy="150" r="146" fill="#f8fafc" />
          <g clipPath="url(#fov)"><g style={{ filter: `blur(${blur}px)` }}><g transform={`translate(${((off.x % w) + w) % w},${((off.y % (2 * h)) + 2 * h) % (2 * h)})`}>
            {cells.map(c => <g key={c.k}>
              <rect x={c.x} y={c.y} width={w} height={h} fill={stain ? '#f7e3b0' : '#eef2f5'} stroke={stain ? '#b8863b' : '#9aa5b1'} strokeWidth={Math.max(0.5, u / 10)} />
              {showNuc && <circle cx={c.nx} cy={c.y + h / 2} r={h * 0.18} fill="#8b4513" opacity={stain ? 0.9 : 0.2} />}
            </g>)}
          </g></g></g>
          <circle cx="150" cy="150" r="146" fill="none" stroke="#0f2a47" strokeWidth="6" />
        </svg>}
      controls={<>
        <h2 className="font-bold text-lg">Microscope</h2>
        <div><div className="text-sm font-medium mb-1">Grossissement</div>
          <div className="flex gap-2">{[40, 100, 400].map(m => <button key={m} onClick={() => setMag(m)} className={`rounded-full px-3 py-1 text-sm border ${mag === m ? 'bg-deep text-white border-deep' : 'border-slate-300 hover:bg-slate-100'}`}>{m}×</button>)}</div></div>
        <ParameterSlider label="Mise au point fine" unit="" value={focus} min={0} max={100} step={1} onChange={setFocus} note={blur < 0.8 ? 'Image nette' : 'Tournez la molette jusqu’à ce que l’image soit nette'} />
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={stain} onChange={e => setStain(e.target.checked)} />Ajouter la coloration à l’iode</label>
      </>}
      readings={<>
        <Reading label="Grossissement" value={`${mag}×`} />
        <Reading label="Champ de vision" value={`${FOV[mag]} mm`} />
        <Note>Les parois forment un motif en briques ; chaque cellule mesure environ 0,2 mm de long. L’iode colore le noyau en brun, visible seulement à partir de 100× (faiblement sans coloration à 400×). Faites glisser la lame pour vous déplacer. Les cellules sont un motif simplifié, pas une photo.</Note>
      </>}
    />
  )
}

import { useEffect, useRef, useState, useCallback, type PointerEvent as RPE } from 'react'
import ParameterSlider from '../components/ParameterSlider'
import { SimLayout, Reading, Note, RunButtons, useLoop } from './ui'
export default function Pendulum() {
  const [L, setL] = useState(1); const [a0, setA0] = useState(30); const [g, setG] = useState(9.81); const [running, setRunning] = useState(false)
  const init = useCallback(() => ({ th: (a0 * Math.PI) / 180, w: 0, t: 0, last: -1, T: 0 }), [a0])
  const s = useRef(init()); const [v, setV] = useState(s.current)
  const reset = useCallback(() => { setRunning(false); s.current = init(); setV({ ...s.current }) }, [init])
  useEffect(() => { reset() }, [L, a0, g, reset])
  useLoop(running, dt => {
    const q = s.current; const n = Math.ceil(dt / 0.002), h = dt / n
    for (let i = 0; i < n; i++) {
      q.w -= (g / L) * Math.sin(q.th) * h
      const prev = q.th; q.th += q.w * h; q.t += h
      if (prev < 0 && q.th >= 0) { if (q.last >= 0) q.T = q.t - q.last; q.last = q.t } // upward zero crossing = one period
    }
    setV({ ...q }); return true
  }, () => setRunning(false))
  const drag = useRef(false)
  const grab = (e: RPE<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 300 - 150, y = ((e.clientY - r.top) / r.height) * 300 - 20
    setRunning(false); setA0(Math.max(-80, Math.min(80, Math.round((Math.atan2(x, y) * 180) / Math.PI))))
  }
  const px = 40 + L * 100; const bx = 150 + px * Math.sin(v.th), by = 20 + px * Math.cos(v.th)
  const T0 = 2 * Math.PI * Math.sqrt(L / g)
  return (
    <SimLayout
      view={<>
        <svg viewBox="0 0 300 300" className="w-full max-w-[400px] mx-auto aspect-square rounded-xl bg-white/5 border border-white/10 cursor-grab touch-none" onPointerDown={e => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); grab(e) }} onPointerMove={e => drag.current && grab(e)} onPointerUp={() => { drag.current = false }}>
          <line x1="110" y1="20" x2="190" y2="20" stroke="#94a3b8" strokeWidth="4" />
          <line x1="150" y1="20" x2={bx} y2={by} stroke="#e2e8f0" strokeWidth="2" />
          <circle cx={bx} cy={by} r="14" fill="#22d3ee" />
        </svg>
        <p className="mt-2 text-xs text-slate-300">Faites glisser la boule pour choisir l’angle de départ, puis appuyez sur Démarrer.</p>
        <RunButtons running={running} started={v.t > 0} onStart={() => setRunning(true)} onPause={() => setRunning(false)} onReset={reset} />
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Paramètres</h2>
        <ParameterSlider label="Longueur du fil" unit="m" value={L} min={0.2} max={2} step={0.05} onChange={setL} />
        <ParameterSlider label="Angle de départ" unit="°" value={a0} min={-80} max={80} step={1} onChange={setA0} />
        <ParameterSlider label="Gravité" unit="m/s²" value={g} min={1} max={25} step={0.01} onChange={setG} />
      </>}
      readings={<>
        <Reading label="Temps" value={`${v.t.toFixed(2)} s`} />
        <Reading label="Angle" value={`${((v.th * 180) / Math.PI).toFixed(1)}°`} />
        <Reading label="Période mesurée" value={v.T ? `${v.T.toFixed(3)} s` : '2 oscillations'} />
        <Reading label="Vitesse de la boule" value={`${(L * Math.abs(v.w)).toFixed(2)} m/s`} />
        <Note>Formule des petits angles : <b>T = 2π√(L/g) = {T0.toFixed(3)} s</b>. Elle est exacte pour de petits angles ; pour de grands angles, la vraie période est plus longue. La masse n’intervient pas.</Note>
      </>}
    />
  )
}

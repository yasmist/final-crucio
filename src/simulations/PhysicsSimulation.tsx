import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { CloudSun } from 'lucide-react'
import ParameterSlider from '../components/ParameterSlider'
import { materials, SURFACES, eFor } from '../data/materials'
import { airDensity, fallModel, advance, CD, type BallState } from './freeFall'
import { SimLayout, Reading, Note, RunButtons, useLoop } from './ui'

const PLANETS = [{ name: 'Terre', g: 9.81 }, { name: 'Lune', g: 1.62 }, { name: 'Mars', g: 3.71 }, { name: 'Jupiter', g: 24.79 }]
const fresh = (): BallState => ({ t: 0, d: 0, v: 0, n: 0, rest: false, broken: false, vi: 0 })

export default function PhysicsSimulation() {
  const [h, setH] = useState(20); const [g, setG] = useState(9.81)
  const [temp, setTemp] = useState(20); const [pressure, setPressure] = useState(101.3)
  const [air, setAir] = useState(true); const [mat, setMat] = useState(1)
  const [radiusCm, setRadiusCm] = useState(5); const [e, setE] = useState(materials[1].restitution); const [surf, setSurf] = useState(0)
  const [wx, setWx] = useState(''); const [running, setRunning] = useState(false)
  const trail = useRef<[number, number][]>([]); const s = useRef<BallState>(fresh()); const [view, setView] = useState<BallState>(fresh())
  const rhoAir = airDensity(pressure, temp)
  const model = useMemo(() => fallModel({ h, g, radiusM: radiusCm / 100, density: materials[mat].density, rhoAir, air }), [h, g, radiusCm, mat, rhoAir, air])
  const k = air ? (0.5 * rhoAir * CD * Math.PI * (radiusCm / 100) ** 2) / model.mass : 0
  const breakV = (materials[mat].breakSpeed ?? Infinity) * SURFACES[surf].cushion

  const reset = useCallback(() => { setRunning(false); s.current = fresh(); trail.current = []; setView(fresh()) }, [])
  useEffect(() => { reset() }, [h, g, radiusCm, mat, surf, e, rhoAir, air, reset])
  useLoop(running, dt => {
    advance(s.current, dt, g, k, h, e, breakV)
    { const q = s.current, lt = trail.current[trail.current.length - 1]; if (!lt || q.t - lt[0] >= 0.03) trail.current.push([q.t, q.d]) }
    setView({ ...s.current }); return !s.current.rest
  }, () => setRunning(false))
  const start = () => { if (s.current.rest) reset(); setRunning(true) }

  const loadWeather = () => {
    if (!navigator.geolocation) { setWx('La localisation n’est pas disponible dans ce navigateur.'); return }
    navigator.geolocation.getCurrentPosition(async pos => {
      try {
        const r = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${pos.coords.latitude}&longitude=${pos.coords.longitude}&current=temperature_2m,surface_pressure`)
        const c = (await r.json()).current
        setTemp(Math.min(50, Math.max(-20, Math.round(c.temperature_2m))))
        setPressure(Math.min(200, Math.max(10, Math.round(c.surface_pressure) / 10)))
        setWx(`Chargé : ${c.temperature_2m} °C, ${(c.surface_pressure / 10).toFixed(1)} kPa (Open-Meteo)`)
      } catch { setWx('Service météo indisponible. Gardez les valeurs manuelles.') }
    }, () => setWx('Localisation refusée. Gardez les valeurs manuelles.'))
  }
  const pct = view.d / h
  return (
    <SimLayout
      view={<>
        <div className="relative h-[420px] rounded-xl bg-white/5 border border-white/10 overflow-hidden">
          {[0, 25, 50, 75, 100].map(p => (
            <div key={p} className="absolute left-0 right-0 flex items-center text-[11px] text-cyan/70" style={{ top: `${p}%` }}>
              <span className="w-14 pl-2">{(h - (h * p) / 100).toFixed(1)} m</span><span className="flex-1 border-t border-dashed border-white/15" />
            </div>))}
          {!view.broken && <div className="absolute left-1/2 size-9 -ml-[18px] rounded-full bg-gradient-to-br from-cyan to-teal shadow-[0_0_24px_#22d3ee88]" style={{ top: `calc((100% - 36px) * ${pct})` }} aria-label="objet en chute" />}
          {view.broken && <>
            {Array.from({ length: 10 }, (_, i) => <div key={i} className="absolute bg-cyan/80" style={{ left: `calc(50% + ${(i - 5) * 9}px)`, bottom: 4 + (i % 3) * 3, width: 7 + (i % 3) * 3, height: 5 + (i % 2) * 5, transform: `rotate(${i * 37}deg)`, clipPath: 'polygon(0 0,100% 40%,30% 100%)' }} />)}
            <div className="absolute inset-x-0 top-3 text-center text-sm font-semibold text-amber-300">Le verre s’est brisé à l’impact ({view.vi.toFixed(1)} m/s)</div>
          </>}
          {trail.current.filter((_, i) => i % 5 === 0).map(([t, d]) => <div key={t} className="absolute size-2 rounded-full bg-cyan/40" style={{ left: '68%', top: `calc((100% - 36px) * ${d / h} + 14px)` }} />)}
          <div className="absolute bottom-0 inset-x-0 h-3" style={{ background: SURFACES[surf].color }} />
        </div>
        {(() => {
          const tmax = Math.max(view.t, model.T0 * 1.3, 1)
          const pts = trail.current.map(([t, d]) => `${30 + (t / tmax) * 260},${90 - ((h - d) / h) * 80}`).join(' ')
          return <svg viewBox="0 0 300 100" className="mt-3 w-full rounded-lg bg-white/5 border border-white/10">
            <line x1="30" y1="90" x2="290" y2="90" stroke="#94a3b8" /><line x1="30" y1="10" x2="30" y2="90" stroke="#94a3b8" />
            {pts && <polyline points={pts} fill="none" stroke="#22d3ee" strokeWidth="2" />}
            <text x="34" y="18" fill="#cbd5e1" fontSize="9">Hauteur en fonction du temps (axe : {tmax.toFixed(1)} s). Points à droite : position toutes les 0,15 s</text></svg>
        })()}
        <RunButtons running={running} started={view.t > 0 && !view.rest} onStart={start} onPause={() => setRunning(false)} onReset={reset} />
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Paramètres</h2>
        <ParameterSlider label="Hauteur initiale" unit="m" value={h} min={1} max={100} step={1} onChange={setH} />
        <ParameterSlider label="Gravité" unit="m/s²" value={g} min={0.5} max={30} step={0.01} onChange={setG} />
        <div className="flex flex-wrap gap-1">{PLANETS.map(p => <button key={p.name} onClick={() => setG(p.g)} className={`text-xs rounded-full px-3 py-1 border ${g === p.g ? 'bg-deep text-white border-deep' : 'border-slate-300 hover:bg-slate-100'}`}>{p.name}</button>)}</div>
        <div className="border-t pt-3 space-y-3">
          <label className="block text-sm font-medium">Matière de l’objet
            <select value={mat} onChange={ev => { const i = Number(ev.target.value); setMat(i); setE(eFor(i, surf)) }} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-normal">
              {materials.map((m, i) => <option key={m.name} value={i}>{m.name} ({m.density} kg/m³)</option>)}</select></label>
          {breakV < Infinity && <div className="text-xs text-amber-700">Fragile : se brise si la vitesse d’impact dépasse environ {breakV.toFixed(1)} m/s sur ce sol (valeur indicative).</div>}
          <label className="block text-sm font-medium">Sol
            <select value={surf} onChange={ev => { const j = Number(ev.target.value); setSurf(j); setE(eFor(mat, j)) }} className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-normal">
              {SURFACES.map((x, j) => <option key={x.name} value={j}>{x.name}</option>)}</select></label>
          <ParameterSlider label="Rayon de la sphère" unit="cm" value={radiusCm} min={1} max={20} step={0.5} onChange={setRadiusCm} note={`Masse : ${model.mass < 1 ? (model.mass * 1000).toFixed(1) + ' g' : model.mass.toFixed(2) + ' kg'}`} />
          <ParameterSlider label="Rebond (restitution)" unit="" value={e} min={0} max={0.95} step={0.05} onChange={setE} note="Réglé d’après la matière et le sol, ajustable. Chaque impact conserve e × la vitesse d’impact ; sans air, la hauteur de rebond vaut e² × la hauteur de chute." />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={air} onChange={ev => setAir(ev.target.checked)} />Tenir compte de la résistance de l’air</label>
        </div>
        <div className="border-t pt-3 space-y-3">
          <div className="text-xs text-slate-500">La température et la pression fixent la densité de l’air ({rhoAir.toFixed(3)} kg/m³), qui modifie la traînée. Sans résistance de l’air, elles n’ont aucun effet.</div>
          <ParameterSlider label="Température" unit="°C" value={temp} min={-20} max={50} step={1} onChange={setTemp} />
          <ParameterSlider label="Pression" unit="kPa" value={pressure} min={10} max={200} step={0.1} onChange={setPressure} />
          <button onClick={loadWeather} className="flex items-center gap-2 text-xs rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100"><CloudSun size={14} />Utiliser la météo locale réelle</button>
          {wx && <div className="text-xs text-slate-500">{wx}</div>}
        </div>
      </>}
      readings={<>
        <Reading label="Temps écoulé" value={`${view.t.toFixed(2)} s`} />
        <Reading label="Vitesse" value={`${Math.abs(view.v).toFixed(2)} m/s`} />
        <Reading label="Hauteur au-dessus du sol" value={`${(h - view.d).toFixed(2)} m`} />
        <Reading label="Impacts" value={`${view.n}${view.broken ? ' (brisé)' : view.rest ? ' (au repos)' : ''}`} />
        <Note>Premier impact sans air : <b>t = √(2h/g) = {model.T0.toFixed(2)} s</b>
          {air && <><br />Avec résistance de l’air : <b>{model.T.toFixed(2)} s</b>, vitesse limite <b>{model.vt.toFixed(1)} m/s</b></>}</Note>
      </>}
    />
  )
}

import { useEffect, useState } from 'react'
import ParameterSlider from '../components/ParameterSlider'
import { SimLayout, Reading, Note, RunButtons, useLoop } from './ui'
const rate = (T: number) => (T < 8 || T > 38 ? 0 : T <= 25 ? (T - 8) / 17 : (38 - T) / 13) // bean seeds: best near 25 °C
const dayOf = (i: number, r: number) => (2 + (3 * ((i * 7) % 20)) / 19) / r // each seed has its own fixed delay
export default function SeedGermination() {
  const [water, setWater] = useState(true); const [light, setLight] = useState(true); const [temp, setTemp] = useState(22)
  const [day, setDay] = useState(0); const [running, setRunning] = useState(false)
  const r = rate(temp)
  const reset = () => { setRunning(false); setDay(0) }
  useEffect(reset, [water, light, temp])
  useLoop(running, dt => { setDay(x => Math.min(7, x + dt * 0.8)); return day + dt * 0.8 < 7 }, () => setRunning(false))
  const seeds = Array.from({ length: 20 }, (_, i) => {
    const di = r > 0 && water ? dayOf(i, r) : Infinity
    return { i, up: day >= di, h: Math.min(60, Math.max(0, day - di) * 8 * (light ? 1 : 1.7)) }
  })
  const n = seeds.filter(s => s.up).length
  const msg = !water ? 'Sans eau : les graines restent en dormance.' : r === 0 ? 'Température hors de 8–38 °C : pas de germination.' : 'L’eau et une température adaptée permettent la germination.'
  return (
    <SimLayout
      view={<>
        <svg viewBox="0 0 300 320" className="w-full rounded-xl bg-white/5 border border-white/10">
          {seeds.map(s => {
            const x = 30 + (s.i % 5) * 60, y = 70 + Math.floor(s.i / 5) * 75
            return <g key={s.i}>
              <ellipse cx={x} cy={y} rx="9" ry="6" fill="#b08968" />
              {s.up && <line x1={x} y1={y - 5} x2={x} y2={y - 5 - s.h} stroke={light ? '#4ade80' : '#f5e6a3'} strokeWidth="3" strokeLinecap="round" />}
              {s.up && light && s.h > 15 && <circle cx={x} cy={y - 5 - s.h} r="4" fill="#22c55e" />}
            </g>
          })}
        </svg>
        <RunButtons running={running} started={day > 0} onStart={() => { if (day >= 7) setDay(0); setRunning(true) }} onPause={() => setRunning(false)} onReset={reset} />
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Conditions</h2>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={water} onChange={e => setWater(e.target.checked)} />Graines gardées humides</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={light} onChange={e => setLight(e.target.checked)} />Lumière</label>
        <ParameterSlider label="Température" unit="°C" value={temp} min={0} max={40} step={1} onChange={setTemp} note="Réfrigérateur ≈ 4 °C, pièce ≈ 22 °C" />
        <ParameterSlider label="Jour" unit="" value={Math.round(day * 10) / 10} min={0} max={7} step={0.1} onChange={v => { setRunning(false); setDay(v) }} />
      </>}
      readings={<>
        <Reading label="Germées" value={`${n} / 20`} />
        <Reading label="Adéquation de la température" value={`${Math.round(r * 100)}%`} />
        <Note>{msg} Les graines de haricot germent sans lumière ; dans le noir, les plantules sont plus longues et pâles (étiolées). La réponse à la température et les délais sont un modèle simplifié.</Note>
      </>}
    />
  )
}

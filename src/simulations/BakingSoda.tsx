import { useEffect, useState } from 'react'
import ParameterSlider from '../components/ParameterSlider'
import { SimLayout, Reading, Note, RunButtons, useLoop } from './ui'
import { Vessel, Liquid } from './glassware'
const M_SODA = 84.007 // g/mol NaHCO3
const ACID = 0.836e-3 // mol d’acide acétique par mL de vinaigre à 5 %
export default function BakingSoda() {
  const [soda, setSoda] = useState(10); const [vin, setVin] = useState(100); const [t, setT] = useState(0); const [running, setRunning] = useState(false)
  const nS = soda / M_SODA, nA = vin * ACID, n = Math.min(nS, nA)
  const vMax = n * 24.5 // litres de CO2 à 25 °C et 1 atm
  const p = 1 - Math.exp(-t / 3)
  const reset = () => { setRunning(false); setT(0) }
  useEffect(reset, [soda, vin])
  useLoop(running, dt => { setT(x => x + dt); return t + dt < 15 }, () => setRunning(false))
  const gas = vMax * p
  const level = 150 - Math.min(60, vin / 8) // surface du liquide (y)
  const foam = Math.min(90, vMax * 25) * Math.sqrt(p * (1 - p)) * 2
  const active = t > 0 && p < 0.99
  const bubbles = active ? Math.ceil(16 * (1 - p)) : 0
  const foamBlobs = Math.round(foam / 3)
  return (
    <SimLayout
      view={<>
        <svg viewBox="0 0 300 300" className="w-full h-[380px] rounded-xl bg-white/5 border border-white/10">
          <rect x="30" y="278" width="240" height="8" rx="3" fill="#64748b" />
          <Vessel x={85} y={70} w={130} h={208}>
            <Liquid x={85} w={130} top={level + 40} bottom={278} color="#cfe9f5" deep="#8cc3de" amp={active ? 3.5 : 1.5} dur={active ? 1.2 : 4} />
            {nS > nA && <ellipse cx="150" cy="276" rx="52" ry="5" fill="#f8fafc" opacity="0.85" />}
            {t > 0 && t < 1.5 && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={100 + ((i * 29) % 100)} cy={80 + (t / 1.5) * (110 + (i % 4) * 8)} r={1.8 + (i % 3) * 0.7} fill="#f8fafc" />)}
            {Array.from({ length: bubbles }, (_, i) => <circle key={i} cx={95 + ((i * 37) % 110)} cy={275 - (((t * 0.7 + (i * 0.37) % 1) % 1) * (235 - 0))} r={2.5 + (i % 3) * 1.5} fill="#fff" opacity="0.7" />).filter((_, i) => 275 - (((t * 0.7 + (i * 0.37) % 1) % 1) * 235) > level + 40 - 2)}
            {Array.from({ length: foamBlobs }, (_, i) => <circle key={i} cx={95 + ((i * 41) % 110)} cy={level + 40 - ((i * 13) % Math.max(foam, 1))} r={5 + (i % 4) * 2.5} fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.7" opacity="0.92" />)}
          </Vessel>
        </svg>
        <RunButtons running={running} started={t > 0} onStart={() => setRunning(true)} onPause={() => setRunning(false)} onReset={reset} />
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Réactifs</h2>
        <ParameterSlider label="Bicarbonate de soude (NaHCO₃)" unit="g" value={soda} min={1} max={50} step={1} onChange={setSoda} />
        <ParameterSlider label="Vinaigre (5 % d’acide acétique)" unit="mL" value={vin} min={20} max={500} step={10} onChange={setVin} />
        <div className="text-xs text-slate-500">NaHCO₃ + CH₃COOH → CO₂ + H₂O + CH₃COONa (1 : 1). Portez des lunettes.</div>
      </>}
      readings={<>
        <Reading label="Réactif limitant" value={nS < nA ? 'Bicarbonate' : nA < nS ? 'Vinaigre' : 'Les deux'} />
        <Reading label="Temps" value={`${t.toFixed(1)} s`} />
        <Reading label="CO₂ libéré" value={`${gas.toFixed(2)} L`} />
        <Reading label="CO₂ possible" value={`${vMax.toFixed(2)} L (${n.toFixed(3)} mol)`} />
        <Note>Reste : {nS > nA ? `${((nS - nA) * M_SODA).toFixed(1)} g de bicarbonate` : `${((nA - nS) * 1000).toFixed(0)} mmol d’acide acétique`}. Les quantités viennent de la stœchiométrie ; la vitesse de dégagement suit un modèle exponentiel illustratif.</Note>
      </>}
    />
  )
}

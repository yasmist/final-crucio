import { useEffect, useState } from 'react'
import ParameterSlider from '../components/ParameterSlider'
import { SimLayout, Reading, Note, RunButtons, useLoop } from './ui'
import { Vessel, Liquid } from './glassware'
// Modèle illustratif : les cellules de pomme de terre sont à peu près isotoniques à de l’eau salée à 0,9 %.
// La variation finale de masse vaut environ +10 % dans l’eau pure et tend vers −10 % dans une eau très salée ; constante de temps de 30 min.
const dInf = (c: number) => (10 * (0.9 - c)) / (0.9 + c)
export default function PotatoOsmosis() {
  const [c, setC] = useState(0); const [t, setT] = useState(0); const [running, setRunning] = useState(false)
  const dm = (tt: number) => dInf(c) * (1 - Math.exp(-tt / 30))
  const reset = () => { setRunning(false); setT(0) }
  useEffect(reset, [c])
  useLoop(running, dt => { setT(x => Math.min(120, x + dt * 20)); return t + dt * 20 < 120 }, () => setRunning(false))
  const d = dm(t); const mass = 10 * (1 + d / 100); const len = 50 * (1 + d / 200)
  const pts = Array.from({ length: 25 }, (_, i) => `${30 + (i * 5 / 120) * 260},${80 - dm(i * 5) * 4}`).join(' ')
  const state = Math.abs(d) < 0.3 ? 'Équilibre' : d > 0 ? 'L’eau entre dans la pomme de terre' : 'L’eau sort de la pomme de terre'
  const salt = Math.round(c * 7)
  return (
    <SimLayout
      view={<>
        <svg viewBox="0 0 300 175" className="w-full rounded-xl bg-white/5 border border-white/10">
          <rect x="15" y="166" width="270" height="7" rx="3" fill="#64748b" />
          <Vessel x={30} y={14} w={240} h={152}>
            <Liquid x={30} w={240} top={50} bottom={166} color="#bfe6f5" deep="#79bfe0" amp={2.5} />
            {Array.from({ length: salt }, (_, i) => <circle key={i} cx={42 + ((i * 53) % 215)} cy={62 + ((i * 29) % 95)} r="1.4" fill="#fff" opacity="0.8" />)}
            <rect x="60" y="125" width="200" height="18" fill="none" stroke="#475569" strokeDasharray="4" opacity="0.6" />
            <g transform={`rotate(${d < 0 ? Math.min(25, -d * 3) : 0} 60 134)`}>
              <rect x="60" y="125" width={len * 4} height="18" rx="5" fill="#e6cf8f" stroke="#c9ad62" /><rect x="64" y="128" width={len * 4 - 8} height="4" rx="2" fill="#fff" opacity="0.35" />
            </g>
          </Vessel>
          <text x="40" y="38" fill="#e2e8f0" fontSize="10">Contour pointillé = taille de départ</text>
        </svg>
        <svg viewBox="0 0 300 160" className="w-full mt-3 rounded-xl bg-white/5 border border-white/10">
          <line x1="30" y1="80" x2="290" y2="80" stroke="#94a3b8" /><line x1="30" y1="10" x2="30" y2="150" stroke="#94a3b8" />
          <polyline points={pts} fill="none" stroke="#22d3ee" strokeWidth="2" />
          <circle cx={30 + (t / 120) * 260} cy={80 - d * 4} r="4" fill="#fff" />
          <text x="34" y="20" fill="#cbd5e1" fontSize="10">Variation de masse (%)</text><text x="225" y="95" fill="#cbd5e1" fontSize="10">temps (min)</text>
        </svg>
        <RunButtons running={running} started={t > 0} onStart={() => { if (t >= 120) setT(0); setRunning(true) }} onPause={() => setRunning(false)} onReset={reset} />
      </>}
      controls={<>
        <h2 className="font-bold text-lg">Solution</h2>
        <ParameterSlider label="Concentration en sel" unit="%" value={c} min={0} max={6} step={0.1} onChange={setC} note="0 % = eau pure, 0,9 % ≈ équilibre, 5 % et plus = très salé" />
        <ParameterSlider label="Temps dans la solution" unit="min" value={Math.round(t)} min={0} max={120} step={1} onChange={v => { setRunning(false); setT(v) }} />
      </>}
      readings={<>
        <Reading label="Masse" value={`${mass.toFixed(2)} g`} />
        <Reading label="Variation" value={`${d >= 0 ? '+' : ''}${d.toFixed(1)} %`} />
        <Reading label="Longueur" value={`${len.toFixed(1)} mm`} />
        <Reading label="Lamelle" value={d < -3 ? 'Molle' : d > 3 ? 'Ferme' : 'Normale'} />
        <Note>{state}. L’eau traverse les membranes des cellules vers le côté où la concentration en soluté est la plus élevée (osmose). La courbe est un modèle illustratif proche des résultats typiques de classe ; vos mesures seront différentes.</Note>
      </>}
    />
  )
}

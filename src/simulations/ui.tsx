import { useEffect, useRef, type ReactNode } from 'react'
import { Play, Pause, RotateCcw } from 'lucide-react'
export const Panel = ({ children, className = '' }: { children: ReactNode; className?: string }) =>
  <div className={`rounded-2xl bg-white border border-slate-200 p-4 ${className}`}>{children}</div>
export function SimLayout({ view, controls, readings }: { view: ReactNode; controls: ReactNode; readings: ReactNode }) {
  return (
    <div className="grid lg:grid-cols-[1fr_340px] gap-4">
      <div className="rounded-2xl bg-gradient-to-b from-navy to-deep p-4 text-white">{view}</div>
      <div className="space-y-4"><Panel className="space-y-4">{controls}</Panel><Panel className="grid grid-cols-2 gap-3 text-sm">{readings}</Panel></div>
    </div>
  )
}
export const Reading = ({ label, value }: { label: string; value: string }) =>
  <div><div className="text-slate-500">{label}</div><div className="font-display text-xl font-bold text-deep">{value}</div></div>
export const Note = ({ children }: { children: ReactNode }) =>
  <div className="col-span-2 rounded-lg bg-teal-50 p-3 text-sm text-teal-900">{children}</div>
export function RunButtons({ running, started, onStart, onPause, onReset }: { running: boolean; started: boolean; onStart: () => void; onPause: () => void; onReset: () => void }) {
  return (
    <div className="mt-4 flex gap-2">
      {running
        ? <button onClick={onPause} className="flex items-center gap-2 rounded-lg bg-white/15 px-4 py-2 font-medium hover:bg-white/25"><Pause size={16} />Pause</button>
        : <button onClick={onStart} className="flex items-center gap-2 rounded-lg bg-cyan px-4 py-2 font-semibold text-navy"><Play size={16} />{started ? 'Reprendre' : 'Démarrer'}</button>}
      <button onClick={onReset} className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 hover:bg-white/20"><RotateCcw size={16} />Réinitialiser</button>
    </div>
  )
}
// Calls step(dt seconds) every animation frame while running; step returns false to stop.
export function useLoop(running: boolean, step: (dt: number) => boolean, onStop: () => void) {
  const st = useRef(step); st.current = step
  const stop = useRef(onStop); stop.current = onStop
  useEffect(() => {
    if (!running) return
    let raf = 0; let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05); last = now
      if (st.current(dt)) raf = requestAnimationFrame(tick); else stop.current()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [running])
}

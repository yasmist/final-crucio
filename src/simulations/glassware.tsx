import { useId, type ReactNode } from 'react'
const uid = (s: string) => s.replace(/[^a-zA-Z0-9]/g, '')
// Animated liquid surface: a wave that slides sideways. Draw it clipped inside a Vessel.
export function Wave({ x, y, w, fill, amp = 3, dur = 3 }: { x: number; y: number; w: number; fill: string; amp?: number; dur?: number }) {
  const n = Math.ceil((w + 80) / 20)
  const d = 'M-40 0 ' + Array.from({ length: n }, (_, i) => `q10 ${i % 2 ? amp : -amp} 20 0`).join(' ') + ` L${-40 + 20 * n} 400 L-40 400 Z`
  return <g transform={`translate(${x},${y})`}><path d={d} fill={fill}><animateTransform attributeName="transform" type="translate" from="0 0" to="40 0" dur={`${dur}s`} repeatCount="indefinite" /></path></g>
}
// Liquid body with depth gradient, surface wave and a bright meniscus line. Colors can transition.
export function Liquid({ x, w, top, bottom, color, deep, amp = 3, dur = 3, opacity = 0.9 }: { x: number; w: number; top: number; bottom: number; color: string; deep?: string; amp?: number; dur?: number; opacity?: number }) {
  const id = uid(useId())
  const tr = { transition: 'stop-color .8s' }
  return (
    <g opacity={opacity}>
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: color, ...tr }} /><stop offset="1" style={{ stopColor: deep ?? color, ...tr }} /></linearGradient></defs>
      <rect x={x} y={top} width={w} height={Math.max(0, bottom - top)} fill={`url(#${id})`} />
      <Wave x={x} y={top} w={w} fill={`url(#${id})`} amp={amp} dur={dur} />
      <rect x={x} y={top - 1} width={w} height="2" fill="#fff" opacity="0.35" />
    </g>
  )
}
// Glass container (beaker / cylinder) with a clip region for its contents, rim, and highlights.
export function Vessel({ x, y, w, h, children }: { x: number; y: number; w: number; h: number; children?: ReactNode }) {
  const id = uid(useId()); const r = Math.min(14, w / 4)
  const d = `M${x} ${y} V${y + h - r} Q${x} ${y + h} ${x + r} ${y + h} H${x + w - r} Q${x + w} ${y + h} ${x + w} ${y + h - r} V${y}`
  return (
    <g>
      <clipPath id={id}><path d={d + ' Z'} /></clipPath>
      <path d={d + ' Z'} fill="#ffffff" opacity="0.06" />
      <g clipPath={`url(#${id})`}>{children}</g>
      <path d={d} fill="none" stroke="#e2e8f0" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" />
      <rect x={x + 7} y={y + 10} width="5" height={Math.max(10, h - 34)} rx="2.5" fill="#fff" opacity="0.3" />
      <rect x={x + w - 12} y={y + 20} width="3" height={Math.max(10, h - 60)} rx="1.5" fill="#fff" opacity="0.15" />
      <line x1={x - 5} y1={y} x2={x + 5} y2={y} stroke="#e2e8f0" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" />
      <line x1={x + w - 5} y1={y} x2={x + w + 5} y2={y} stroke="#e2e8f0" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

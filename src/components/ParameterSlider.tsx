interface Props { label: string; unit: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; disabled?: boolean; note?: string }
export default function ParameterSlider({ label, unit, value, min, max, step, onChange, disabled, note }: Props) {
  return (
    <label className="block">
      <div className="flex justify-between text-sm"><span className="font-medium">{label}</span><span className="text-deep font-semibold">{value} {unit}</span></div>
      <input type="range" className="w-full accent-teal-600 disabled:opacity-40" min={min} max={max} step={step} value={value} disabled={disabled} onChange={e => onChange(Number(e.target.value))} aria-label={label} />
      {note && <div className="text-xs text-slate-500">{note}</div>}
    </label>
  )
}

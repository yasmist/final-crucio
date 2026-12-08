export default function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl bg-white p-4 border border-slate-200">
      <div className="font-display text-3xl font-bold text-deep">{value}</div>
      <div className="text-sm text-slate-500">{label}</div>
    </div>
  )
}

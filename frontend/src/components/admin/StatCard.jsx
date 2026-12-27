// Kartu statistik admin: angka besar + label kecil.
export default function StatCard({ value, label }) {
  return (
    <div className="flex flex-col justify-between rounded-[12px] border border-app-border/50 bg-app-card p-5 transition-colors hover:border-app-border">
      <p className="text-[28px] font-bold leading-tight tracking-tight text-app-text">{value}</p>
      <p className="mt-2 text-[12px] font-medium leading-[18px] text-app-muted">{label}</p>
    </div>
  )
}

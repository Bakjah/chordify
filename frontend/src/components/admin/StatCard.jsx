// Kartu statistik admin: angka besar + label kecil.
export default function StatCard({ value, label }) {
  return (
    <div className="flex flex-col justify-between rounded-[10px] border border-app-border/50 bg-app-card p-3.5 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.02] hover:border-app-accent/40 hover:shadow-lg hover:shadow-black/30 sm:rounded-[12px] sm:p-5">
      <p className="text-[22px] font-bold leading-tight tracking-tight text-app-text sm:text-[28px]">
        {value}
      </p>
      <p className="mt-1.5 text-[11px] font-medium leading-[16px] text-app-muted sm:mt-2 sm:text-[12px] sm:leading-[18px]">
        {label}
      </p>
    </div>
  )
}

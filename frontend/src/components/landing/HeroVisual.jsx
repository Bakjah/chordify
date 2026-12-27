import VinylRecord from './VinylRecord.jsx'

// Sisi kanan landing: glow tipis + piringan vinyl berputar pelan + 2 kartu
// frosted glass yang melayang lembut bergantian (out-of-phase).
export default function HeroVisual() {
  return (
    <div
      className="relative hidden h-[470px] w-[470px] shrink-0 items-center justify-center lg:flex xl:h-[520px] xl:w-[520px]"
      aria-hidden="true"
    >
      {/* Glow hijau tipis di belakang piringan */}
      <div className="pointer-events-none absolute inset-[48px] rounded-full bg-chord-green/10 blur-[68px]" />

      {/* Piringan vinyl berputar sangat pelan di tengah */}
      <VinylRecord />

      {/* Kartu NOW PLAYING: frosted glass + equalizer 3 bar halus, float pelan */}
      <div className="animate-gentle-float absolute left-[8px] top-[34px] w-[240px] rounded-2xl border border-white/[0.08] bg-chord-surface/80 px-5 py-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_20px_45px_rgba(0,0,0,0.48)] backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <p className="font-mono text-[9.5px] font-bold tracking-[0.12em] text-chord-green">
            NOW PLAYING
          </p>
          <span className="flex h-[11px] items-end gap-[2.5px]">
            <span
              className="animate-eq-bar h-full w-[2px] rounded-full bg-chord-green/80"
              style={{ animationDelay: '0ms' }}
            />
            <span
              className="animate-eq-bar h-full w-[2px] rounded-full bg-chord-green/80"
              style={{ animationDelay: '320ms' }}
            />
            <span
              className="animate-eq-bar h-full w-[2px] rounded-full bg-chord-green/80"
              style={{ animationDelay: '640ms' }}
            />
          </span>
        </div>
        <p className="mt-1.5 text-[17px] font-semibold leading-tight text-chord-text">
          Midnight City
        </p>
        <p className="mt-1 text-[11px] text-chord-muted">M83 &nbsp;•&nbsp; Synth-pop</p>
      </div>

      {/* Kartu sekunder: float pelan dengan fase berbeda supaya terasa natural */}
      <div className="animate-gentle-float-alt absolute bottom-[26px] right-[8px] w-[225px] rounded-[14px] border border-white/[0.08] bg-chord-surface/80 px-5 py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_18px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <p className="text-[13.5px] font-semibold text-chord-text">Made for musicians</p>
        <p className="mt-0.5 text-[10.5px] tracking-wide text-chord-muted">
          Learn &nbsp;•&nbsp; Share &nbsp;•&nbsp; Grow
        </p>
      </div>
    </div>
  )
}

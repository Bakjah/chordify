// Vinyl berputar sangat pelan & elegan: ring luar + 5 groove + kilau halus
// + label hijau berisi "C".
const GROOVES = [310, 260, 210, 162, 118]

export default function VinylRecord() {
  return (
    <div
      aria-hidden="true"
      className="animate-vinyl-spin relative h-[360px] w-[360px] rounded-full border border-chord-border/80 bg-chord-bg/90 shadow-[0_24px_60px_rgba(0,0,0,0.6)] xl:h-[390px] xl:w-[390px]"
    >
      {/* Kilau cahaya tipis supaya gerak putar terasa lembut tanpa mencolok */}
      <div
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            'conic-gradient(from 0deg, transparent 0deg, rgba(255,255,255,0.045) 40deg, transparent 80deg, transparent 180deg, rgba(29,195,84,0.055) 220deg, transparent 260deg)',
        }}
      />

      {GROOVES.map((size) => (
        <span
          key={size}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-chord-border/55"
          style={{ width: size, height: size }}
        />
      ))}

      <div className="absolute left-1/2 top-1/2 flex h-[118px] w-[118px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-chord-green">
        <span className="text-[42px] font-bold leading-none text-chord-bg">C</span>
      </div>
    </div>
  )
}

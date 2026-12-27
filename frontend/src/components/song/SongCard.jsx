import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.js'

const META_TONES = {
  contributor: 'font-medium text-app-accent',
  verified: 'font-medium text-app-verified',
  community: 'font-normal text-app-muted',
}

export default function SongCard({ song, variant = 'contributor' }) {
  const meta = typeof song.meta === 'string' ? song.meta : song.meta?.label
  const tone = META_TONES[variant] || META_TONES.contributor

  return (
    <Link
      to={ROUTES.SONG_DETAIL(song.id)}
      className="group flex w-[205px] shrink-0 flex-col rounded-[12px] border border-app-border/40 bg-app-card p-3 transition-all duration-200 hover:-translate-y-0.5 hover:border-app-border hover:bg-app-elevated hover:shadow-lg hover:shadow-black/25"
    >
      <div
        className="flex h-[132px] w-full items-center justify-center rounded-[8px] transition-transform duration-200 group-hover:scale-[1.01]"
        style={{ backgroundColor: song.artwork }}
      >
        <span className="font-display text-[40px] font-bold leading-none text-white/95">♫</span>
      </div>

      <p className="mt-3.5 truncate text-[15px] font-semibold leading-[22px] text-app-text">
        {song.title}
      </p>
      <p className="mt-0.5 truncate text-[12px] leading-[18px] text-app-muted">
        {song.artist}
      </p>
      <p className={`mt-2.5 truncate text-[11px] leading-[16px] ${tone}`}>
        {meta}
      </p>
    </Link>
  )
}

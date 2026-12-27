import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.js'
import SongCover from './SongCover.jsx'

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
      className="group flex w-[148px] shrink-0 flex-col rounded-[10px] border border-app-border/40 bg-app-card p-2 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.025] hover:border-app-accent/40 hover:bg-app-elevated hover:shadow-xl hover:shadow-black/35 sm:w-[205px] sm:rounded-[12px] sm:p-3"
    >
      <SongCover
        cover={song.cover}
        artwork={song.artwork}
        title={song.title}
        className="h-[100px] w-full rounded-[7px] sm:h-[132px] sm:rounded-[8px]"
        iconClassName="text-[30px] sm:text-[40px]"
      />

      <p className="mt-2.5 truncate text-[13px] font-semibold leading-[18px] text-app-text sm:mt-3.5 sm:text-[15px] sm:leading-[22px]">
        {song.title}
      </p>
      <p className="mt-0.5 truncate text-[11px] leading-[16px] text-app-muted sm:text-[12px] sm:leading-[18px]">
        {song.artist}
      </p>
      <p className={`mt-1.5 truncate text-[10px] leading-[14px] sm:mt-2.5 sm:text-[11px] sm:leading-[16px] ${tone}`}>
        {meta}
      </p>
    </Link>
  )
}

import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.js'
import { getErrorMessage } from '../../services/api.js'
import { userService } from '../../services/userService.js'

function formatMonth(value) {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export default function PublicContributorProfilePage() {
  const { username = 'bagja' } = useParams()
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    userService
      .profile(username)
      .then((data) => {
        if (active) {
          setProfile(data)
          setError('')
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Profil tidak dapat dimuat.'))
      })
    return () => {
      active = false
    }
  }, [username])

  const verified = profile?.verified
  const badge = verified ? `✓ VERIFIED ${(profile.verifiedCategory || 'MEMBER').toUpperCase()}` : 'CHORDIFY CONTRIBUTOR'

  return (
    <div className="pb-16">
      <section className="border-b border-white/5 bg-[#203a32]">
        <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-4 px-4 py-7 sm:flex-row sm:items-center sm:gap-6 sm:px-6 lg:px-9 lg:py-12">
          <div className="flex size-[72px] shrink-0 items-center justify-center rounded-full bg-[#315a52] shadow-lg shadow-black/25 sm:size-[128px]">
            <span className="font-display text-[30px] font-bold leading-none text-white sm:text-[54px]">
              {username.charAt(0).toUpperCase()}
            </span>
          </div>

          <div className="min-w-0">
            <p className="font-mono text-[9px] font-bold tracking-[0.08em] text-[#1ed760] sm:text-[10px]">
              CHORDIFY CONTRIBUTOR
            </p>
            <h1 className="mt-0.5 truncate text-[22px] font-bold leading-tight text-white sm:mt-1 sm:text-[36px]">
              {username}
            </h1>

            <span className="mt-2 inline-flex h-[24px] items-center rounded-full bg-[#183c55] px-3 font-mono text-[9px] font-bold tracking-wide text-[#60a5fa] sm:mt-2.5 sm:h-[28px] sm:px-3.5 sm:text-[10px]">
              {badge}
            </span>

            <p className="mt-2.5 max-w-[620px] text-[12px] leading-[18px] text-white/90 sm:mt-3 sm:text-[13px] sm:leading-[20px]">
              {profile?.bio || 'Guitar enthusiast sharing chords and discovering new music.'}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-9">
        {error && <p className="mt-6 text-[13px] text-[#ef4444]">{error}</p>}

        <div className="mt-7 flex flex-wrap gap-x-8 gap-y-2 font-mono text-[11px] font-medium text-app-muted">
          <span>{profile?.contributions ?? 0} CONTRIBUTIONS</span>
          <span>MEMBER SINCE {formatMonth(profile?.memberSince).toUpperCase()}</span>
          <span>{profile?.favorites ?? 0} FAVORITES</span>
        </div>

        <h2 className="mt-9 text-[22px] font-bold leading-tight text-app-text">
          Songs contributed
        </h2>

        <div className="mt-4 flex flex-col gap-3.5">
          {(profile?.songs || []).map((song) => (
            <div
              key={song.id}
              className="flex flex-col justify-between gap-3 rounded-[12px] border border-app-border/40 bg-app-card px-5 py-4 transition-all duration-200 ease-out hover:scale-[1.01] hover:border-app-accent/35 hover:bg-app-elevated/60 hover:shadow-lg hover:shadow-black/25 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <p className="truncate text-[14px] font-semibold leading-[20px] text-app-text">
                  {song.title} — {song.artist}
                </p>
                <p className="mt-0.5 text-[11px] leading-[18px] text-app-muted">
                  Guitar chords&nbsp; • &nbsp;Updated recently
                </p>
              </div>
              <Link
                to={ROUTES.SONG_DETAIL(song.id)}
                className="shrink-0 font-mono text-[11px] font-medium text-app-accent transition-opacity hover:opacity-80"
              >
                VIEW SONG&nbsp; →
              </Link>
            </div>
          ))}

          {profile && profile.songs.length === 0 && (
            <p className="rounded-[12px] border border-app-border/40 bg-app-card/50 py-10 text-center text-[13px] text-app-muted">
              Belum ada lagu yang dipublish.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

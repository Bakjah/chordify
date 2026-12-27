import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell.jsx'
import { ROUTES } from '../../constants/routes.js'
import { getErrorMessage } from '../../services/api.js'
import { contributionService } from '../../services/contributionService.js'
import { songService } from '../../services/songService.js'

function formatDate(value) {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export default function MyContributionsPage() {
  const [songs, setSongs] = useState([])
  const [total, setTotal] = useState(0)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(null)

  const load = useCallback(async () => {
    try {
      const data = await contributionService.mine({ page: 0, size: 50 })
      setSongs(data.content || [])
      setTotal(data.totalElements || 0)
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Kontribusi tidak dapat dimuat.'))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const removeSong = async (id) => {
    setDeleting(id)
    try {
      await songService.remove(id)
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Lagu tidak dapat dihapus.'))
    } finally {
      setDeleting(null)
    }
  }

  const published = songs.filter((song) => song.status === 'PUBLISHED').length
  const drafts = songs.length - published

  const stats = [
    { label: 'Total Songs', value: String(total) },
    { label: 'Published', value: String(published) },
    { label: 'Drafts', value: String(drafts) },
  ]

  return (
    <PageShell>
      <div className="mt-4 pb-12 sm:mt-6 sm:pb-16">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
          <div>
            <h1 className="text-[21px] font-bold leading-tight tracking-tight text-app-text sm:text-[34px]">
              My Contributions
            </h1>
            <p className="mt-1 text-[12px] leading-[18px] text-app-muted sm:text-[14px] sm:leading-[20px]">
              Manage the songs you've shared with the community.
            </p>
          </div>

          <Link
            to={ROUTES.ADD_SONG}
            className="inline-flex h-[40px] shrink-0 items-center justify-center rounded-[9px] bg-app-accent px-5 text-[12px] font-bold text-app-bg transition-all hover:brightness-110 sm:h-[44px] sm:rounded-[10px] sm:px-6 sm:text-[13px]"
          >
            +&nbsp; Add New Song
          </Link>
        </div>

        {error && <p className="mt-3 text-[13px] text-[#ef4444]">{error}</p>}

        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:mt-7 sm:gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-[10px] border border-app-border/50 bg-app-card p-3.5 sm:rounded-[12px] sm:p-5"
            >
              <p className="text-[20px] font-bold leading-tight text-app-text sm:text-[28px]">
                {stat.value}
              </p>
              <p className="mt-1 text-[10px] font-medium text-app-muted sm:mt-1.5 sm:text-[12px]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        <h2 className="mt-10 text-[20px] font-bold leading-tight text-app-text">
          Your submitted songs
        </h2>

        {songs.length === 0 ? (
          <p className="mt-4 rounded-[12px] border border-app-border/40 bg-app-card/50 py-10 text-center text-[13px] text-app-muted">
            Belum ada lagu yang kamu sumbangkan.
          </p>
        ) : (
          <div className="mt-4 flex flex-col gap-3.5">
            {songs.map((song) => (
              <div
                key={song.id}
                className="flex flex-col justify-between gap-4 rounded-[12px] border border-app-border/40 bg-app-card px-5 py-4 transition-all duration-200 ease-out hover:scale-[1.01] hover:border-app-accent/35 hover:bg-app-elevated/60 hover:shadow-lg hover:shadow-black/25 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    to={ROUTES.SONG_DETAIL(song.id)}
                    className="block truncate text-[15px] font-semibold leading-[22px] text-app-text transition-colors hover:text-app-accent"
                  >
                    {song.title} — {song.artist}
                  </Link>
                  <p className="mt-0.5 text-[12px] leading-[18px] text-app-muted">
                    Added {formatDate(song.createdAt)}&nbsp; • &nbsp;Guitar chords
                  </p>
                </div>

                <div className="flex items-center justify-between gap-6 sm:justify-end">
                  <span className="inline-flex h-[28px] items-center rounded-full bg-[#183c29] px-3.5 font-mono text-[10px] font-bold tracking-wide text-app-accent">
                    {song.status}
                  </span>

                  <div className="flex items-center gap-5 text-[12px] font-medium text-app-muted">
                    <Link
                      to={ROUTES.EDIT_SONG(song.id)}
                      className="transition-colors hover:text-app-text"
                    >
                      Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeSong(song.id)}
                      disabled={deleting === song.id}
                      className="transition-colors hover:text-[#ef4444] disabled:opacity-50"
                    >
                      {deleting === song.id ? 'Deleting…' : 'Delete'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  )
}

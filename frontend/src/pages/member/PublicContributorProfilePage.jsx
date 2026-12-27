import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import SongCover from '../../components/song/SongCover.jsx'
import { ROUTES } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { getErrorMessage } from '../../services/api.js'
import { userService } from '../../services/userService.js'

const PHOTO_ACCEPT = '.png,.jpg,.jpeg,.webp,.gif'
const PHOTO_MAX_BYTES = 5 * 1024 * 1024

function formatMonth(value) {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

export default function PublicContributorProfilePage() {
  const { username = 'bagja' } = useParams()
  const { user, updateUser } = useAuth()
  const [profile, setProfile] = useState(null)
  const [error, setError] = useState('')
  const [photoBusy, setPhotoBusy] = useState(false)
  const [photoNote, setPhotoNote] = useState('')
  const fileRef = useRef(null)

  const isOwnProfile = Boolean(user?.username) && user.username.toLowerCase() === username.toLowerCase()

  const handlePhotoPick = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (file.size > PHOTO_MAX_BYTES) {
      setError('Ukuran foto profil maksimal 5 MB.')
      return
    }
    setPhotoBusy(true)
    setError('')
    setPhotoNote('')
    try {
      const stored = await userService.uploadMyPhoto(file)
      setProfile((prev) => (prev ? { ...prev, profilePhotoUrl: stored.url } : prev))
      updateUser({ profilePhotoUrl: stored.url })
      setPhotoNote('Foto profil diperbarui.')
    } catch (err) {
      setError(getErrorMessage(err, 'Foto profil gagal diunggah.'))
    } finally {
      setPhotoBusy(false)
    }
  }

  const handleRemovePhoto = async () => {
    setPhotoBusy(true)
    setError('')
    setPhotoNote('')
    try {
      await userService.removeMyPhoto()
      setProfile((prev) => (prev ? { ...prev, profilePhotoUrl: null } : prev))
      updateUser({ profilePhotoUrl: null })
      setPhotoNote('Foto profil dihapus.')
    } catch (err) {
      setError(getErrorMessage(err, 'Foto profil gagal dihapus.'))
    } finally {
      setPhotoBusy(false)
    }
  }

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
  const roleLabel = profile?.role === 'ADMIN' ? 'CHORDIFY ADMIN' : 'CHORDIFY CONTRIBUTOR'
  const badge = verified
    ? `✓ VERIFIED ${(profile.verifiedCategory || 'MEMBER').toUpperCase()}`
    : roleLabel

  const stats = [
    { label: 'Contributions', value: profile?.contributions ?? 0 },
    { label: 'Favorites', value: profile?.favorites ?? 0 },
    { label: 'Member Since', value: formatMonth(profile?.memberSince) },
  ]

  return (
    <div className="animate-page-enter pb-16">
      {/* Hero Banner dengan gradasi lembut & pencahayaan halus */}
      <section className="relative overflow-hidden border-b border-white/[0.06] bg-gradient-to-b from-[#203a32] via-[#192e27] to-app-bg">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-24 size-[340px] rounded-full bg-app-accent/15 blur-[100px]"
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-col items-start gap-5 px-4 py-8 sm:flex-row sm:items-center sm:gap-7 sm:px-6 lg:px-9 lg:py-12">
          <div className="flex flex-col items-center gap-2">
            <div
              onClick={() => isOwnProfile && !photoBusy && fileRef.current?.click()}
              title={isOwnProfile ? 'Klik untuk ganti foto profil' : undefined}
              className={`group/avatar relative flex size-[84px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#315a52] shadow-[0_18px_45px_rgba(0,0,0,0.45)] ring-2 ring-white/15 sm:size-[124px] ${
                isOwnProfile ? 'cursor-pointer' : ''
              }`}
            >
              {profile?.profilePhotoUrl ? (
                <img
                  src={profile.profilePhotoUrl}
                  alt={username}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-display text-[34px] font-bold leading-none text-white sm:text-[50px]">
                  {username.charAt(0).toUpperCase()}
                </span>
              )}

              {isOwnProfile && (
                <>
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 opacity-0 transition-opacity duration-150 group-hover/avatar:opacity-100">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-white"
                      aria-hidden="true"
                    >
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                      <circle cx="12" cy="13" r="4" />
                    </svg>
                    <span className="mt-1 text-[10px] font-semibold text-white">
                      {photoBusy ? 'Uploading…' : 'Ganti foto'}
                    </span>
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept={PHOTO_ACCEPT}
                    onChange={handlePhotoPick}
                    className="hidden"
                  />
                </>
              )}
            </div>

            {isOwnProfile && (
              <div className="flex items-center gap-3 text-[11px]">
                <button
                  type="button"
                  disabled={photoBusy}
                  onClick={() => fileRef.current?.click()}
                  className="font-medium text-app-accent transition-opacity hover:underline disabled:opacity-50"
                >
                  {photoBusy ? 'Menyimpan…' : 'Upload foto'}
                </button>
                {profile?.profilePhotoUrl && (
                  <button
                    type="button"
                    disabled={photoBusy}
                    onClick={handleRemovePhoto}
                    className="text-app-muted transition-colors hover:text-[#ef4444] disabled:opacity-50"
                  >
                    Hapus
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-mono text-[9.5px] font-bold tracking-[0.12em] text-[#1ed760] sm:text-[10.5px]">
              {roleLabel}
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <h1 className="truncate text-[24px] font-bold leading-tight tracking-tight text-white sm:text-[36px]">
                {username}
              </h1>
              <span
                className={`inline-flex h-[24px] items-center rounded-full border px-3 font-mono text-[9.5px] font-bold tracking-wide sm:h-[26px] sm:text-[10px] ${
                  verified
                    ? 'border-[#60a5fa]/30 bg-[#183c55]/90 text-[#60a5fa]'
                    : 'border-app-accent/25 bg-[#183c29]/90 text-app-accent'
                }`}
              >
                {badge}
              </span>
            </div>

            <p className="mt-2.5 max-w-[600px] text-[13px] leading-[20px] text-white/80 sm:text-[14px]">
              {profile?.bio || 'Guitar enthusiast sharing chords and discovering new music.'}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-9">
        {photoNote && (
          <p className="mt-5 rounded-[10px] border border-app-accent/25 bg-app-accent/10 px-4 py-2.5 text-[12.5px] text-app-accent">
            {photoNote}
          </p>
        )}
        {error && (
          <p className="mt-5 rounded-[10px] border border-red-500/25 bg-red-500/10 px-4 py-3 text-[13px] text-red-300">
            {error}
          </p>
        )}

        {/* Kartu statistik profil */}
        <div className="mt-6 grid grid-cols-3 gap-2.5 sm:gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-[12px] border border-app-border/50 bg-app-card/90 p-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-app-accent/35 hover:shadow-lg hover:shadow-black/25 sm:p-5"
            >
              <p className="truncate text-[18px] font-bold leading-tight tracking-tight text-app-text sm:text-[26px]">
                {stat.value}
              </p>
              <p className="mt-1 font-mono text-[9.5px] font-medium uppercase tracking-[0.06em] text-app-muted sm:mt-1.5 sm:text-[10.5px]">
                {stat.label}
              </p>
            </div>
          ))}
        </div>

        {/* Daftar lagu kontribusi */}
        <div className="mt-8 flex items-center justify-between sm:mt-10">
          <h2 className="text-[18px] font-bold leading-tight text-app-text sm:text-[22px]">
            Songs contributed
          </h2>
          <span className="font-mono text-[10.5px] text-app-muted">
            {(profile?.songs || []).length} songs
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-2.5 sm:gap-3">
          {(profile?.songs || []).map((song) => (
            <Link
              key={song.id}
              to={ROUTES.SONG_DETAIL(song.id)}
              className="group flex items-center gap-3.5 rounded-[12px] border border-app-border/40 bg-app-card p-3 transition-all duration-200 ease-out hover:scale-[1.01] hover:border-app-accent/35 hover:bg-app-elevated hover:shadow-lg hover:shadow-black/25 sm:gap-4 sm:p-3.5"
            >
              <SongCover
                cover={song.cover}
                artwork={song.artwork}
                title={song.title}
                className="size-[46px] shrink-0 rounded-[8px] sm:size-[54px]"
                iconClassName="text-[18px] sm:text-[22px]"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-semibold leading-[19px] text-app-text transition-colors group-hover:text-app-accent sm:text-[15px] sm:leading-[22px]">
                  {song.title}
                </p>
                <p className="mt-0.5 truncate text-[11.5px] leading-[17px] text-app-muted sm:text-[12px]">
                  {song.artist}&nbsp; • &nbsp;Guitar chords
                </p>
              </div>

              <span className="shrink-0 font-mono text-[10.5px] font-medium text-app-accent transition-transform duration-150 group-hover:translate-x-0.5 sm:text-[11px]">
                VIEW&nbsp;→
              </span>
            </Link>
          ))}

          {profile && profile.songs.length === 0 && (
            <div className="rounded-[12px] border border-app-border/40 bg-app-card/60 px-6 py-12 text-center">
              <p className="text-[14px] font-medium text-app-text">Belum ada lagu yang dipublish</p>
              <p className="mt-1 text-[12px] text-app-muted">
                Lagu yang dibagikan oleh @{username} akan muncul di sini.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

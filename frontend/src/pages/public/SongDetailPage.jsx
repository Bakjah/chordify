import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell.jsx'
import PlaybackPanel from '../../components/song/PlaybackPanel.jsx'
import ReportSongModal from '../../components/song/ReportSongModal.jsx'
import SongCover from '../../components/song/SongCover.jsx'
import SelectDropdown from '../../components/ui/SelectDropdown.jsx'
import { ROUTES } from '../../constants/routes.js'
import { useAuth } from '../../hooks/useAuth.js'
import { getErrorMessage } from '../../services/api.js'
import { libraryService } from '../../services/libraryService.js'
import { reportService } from '../../services/reportService.js'
import { songService } from '../../services/songService.js'
import { applyCapo, keyLabel, transposeChord } from '../../utils/chordTransposer.js'
import { splitInlineChords } from '../../utils/lyricsParser.js'
import { timeAgo } from '../../utils/formatTime.js'

const CAPO_OPTIONS = ['No Capo', 'Capo 1', 'Capo 2', 'Capo 3', 'Capo 4', 'Capo 5']

// Nada dasar tiap kunci, dipakai untuk menampilkan tombol transpose.
const KEY_SEMITONE = {
  C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5,
  'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11,
}

function ControlChip({ children, className = '' }) {
  return (
    <div className={`flex h-[30px] items-center rounded-[8px] bg-app-elevated px-[12px] ${className}`}>
      {children}
    </div>
  )
}

export default function SongDetailPage() {
  const { id } = useParams()
  const { isAuthenticated } = useAuth()
  const [song, setSong] = useState(null)
  const [error, setError] = useState('')

  const [semitones, setSemitones] = useState(0)
  const [capo, setCapo] = useState(0)
  const [fontSize, setFontSize] = useState(16)
  const [showReport, setShowReport] = useState(false)
  const [reportNote, setReportNote] = useState(null)

  const [favoriteIds, setFavoriteIds] = useState([])
  const [playlists, setPlaylists] = useState([])
  const [openMenu, setOpenMenu] = useState(false)
  const [libraryError, setLibraryError] = useState('')
  const [libraryNote, setLibraryNote] = useState('')

  useEffect(() => {
    let aktif = true
    songService
      .detail(id)
      .then((data) => {
        if (!aktif) return
        setSong(data)
        setCapo(data.capo || 0)
        setError('')
      })
      .catch((err) => {
        if (aktif) setError(getErrorMessage(err, 'Lagu tidak ditemukan.'))
      })
    return () => {
      aktif = false
    }
  }, [id])

  // Member yang masuk: cek status favorit dan catat riwayat dilihat.
  useEffect(() => {
    if (!isAuthenticated) return undefined
    let aktif = true
    libraryService
      .favorites()
      .then((data) => {
        if (aktif) setFavoriteIds(data.map((item) => item.id))
      })
      .catch(() => {
        // Status favorit tidak boleh membuat halaman gagal dibuka.
      })
    libraryService.recordView(id).catch(() => {
      // Riwayat hanya pelengkap; kegagalan pencatatan tidak dihiraukan.
    })
    return () => {
      aktif = false
    }
  }, [id, isAuthenticated])

  const isFavorite = favoriteIds.includes(Number(id))

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        await libraryService.removeFavorite(id)
        setFavoriteIds((prev) => prev.filter((value) => value !== Number(id)))
      } else {
        await libraryService.addFavorite(id)
        setFavoriteIds((prev) => [...prev, Number(id)])
      }
      setLibraryError('')
    } catch (err) {
      setLibraryError(getErrorMessage(err, 'Favorit tidak dapat diperbarui.'))
    }
  }

  const togglePlaylistMenu = async () => {
    const next = !openMenu
    setOpenMenu(next)
    if (next && playlists.length === 0) {
      try {
        setPlaylists(await libraryService.playlists())
      } catch (err) {
        setLibraryError(getErrorMessage(err, 'Playlist tidak dapat dimuat.'))
      }
    }
  }

  const addToPlaylist = async (playlistId, title) => {
    try {
      await libraryService.addSongToPlaylist(playlistId, id)
      setLibraryError('')
      setLibraryNote(`Ditambahkan ke playlist "${title}".`)
      setOpenMenu(false)
    } catch (err) {
      setLibraryNote('')
      setLibraryError(getErrorMessage(err, 'Lagu tidak dapat ditambahkan.'))
    }
  }

  // Tombol ⋯ : salin tautan lagu supaya mudah dibagikan.
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setLibraryError('')
      setLibraryNote('Tautan lagu disalin ke clipboard.')
    } catch {
      setLibraryNote('')
      setLibraryError('Tautan tidak dapat disalin.')
    }
  }

  const submitReport = async ({ category, details }) => {
    if (!isAuthenticated) {
      setReportNote({ tone: 'error', text: 'Login dulu untuk melaporkan lagu ini.' })
      return
    }
    try {
      await reportService.submit({ songId: Number(id), category, details })
      setShowReport(false)
      setReportNote({ tone: 'success', text: 'Laporan terkirim. Terima kasih!' })
    } catch (err) {
      setReportNote({ tone: 'error', text: getErrorMessage(err, 'Laporan gagal dikirim.') })
    }
  }

  const baseSemitone = useMemo(() => {
    const root = (song?.key || '').split(' ')[0]
    return KEY_SEMITONE[root] ?? 0
  }, [song?.key])

  const chords = useMemo(
    () =>
      (song?.lyrics || []).map(({ chord, line }) => {
        // Kurung siku dibuang tapi spasi di depan/antar-chord dipertahankan.
        const label = String(chord || '').replace(/\[([^\]]+)\]/g, '$1')
        return {
          chord: transposeChord(applyCapo(label, capo), semitones),
          // Chord yang ditulis di dalam baris lirik tetap di tempatnya.
          segments: splitInlineChords(line).map((segment) =>
            segment.type === 'chord'
              ? { ...segment, value: transposeChord(applyCapo(segment.value, capo), semitones) }
              : segment
          ),
        }
      }),
    [song?.lyrics, capo, semitones]
  )

  if (error) {
    return (
      <PageShell>
        <p className="mt-[28px] text-[14px] text-app-muted">{error}</p>
      </PageShell>
    )
  }

  if (!song) {
    return (
      <PageShell>
        <p className="mt-[28px] text-[14px] text-app-muted">Memuat lagu…</p>
      </PageShell>
    )
  }

  const contributorName = song.contributor?.replace('@', '') || ''

  return (
    <PageShell wide>
      <div className="mt-4 pb-12 sm:mt-5 sm:pb-16">
        {/* Hero */}
        <section className="flex flex-col justify-between gap-4 rounded-[14px] border border-white/5 bg-[#203a32] p-4 sm:flex-row sm:items-center sm:gap-5 sm:rounded-[16px] sm:p-6">
          <div className="flex min-w-0 items-center gap-3.5 sm:gap-5">
            <SongCover
              cover={song.cover}
              artwork={song.artwork}
              title={song.title}
              className="size-[72px] shrink-0 rounded-[10px] shadow-md shadow-black/25 sm:size-[132px] sm:rounded-[12px]"
              iconClassName="text-[28px] sm:text-[42px]"
            />

            <div className="min-w-0">
              <p className="truncate font-mono text-[9px] font-bold tracking-[0.06em] text-[#1ed760] sm:text-[10px]">
                SONG CHORDS&nbsp;&nbsp;/&nbsp;&nbsp;
                {song.verified ? 'VERIFIED CONTRIBUTION' : 'COMMUNITY CONTRIBUTION'}
              </p>
              <h1 className="mt-0.5 truncate text-[19px] font-bold leading-tight text-app-text sm:mt-1 sm:text-[34px]">
                {song.title}
              </h1>
              <p className="mt-0.5 truncate text-[12px] leading-[18px] text-app-text/90 sm:mt-1 sm:text-[14px]">
                {song.artist}&nbsp;&nbsp;•&nbsp;&nbsp;{song.genre}&nbsp;&nbsp;•&nbsp;&nbsp;
                {song.difficulty}
              </p>
              <p className="mt-0.5 text-[11px] font-medium leading-[18px] text-[#1ed760] sm:mt-1 sm:text-[12px]">
                ✓&nbsp;&nbsp;
                {song.verified ? 'Official Artist contribution' : 'Community contribution'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end sm:gap-2">
            <button
              type="button"
              onClick={() => setShowReport(true)}
              className="rounded-[8px] border border-[#454545] bg-[#292929] px-3 py-1.5 text-[11px] font-semibold leading-[16px] text-[#ebebeb] transition-colors hover:border-[#606060] hover:bg-[#333333] sm:px-3.5 sm:py-2 sm:text-[12px]"
            >
              Report song
            </button>

            {reportNote && (
              <p
                className={`max-w-[300px] text-[11px] leading-[16px] sm:text-right ${
                  reportNote.tone === 'success' ? 'text-[#1ed760]' : 'text-[#ef4444]'
                }`}
              >
                {reportNote.text}
              </p>
            )}
          </div>
        </section>

        {/* Kontrol chord */}
        <section className="mt-4 rounded-[12px] border border-app-border/50 bg-app-card p-3.5 sm:mt-5 sm:px-5 sm:py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 sm:gap-x-8 sm:gap-y-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 sm:gap-x-7">
              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-muted">
                  TRANSPOSE
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <ControlChip className="w-[34px] justify-center !px-0 transition-colors hover:bg-[#333333]">
                    <button
                      type="button"
                      onClick={() => setSemitones((value) => value - 1)}
                      className="h-full w-full text-[20px] font-medium leading-none text-app-text"
                    >
                      −
                    </button>
                  </ControlChip>
                  <ControlChip className="min-w-[82px] justify-center px-2.5">
                    <span className="font-mono text-[12px] font-medium text-app-accent">
                      {keyLabel(baseSemitone + semitones)}
                    </span>
                  </ControlChip>
                  <ControlChip className="w-[34px] justify-center !px-0 transition-colors hover:bg-[#333333]">
                    <button
                      type="button"
                      onClick={() => setSemitones((value) => value + 1)}
                      className="h-full w-full text-[20px] font-medium leading-none text-app-text"
                    >
                      +
                    </button>
                  </ControlChip>
                </div>
              </div>

              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-muted">
                  CAPO
                </p>
                <SelectDropdown
                  value={capo}
                  onChange={(val) => setCapo(Number(val))}
                  options={CAPO_OPTIONS.map((item, index) => ({ value: index, label: item }))}
                  className="mt-1.5 w-[118px]"
                  buttonClassName="h-[30px] rounded-[8px] border border-transparent bg-app-elevated px-3 text-[11px] hover:bg-[#333333]"
                />
              </div>

              <div>
                <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-muted">
                  LYRICS SIZE
                </p>
                <div className="mt-1.5 flex items-center gap-2">
                  <ControlChip className="w-[34px] justify-center !px-0 transition-colors hover:bg-[#333333]">
                    <button
                      type="button"
                      onClick={() => setFontSize((value) => Math.max(12, value - 1))}
                      className="h-full w-full text-[12px] text-app-text"
                    >
                      A−
                    </button>
                  </ControlChip>
                  <ControlChip className="w-[34px] justify-center !px-0 transition-colors hover:bg-[#333333]">
                    <button
                      type="button"
                      onClick={() => setFontSize((value) => Math.min(24, value + 1))}
                      className="h-full w-full text-[12px] text-app-text"
                    >
                      A+
                    </button>
                  </ControlChip>
                </div>
              </div>
            </div>

            <div className="relative z-20 flex flex-wrap items-center gap-5 text-[13px] font-medium leading-[20px] text-app-text">
              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    onClick={toggleFavorite}
                    className={`transition-colors hover:text-app-accent ${
                      isFavorite ? 'text-app-accent' : ''
                    }`}
                  >
                    {isFavorite ? '♥ Favorite' : '♡ Favorite'}
                  </button>

                  <div className="relative">
                    <button
                      type="button"
                      onClick={togglePlaylistMenu}
                      className="transition-colors hover:text-app-accent"
                    >
                      + Playlist
                    </button>
                    {openMenu && (
                      <div className="animate-dropdown-enter absolute right-0 top-[30px] z-30 w-[224px] overflow-hidden rounded-[12px] border border-white/10 bg-[#1e1e1e] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ring-1 ring-black/40">
                        <p className="px-2.5 pb-1.5 pt-1 font-mono text-[9px] font-bold tracking-[0.08em] text-app-muted">
                          ADD TO PLAYLIST
                        </p>
                        <div className="mb-1 h-px w-full bg-white/[0.08]" />
                        {playlists.length === 0 ? (
                          <p className="px-2.5 py-2.5 text-[12px] leading-[16px] text-app-muted">
                            Belum ada playlist.
                          </p>
                        ) : (
                          playlists.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => addToPlaylist(item.id, item.title)}
                              className="flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-[12.5px] font-medium leading-[18px] text-app-text/90 transition-colors hover:bg-white/[0.07] hover:text-app-accent"
                            >
                              <span className="text-[13px] text-app-accent">+</span>
                              <span className="truncate">{item.title}</span>
                            </button>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <span className="text-app-muted">Log in to save songs</span>
              )}
              <button
                type="button"
                onClick={copyLink}
                title="Salin tautan lagu"
                className="flex size-[30px] items-center justify-center rounded-[8px] transition-colors hover:bg-app-elevated"
              >
                ⋯
              </button>
            </div>
          </div>

          {(libraryError || libraryNote) && (
            <p
              className={`mt-2.5 text-[11px] leading-[16px] ${
                libraryError ? 'text-[#ef4444]' : 'text-app-accent'
              }`}
            >
              {libraryError || libraryNote}
            </p>
          )}
        </section>

        {/* Isi: lirik + panel samping */}
        <section className="mt-4 grid grid-cols-1 gap-4 sm:mt-5 sm:gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-h-[320px] max-h-[600px] overflow-y-auto rounded-[14px] border border-app-border/50 bg-app-card p-4 sm:min-h-[480px] sm:max-h-[640px] sm:p-7">
            <p className="font-mono text-[11px] font-bold tracking-[0.06em] text-app-muted">
              LYRICS &amp; CHORDS
            </p>
            <div className="mt-6 flex flex-col gap-3">
              {chords.length === 0 && (
                <p className="text-[13px] leading-[20px] text-app-muted">
                  Lirik dan chord untuk lagu ini belum tersedia.
                </p>
              )}
              {chords.map((row, index) => (
                <div key={`${row.chord}-${index}`}>
                  {row.chord && row.chord.trim() && (
                    <p
                      className="whitespace-pre-wrap font-mono font-medium text-app-accent"
                      style={{ fontSize: `${fontSize}px`, lineHeight: '1.5' }}
                    >
                      {row.chord}
                    </p>
                  )}
                  <p
                    className="whitespace-pre-wrap text-app-text"
                    style={{ fontSize: `${fontSize}px`, lineHeight: '1.55' }}
                  >
                    {row.segments.map((segment, segmentIndex) =>
                      segment.type === 'chord' ? (
                        <span
                          key={segmentIndex}
                          className="font-mono font-medium text-app-accent"
                        >
                          {segment.value}
                        </span>
                      ) : (
                        <span key={segmentIndex}>{segment.value}</span>
                      )
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-5">
            {/* Pemutar */}
            <PlaybackPanel song={song} />

            {/* Kontributor */}
            <div className="rounded-[14px] border border-app-border/50 bg-app-card p-6">
              <p className="font-mono text-[11px] font-bold tracking-[0.06em] text-app-muted">
                CONTRIBUTOR
              </p>
              <div className="mt-4 flex items-center gap-3.5">
                <div
                  className="flex size-[50px] shrink-0 items-center justify-center rounded-full"
                  style={{ backgroundColor: song.artwork }}
                >
                  <span className="text-[20px] font-bold leading-none text-white">
                    {song.artist.charAt(0)}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-semibold leading-[22px] text-app-text">
                    {song.verified ? `${song.artist} Official` : contributorName || 'Chordify Community'}
                  </p>
                  {song.verified && (
                    <span className="mt-1 inline-flex h-[18px] items-center justify-center rounded-full bg-app-verified px-2.5 text-[9px] font-semibold leading-none text-white">
                      ✓ ARTIST
                    </span>
                  )}
                </div>
              </div>
              <div className="my-4 h-px w-full bg-app-border/80" />
              <p className="text-[12px] leading-[19px] text-app-muted">
                {song.verified ? 'Official artist arrangement.' : 'Community arrangement.'}
                {(song.updatedAt || song.createdAt) && ` Updated ${timeAgo(song.updatedAt || song.createdAt)}.`}
              </p>
              {contributorName && (
                <Link
                  to={ROUTES.PROFILE(contributorName)}
                  className="mt-5 inline-block font-mono text-[11px] font-medium text-app-accent transition-opacity hover:opacity-80"
                >
                  VIEW PROFILE&nbsp;&nbsp;→
                </Link>
              )}
            </div>

            {/* Tips */}
            <div className="rounded-[14px] border border-app-border/50 bg-app-card p-6">
              <p className="font-mono text-[11px] font-bold tracking-[0.06em] text-app-accent">
                PLAYING TIP
              </p>
              <p className="mt-2.5 text-[13px] leading-[20px] text-app-text/90">
                Keep your phone in portrait mode. Use transpose controls to match your vocal range.
              </p>
            </div>
          </div>
        </section>
      </div>

      {showReport && (
        <ReportSongModal onClose={() => setShowReport(false)} onSubmit={submitReport} />
      )}
    </PageShell>
  )
}

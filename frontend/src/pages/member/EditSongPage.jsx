import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell.jsx'
import SongCover from '../../components/song/SongCover.jsx'
import { ROUTES } from '../../constants/routes.js'
import { getErrorMessage } from '../../services/api.js'
import { genreService } from '../../services/genreService.js'
import { songService } from '../../services/songService.js'
import { CHORD_KEYS } from '../../utils/chordTransposer.js'
import { timeAgo } from '../../utils/formatTime.js'
import { formatLyrics, parseLyrics, splitInlineChords } from '../../utils/lyricsParser.js'

// Berkas audio & gambar cover yang boleh diunggah, sama dengan yang diterima backend.
const AUDIO_ACCEPT = '.mp3,.mp4,.m4a,.mp4a,.aac,.wav,.ogg,.flac'
const AUDIO_MAX_BYTES = 25 * 1024 * 1024
const COVER_ACCEPT = '.png,.jpg,.jpeg,.webp,.gif'
const COVER_MAX_BYTES = 5 * 1024 * 1024

const KEY_OPTIONS = CHORD_KEYS.flatMap((note) => [`${note} Major`, `${note} Minor`])
const DIFFICULTY_OPTIONS = ['Beginner', 'Easy', 'Intermediate', 'Advanced']
const DEFAULT_GENRES = ['Pop', 'Pop Rock', 'Rock', 'Indie', 'Alternative', 'Acoustic']
const CAPO_OPTIONS = Array.from({ length: 12 }, (_, index) => index)

// Chip chord cepat di toolbar editor: klik untuk menyisipkan "[X]" di posisi kursor.
const QUICK_CHORDS = ['C', 'G', 'D', 'Am', 'Em', 'F']

const STATUS_LABEL = {
  PUBLISHED: 'PUBLISHED',
  PENDING: 'IN REVIEW',
  REJECTED: 'REJECTED',
  DRAFT: 'DRAFT',
}

const FIELD =
  'mt-1.5 h-[44px] w-full rounded-[8px] border border-white/5 bg-[#1f1f1f] px-3.5 text-[13px] leading-[20px] text-app-text outline-none transition-colors focus:border-app-accent'

const EMPTY_FORM = {
  title: '',
  artist: '',
  genre: '',
  key: '',
  difficulty: 'Beginner',
  capo: 0,
  lyrics: '',
}

// Frame Figma "Desktop / 08 Edit Song". Shell aplikasi tetap dipakai (sidebar
// + top bar), isi form mengikuti desain frame tersebut.
export default function EditSongPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const lyricsRef = useRef(null)

  const [song, setSong] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [initialForm, setInitialForm] = useState(EMPTY_FORM)
  const [genres, setGenres] = useState(DEFAULT_GENRES)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [audioFile, setAudioFile] = useState(null)
  const [coverFile, setCoverFile] = useState(null)
  const [coverPreview, setCoverPreview] = useState('')

  useEffect(() => {
    if (!coverFile) {
      setCoverPreview('')
      return undefined
    }
    const url = URL.createObjectURL(coverFile)
    setCoverPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [coverFile])

  useEffect(() => {
    let aktif = true
    songService
      .detail(id)
      .then((data) => {
        if (!aktif) return
        const loaded = {
          title: data.title || '',
          artist: data.artist || '',
          genre: data.genre || '',
          key: data.key || '',
          difficulty: data.difficulty || 'Beginner',
          capo: data.capo || 0,
          lyrics: formatLyrics(data.lyrics),
        }
        setSong(data)
        setForm(loaded)
        setInitialForm(loaded)
      })
      .catch((err) => {
        if (aktif) setMessage(getErrorMessage(err, 'Lagu tidak ditemukan.'))
      })
    genreService
      .list()
      .then((data) => {
        if (!aktif || !Array.isArray(data)) return
        const names = data.map((item) => item.name).filter(Boolean)
        setGenres([...new Set([...names, ...DEFAULT_GENRES])].sort((a, b) => a.localeCompare(b)))
      })
      .catch(() => {})
    return () => {
      aktif = false
    }
  }, [id])

  const update = (field) => (event) => {
    const value = field === 'capo' ? Number(event.target.value) : event.target.value
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const dirty = useMemo(
    () => JSON.stringify(form) !== JSON.stringify(initialForm) || Boolean(audioFile) || Boolean(coverFile),
    [form, initialForm, audioFile, coverFile]
  )

  // Progresi chord dibaca langsung dari editor lirik, urut kemunculan & unik.
  const progression = useMemo(() => {
    const seen = []
    for (const row of parseLyrics(form.lyrics)) {
      if (row.chord && row.chord.trim()) {
        for (const token of row.chord.trim().split(/\s+/)) {
          if (!seen.includes(token)) seen.push(token)
        }
      }
      for (const segment of splitInlineChords(row.line)) {
        if (segment.type === 'chord' && !seen.includes(segment.value)) seen.push(segment.value)
      }
    }
    return seen
  }, [form.lyrics])

  // Opsi key tetap memuat key lama walau formatnya berbeda dari daftar standar.
  const keyOptions = useMemo(
    () => (form.key && !KEY_OPTIONS.includes(form.key) ? [form.key, ...KEY_OPTIONS] : KEY_OPTIONS),
    [form.key]
  )
  const genreOptions = useMemo(
    () => (form.genre && !genres.includes(form.genre) ? [form.genre, ...genres] : genres),
    [form.genre, genres]
  )

  const insertChord = (chord) => {
    const textarea = lyricsRef.current
    const marker = `[${chord}]`
    setForm((prev) => {
      const start = textarea ? textarea.selectionStart : prev.lyrics.length
      const end = textarea ? textarea.selectionEnd : prev.lyrics.length
      const lyrics = prev.lyrics.slice(0, start) + marker + prev.lyrics.slice(end)
      requestAnimationFrame(() => {
        if (!textarea) return
        textarea.focus()
        textarea.selectionStart = textarea.selectionEnd = start + marker.length
      })
      return { ...prev, lyrics }
    })
  }

  const resetChanges = () => {
    setForm(initialForm)
    setAudioFile(null)
    setCoverFile(null)
    setMessage('Perubahan dibatalkan.')
  }

  const pickCover = (event) => {
    const file = event.target.files?.[0]
    setMessage('')
    if (!file) {
      setCoverFile(null)
      return
    }
    if (file.size > COVER_MAX_BYTES) {
      setCoverFile(null)
      setMessage('Ukuran foto cover maksimal 5 MB.')
      return
    }
    setCoverFile(file)
  }

  const removeCover = async () => {
    try {
      await songService.removeCover(id)
      setSong((prev) => ({ ...prev, cover: null }))
      setCoverFile(null)
      setMessage('Foto cover dihapus (kembali ke logo musik).')
    } catch (err) {
      setMessage(getErrorMessage(err, 'Foto cover tidak dapat dihapus.'))
    }
  }

  const pickAudio = (event) => {
    const file = event.target.files?.[0]
    setMessage('')
    if (!file) {
      setAudioFile(null)
      return
    }
    if (file.size > AUDIO_MAX_BYTES) {
      setAudioFile(null)
      setMessage('Ukuran audio maksimal 25 MB.')
      return
    }
    setAudioFile(file)
  }

  const removeAudio = async () => {
    try {
      await songService.removeMedia(id)
      setSong((prev) => ({ ...prev, audio: null, audioName: null }))
      setMessage('Audio playback dihapus.')
    } catch (err) {
      setMessage(getErrorMessage(err, 'Audio tidak dapat dihapus.'))
    }
  }

  const save = async () => {
    if (!form.title.trim() || !form.artist.trim() || !form.genre) {
      setMessage('Judul, artis, dan genre wajib diisi.')
      return
    }
    setSaving(true)
    setMessage('')
    try {
      await songService.update(id, {
        title: form.title,
        artist: form.artist,
        genre: form.genre,
        key: form.key,
        difficulty: form.difficulty,
        artwork: song?.artwork || '#315a52',
        capo: Number(form.capo) || 0,
        lyrics: parseLyrics(form.lyrics),
      })
      // Cover & audio baru dipasang setelah data lagu tersimpan.
      if (coverFile) {
        await songService.uploadCover(id, coverFile)
      }
      if (audioFile) {
        await songService.uploadMedia(id, audioFile)
      }
      navigate(ROUTES.CONTRIBUTIONS)
    } catch (err) {
      setMessage(getErrorMessage(err, 'Perubahan tidak dapat disimpan.'))
      setSaving(false)
    }
  }

  const statusLabel = STATUS_LABEL[song?.status] || song?.status || 'DRAFT'
  const lastUpdated = timeAgo(song?.updatedAt || song?.createdAt)

  return (
    <PageShell wide>
      <div className="mt-6 pb-16">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[10px] font-medium tracking-[0.08em] text-app-muted">
              CONTRIBUTOR WORKSPACE
            </p>
            <h1 className="mt-1 text-[28px] font-bold leading-tight tracking-tight text-app-text sm:text-[32px]">
              Edit song
            </h1>
            <p className="mt-1 text-[14px] leading-[20px] text-app-muted">
              Update the song details, chords, and lyrics before submitting your changes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex h-[32px] items-center rounded-full border border-app-border/60 bg-app-card px-3.5 font-mono text-[11px] font-medium text-app-muted">
              {statusLabel}
            </span>
            <Link
              to={ROUTES.SONG_DETAIL(id)}
              target="_blank"
              rel="noreferrer"
              className="flex h-[40px] items-center justify-center rounded-[9px] border border-app-border/60 bg-app-card px-4 text-[13px] font-medium text-app-text transition-colors hover:bg-app-elevated"
            >
              Preview
            </Link>
            <button
              type="button"
              onClick={save}
              disabled={saving || !song}
              className="h-[40px] rounded-[9px] bg-app-accent px-5 text-[13px] font-bold text-app-bg transition-all hover:brightness-110 disabled:opacity-60"
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </div>

        {message && (
          <p className="mt-3 text-[12px] leading-[20px] text-app-accent">{message}</p>
        )}

        <div className="mt-6 grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_350px]">
          <div className="flex flex-col gap-5">
            {/* Song details */}
            <section className="rounded-[14px] border border-app-border/50 bg-app-card p-6">
              <h2 className="text-[16px] font-semibold leading-[23px] text-app-text">
                Song details
              </h2>
              <p className="mt-0.5 text-[12px] leading-[20px] text-app-muted">
                Keep the song information accurate and easy to discover.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-medium text-app-text" htmlFor="edit-title">
                    Song title
                  </label>
                  <input id="edit-title" className={FIELD} value={form.title} onChange={update('title')} />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-app-text" htmlFor="edit-artist">
                    Artist / band
                  </label>
                  <input id="edit-artist" className={FIELD} value={form.artist} onChange={update('artist')} />
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <label className="block text-[12px] font-medium text-app-text" htmlFor="edit-key">
                    Original key
                  </label>
                  <div className="relative">
                    <select id="edit-key" className={`${FIELD} appearance-none pr-8`} value={form.key} onChange={update('key')}>
                      <option value="">Choose a key</option>
                      {keyOptions.map((key) => (
                        <option key={key} value={key}>{key}</option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute right-3 top-[17px] text-[13px] text-app-muted">▾</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-app-text" htmlFor="edit-capo">
                    Capo
                  </label>
                  <div className="relative">
                    <select id="edit-capo" className={`${FIELD} appearance-none pr-8`} value={form.capo} onChange={update('capo')}>
                      {CAPO_OPTIONS.map((value) => (
                        <option key={value} value={value}>{value === 0 ? 'No capo' : `Capo ${value}`}</option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute right-3 top-[17px] text-[13px] text-app-muted">▾</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-app-text" htmlFor="edit-genre">
                    Genre
                  </label>
                  <div className="relative">
                    <select id="edit-genre" className={`${FIELD} appearance-none pr-8`} value={form.genre} onChange={update('genre')}>
                      <option value="">Choose a genre</option>
                      {genreOptions.map((genre) => (
                        <option key={genre} value={genre}>{genre}</option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute right-3 top-[17px] text-[13px] text-app-muted">▾</span>
                  </div>
                </div>

                <div>
                  <label className="block text-[12px] font-medium text-app-text" htmlFor="edit-difficulty">
                    Difficulty
                  </label>
                  <div className="relative">
                    <select id="edit-difficulty" className={`${FIELD} appearance-none pr-8`} value={form.difficulty} onChange={update('difficulty')}>
                      {DIFFICULTY_OPTIONS.map((level) => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute right-3 top-[17px] text-[13px] text-app-muted">▾</span>
                  </div>
                </div>
              </div>
            </section>

            {/* Chord progression */}
            <section className="rounded-[14px] border border-app-border/50 bg-app-card p-6">
              <h2 className="text-[16px] font-semibold leading-[23px] text-app-text">
                Chord progression
              </h2>
              <p className="mt-0.5 text-[12px] leading-[20px] text-app-muted">
                Dibaca otomatis dari chord yang kamu tulis di editor lirik.
              </p>

              <div className="mt-4 flex flex-wrap gap-2.5">
                {progression.length === 0 && (
                  <p className="text-[12px] text-app-muted">Belum ada chord di lirik.</p>
                )}
                {progression.map((chord) => (
                  <span
                    key={chord}
                    className="inline-flex h-[38px] min-w-[56px] items-center justify-center rounded-[8px] border border-white/5 bg-[#1b1b1b] px-3 font-mono text-[15px] font-medium text-app-text"
                  >
                    {chord}
                  </span>
                ))}
              </div>

              <p className="mt-3 text-[11px] leading-[18px] text-app-muted">
                Tip: tulis chord di baris sendiri di atas lirik, atau di dalam kurung siku seperti [G].
              </p>
            </section>

            {/* Lyrics editor */}
            <section className="rounded-[14px] border border-app-border/50 bg-app-card p-6">
              <h2 className="text-[16px] font-semibold leading-[23px] text-app-text">
                Lyrics &amp; chords
              </h2>
              <p className="mt-0.5 text-[12px] leading-[20px] text-app-muted">
                Use chord markers above the lyric line they belong to.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-2 rounded-[8px] border border-white/5 bg-[#1b1b1b] px-3.5 py-2">
                <span className="font-mono text-[11px] text-app-muted">[♬]</span>
                {QUICK_CHORDS.map((chord) => (
                  <button
                    key={chord}
                    type="button"
                    onClick={() => insertChord(chord)}
                    title={`Sisipkan [${chord}]`}
                    className="h-[26px] min-w-[34px] rounded-[6px] bg-[#262626] px-2 font-mono text-[12px] text-app-text transition-colors hover:bg-[#333333] hover:text-app-accent"
                  >
                    {chord}
                  </button>
                ))}
                <span className="ml-auto hidden font-mono text-[9px] tracking-[0.06em] text-app-muted sm:inline">
                  CHORD / LYRICS EDITOR
                </span>
              </div>

              <div className="mt-3 rounded-[8px] border border-white/5 bg-[#1b1b1b] p-4 focus-within:border-app-accent/70">
                <textarea
                  ref={lyricsRef}
                  id="edit-lyrics"
                  className="h-[200px] w-full resize-y bg-transparent font-mono text-[13px] leading-[22px] text-app-text outline-none placeholder:text-app-muted"
                  value={form.lyrics}
                  onChange={update('lyrics')}
                  placeholder={'[G]\nBaris lirik pertama'}
                />
              </div>
            </section>

            {/* Cover image */}
            <section className="rounded-[14px] border border-app-border/50 bg-app-card p-6">
              <h2 className="text-[16px] font-semibold leading-[23px] text-app-text">
                Cover image
              </h2>
              <p className="mt-0.5 text-[12px] leading-[20px] text-app-muted">
                Upload foto cover album/lagu (PNG, JPG, WebP). Jika dihapus, kembali memakai logo musik bawaan.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <input
                  id="edit-cover"
                  type="file"
                  accept={COVER_ACCEPT}
                  onChange={pickCover}
                  className="max-w-full text-[12px] text-app-muted file:mr-3 file:cursor-pointer file:rounded-[8px] file:border-0 file:bg-[#1f1f1f] file:px-3.5 file:py-2 file:text-[12px] file:font-medium file:text-app-text file:transition-colors hover:file:bg-[#2c2c2c]"
                />
                {song?.cover && (
                  <button
                    type="button"
                    onClick={removeCover}
                    className="h-[36px] rounded-[8px] bg-[#1f1f1f] px-4 text-[12px] font-medium text-app-text transition-colors hover:text-[#ef4444]"
                  >
                    Remove cover
                  </button>
                )}
              </div>

              <p className="mt-3 text-[11px] leading-[18px] text-app-muted">
                {coverFile
                  ? `Diganti dengan: ${coverFile.name}`
                  : song?.cover
                    ? 'Cover terpasang. Pilih gambar baru untuk mengganti.'
                    : 'Belum ada cover (memakai logo musik). Maksimal 5 MB.'}
              </p>
            </section>

            {/* Audio playback */}
            <section className="rounded-[14px] border border-app-border/50 bg-app-card p-6">
              <h2 className="text-[16px] font-semibold leading-[23px] text-app-text">
                Audio playback
              </h2>
              <p className="mt-0.5 text-[12px] leading-[20px] text-app-muted">
                Upload mp3 atau mp4a supaya lagu bisa diputar sambil membaca chord.
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <input
                  id="edit-audio"
                  type="file"
                  accept={AUDIO_ACCEPT}
                  onChange={pickAudio}
                  className="max-w-full text-[12px] text-app-muted file:mr-3 file:cursor-pointer file:rounded-[8px] file:border-0 file:bg-[#1f1f1f] file:px-3.5 file:py-2 file:text-[12px] file:font-medium file:text-app-text file:transition-colors hover:file:bg-[#2c2c2c]"
                />
                {song?.audio && (
                  <button
                    type="button"
                    onClick={removeAudio}
                    className="h-[36px] rounded-[8px] bg-[#1f1f1f] px-4 text-[12px] font-medium text-app-text transition-colors hover:text-[#ef4444]"
                  >
                    Remove audio
                  </button>
                )}
              </div>

              <p className="mt-3 text-[11px] leading-[18px] text-app-muted">
                {audioFile
                  ? `Diganti dengan: ${audioFile.name}`
                  : song?.audio
                    ? `Audio sekarang: ${song.audioName || song.audio}`
                    : 'Belum ada audio. Maksimal 25 MB.'}
              </p>
            </section>

            <p className="text-[11px] leading-[20px] text-app-muted">
              Perubahan baru tersimpan ke server setelah kamu klik Save changes.
            </p>
          </div>

          <div className="flex flex-col gap-5">
            {/* Submission details */}
            <aside className="rounded-[14px] border border-app-border/50 bg-app-card p-6">
              <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-muted">
                SUBMISSION DETAILS
              </p>
              <p className="mt-2 truncate text-[18px] font-semibold leading-[26px] text-app-text">
                {song ? song.title : '—'}
              </p>
              <p className="mt-0.5 text-[12px] leading-[20px] text-app-muted">
                {lastUpdated ? `Terakhir diubah ${lastUpdated}` : 'Memuat…'}
              </p>

              <div className="my-4 h-px w-full bg-app-border/80" />

              <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-muted">
                REVIEW STATUS
              </p>
              <div
                className={`mt-2.5 inline-flex h-[30px] items-center gap-2 rounded-full px-3.5 ${
                  dirty ? 'bg-[#4a3a12]' : 'bg-[#124726]'
                }`}
              >
                <span
                  className={`size-2 rounded-full ${dirty ? 'bg-[#f5b942]' : 'bg-app-accent'}`}
                />
                <span className={`text-[12px] font-medium ${dirty ? 'text-[#f5b942]' : 'text-app-accent'}`}>
                  {dirty ? 'Changes not submitted' : 'All changes saved'}
                </span>
              </div>
              <p className="mt-3 text-[12px] leading-[18px] text-app-muted">
                {dirty ? 'Klik Save changes untuk menyimpan perubahan.' : 'Belum ada perubahan baru.'}
              </p>
              <div className="mt-4 flex flex-col items-start gap-2">
                {dirty && (
                  <button
                    type="button"
                    onClick={resetChanges}
                    className="text-[12px] text-app-muted underline transition-colors hover:text-app-text"
                  >
                    Batalkan perubahan
                  </button>
                )}
                <Link
                  to={ROUTES.CONTRIBUTIONS}
                  className="text-[12px] font-medium text-app-accent transition-opacity hover:opacity-80"
                >
                  View my contributions →
                </Link>
              </div>
            </aside>

            {/* Live preview */}
            <aside className="rounded-[14px] border border-app-border/50 bg-app-card p-6">
              <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-muted">
                LIVE PREVIEW
              </p>

              <SongCover
                cover={coverPreview || song?.cover}
                artwork={song?.artwork || '#124726'}
                title={form.title || 'Live preview'}
                className="mt-3.5 h-[140px] w-full rounded-[10px]"
                iconClassName="text-[42px]"
              />

              <p className="mt-4 truncate text-[20px] font-semibold leading-[28px] text-app-text">
                {form.title || '—'}
              </p>
              <p className="mt-0.5 text-[12px] leading-[20px] text-app-muted">
                {form.artist || '—'}
                {form.genre && ` · ${form.genre}`}
                {form.difficulty && ` · ${form.difficulty}`}
              </p>

              <div className="mt-3.5 flex flex-wrap gap-2">
                <span className="inline-flex h-[28px] items-center rounded-full bg-[#1b1b1b] px-3 font-mono text-[11px] text-app-muted">
                  KEY&nbsp; {(form.key || '—').toUpperCase()}
                </span>
                <span className="inline-flex h-[28px] items-center rounded-full bg-[#1b1b1b] px-3 font-mono text-[11px] text-app-muted">
                  CAPO&nbsp; {form.capo}
                </span>
              </div>

              <div className="my-4 h-px w-full bg-app-border/80" />

              <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-muted">
                CHORD PROGRESSION
              </p>
              <p className="mt-2 text-[14px] leading-[22px] text-app-text">
                {progression.length ? progression.join('  ·  ') : '—'}
              </p>
            </aside>
          </div>
        </div>
      </div>
    </PageShell>
  )
}

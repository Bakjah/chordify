import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell.jsx'
import SongCover from '../../components/song/SongCover.jsx'
import { ROUTES } from '../../constants/routes.js'
import { getErrorMessage } from '../../services/api.js'
import { genreService } from '../../services/genreService.js'
import { songService } from '../../services/songService.js'
import { CHORD_KEYS } from '../../utils/chordTransposer.js'
import { parseLyrics } from '../../utils/lyricsParser.js'

// Genre bawaan; daftar asli diambil dari /api/genres supaya genre baru buatan
// admin ikut muncul.
const DEFAULT_GENRES = ['Pop', 'Pop Rock', 'Rock', 'Indie', 'Alternative', 'Acoustic']
const DIFFICULTY_OPTIONS = ['Beginner', 'Easy', 'Intermediate', 'Advanced']
const KEY_OPTIONS = CHORD_KEYS.flatMap((note) => [`${note} Major`, `${note} Minor`])

// Berkas audio & gambar cover yang boleh diunggah, sama dengan yang diterima backend.
const AUDIO_ACCEPT = '.mp3,.mp4,.m4a,.mp4a,.aac,.wav,.ogg,.flac'
const AUDIO_MAX_BYTES = 25 * 1024 * 1024
const COVER_ACCEPT = '.png,.jpg,.jpeg,.webp,.gif'
const COVER_MAX_BYTES = 5 * 1024 * 1024

const FIELD_CLASS =
  'mt-1.5 h-[44px] w-full rounded-[8px] border border-transparent bg-app-elevated px-3.5 text-[13px] leading-[20px] text-app-text outline-none transition-colors placeholder:text-app-muted focus:border-app-accent/70'
const LABEL_CLASS =
  'block text-[12px] font-medium leading-[20px] text-app-text'

export default function AddSongPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    artist: '',
    genre: '',
    key: '',
    difficulty: 'Beginner',
    lyrics: '',
  })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [audio, setAudio] = useState(null)
  const [cover, setCover] = useState(null)
  const [coverPreview, setCoverPreview] = useState('')
  const [genres, setGenres] = useState(DEFAULT_GENRES)

  useEffect(() => {
    if (!cover) {
      setCoverPreview('')
      return undefined
    }
    const url = URL.createObjectURL(cover)
    setCoverPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [cover])

  useEffect(() => {
    let aktif = true
    genreService
      .list()
      .then((data) => {
        if (!aktif || !Array.isArray(data)) return
        const names = data.map((item) => item.name).filter(Boolean)
        setGenres([...new Set([...names, ...DEFAULT_GENRES])].sort((a, b) => a.localeCompare(b)))
      })
      .catch(() => {
        // Tetap pakai daftar bawaan kalau server tidak bisa dihubungi.
      })
    return () => {
      aktif = false
    }
  }, [])

  const update = (field) => (event) =>
    setForm((prev) => ({ ...prev, [field]: event.target.value }))

  const pickAudio = (event) => {
    const file = event.target.files?.[0]
    setMessage('')
    if (!file) {
      setAudio(null)
      return
    }
    if (file.size > AUDIO_MAX_BYTES) {
      setAudio(null)
      setMessage('Ukuran audio maksimal 25 MB.')
      return
    }
    setAudio(file)
  }

  const pickCover = (event) => {
    const file = event.target.files?.[0]
    setMessage('')
    if (!file) {
      setCover(null)
      return
    }
    if (file.size > COVER_MAX_BYTES) {
      setCover(null)
      setMessage('Ukuran foto cover maksimal 5 MB.')
      return
    }
    setCover(file)
  }

  const submit = async (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.artist.trim() || !form.genre) {
      setMessage('Judul, artis, dan genre wajib diisi.')
      return
    }
    setSaving(true)
    setMessage('')
    try {
      const created = await songService.create({
        title: form.title,
        artist: form.artist,
        genre: form.genre,
        key: form.key,
        difficulty: form.difficulty,
        artwork: '#315a52',
        lyrics: parseLyrics(form.lyrics),
      })
      // Foto cover & audio diunggah setelah lagu dibuat, karena endpointnya butuh id lagu.
      if (cover) {
        await songService.uploadCover(created.id, cover)
      }
      if (audio) {
        await songService.uploadMedia(created.id, audio)
      }
      navigate(ROUTES.CONTRIBUTIONS)
    } catch (err) {
      setMessage(getErrorMessage(err, 'Lagu tidak dapat dikirim.'))
      setSaving(false)
    }
  }

  return (
    <PageShell>
      <div className="mt-6 pb-16">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-app-text sm:text-[32px]">
          Contribute a Song
        </h1>
        <p className="mt-1 text-[14px] leading-[20px] text-app-muted">
          Share an accurate, guitar-ready version with fellow musicians.
        </p>

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <form
            className="flex flex-col gap-5 rounded-[14px] border border-app-border/50 bg-app-card p-6 sm:p-7"
            onSubmit={submit}
          >
            <p className="font-mono text-[11px] font-bold tracking-[0.06em] text-app-accent">
              SONG DETAILS
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS} htmlFor="song-title">
                  Song title
                </label>
                <input
                  id="song-title"
                  className={FIELD_CLASS}
                  value={form.title}
                  onChange={update('title')}
                  placeholder="e.g. Separuh Aku"
                />
              </div>

              <div>
                <label className={LABEL_CLASS} htmlFor="song-artist">
                  Artist
                </label>
                <input
                  id="song-artist"
                  className={FIELD_CLASS}
                  value={form.artist}
                  onChange={update('artist')}
                  placeholder="e.g. NOAH"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className={LABEL_CLASS} htmlFor="song-genre">
                  Genre
                </label>
                <div className="relative">
                  <select
                    id="song-genre"
                    className={`${FIELD_CLASS} appearance-none pr-8`}
                    value={form.genre}
                    onChange={update('genre')}
                  >
                    <option value="">Choose a genre</option>
                    {genres.map((genre) => (
                      <option key={genre} value={genre}>
                        {genre}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-3 top-[17px] text-[12px] text-app-muted">
                    ▾
                  </span>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS} htmlFor="song-key">
                  Original key
                </label>
                <div className="relative">
                  <select
                    id="song-key"
                    className={`${FIELD_CLASS} appearance-none pr-8`}
                    value={form.key}
                    onChange={update('key')}
                  >
                    <option value="">Choose a key</option>
                    {KEY_OPTIONS.map((key) => (
                      <option key={key} value={key}>
                        {key}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-3 top-[17px] text-[12px] text-app-muted">
                    ▾
                  </span>
                </div>
              </div>

              <div>
                <label className={LABEL_CLASS} htmlFor="song-difficulty">
                  Difficulty
                </label>
                <div className="relative">
                  <select
                    id="song-difficulty"
                    className={`${FIELD_CLASS} appearance-none pr-8`}
                    value={form.difficulty}
                    onChange={update('difficulty')}
                  >
                    {DIFFICULTY_OPTIONS.map((level) => (
                      <option key={level} value={level}>
                        {level}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-3 top-[17px] text-[12px] text-app-muted">
                    ▾
                  </span>
                </div>
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS} htmlFor="song-lyrics">
                Lyrics &amp; chords
              </label>
              <textarea
                id="song-lyrics"
                className="mt-1.5 h-[190px] w-full resize-y rounded-[8px] border border-transparent bg-app-elevated p-4 font-mono text-[13px] leading-[22px] text-app-text outline-none transition-colors placeholder:text-app-muted focus:border-app-accent/70"
                value={form.lyrics}
                onChange={update('lyrics')}
                placeholder={'Place chord names on their own lines above the lyrics,\nor inline in brackets, e.g. "Dan terjadi lagi [G]".\n\n[G]  Add your chord progression here...\n     Write the song lyrics here...'}
              />
            </div>

            <div>
              <label className={LABEL_CLASS} htmlFor="song-cover">
                Album / cover image (optional, PNG/JPG/WebP)
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-4">
                <SongCover
                  cover={coverPreview}
                  artwork="#315a52"
                  title={form.title || 'Cover preview'}
                  className="size-[64px] shrink-0 rounded-[10px] border border-app-border/60"
                  iconClassName="text-[24px]"
                />
                <div className="min-w-0 flex-1">
                  <input
                    id="song-cover"
                    type="file"
                    accept={COVER_ACCEPT}
                    onChange={pickCover}
                    className="max-w-full text-[12px] text-app-muted file:mr-3 file:cursor-pointer file:rounded-[8px] file:border-0 file:bg-app-elevated file:px-3.5 file:py-2 file:text-[12px] file:font-medium file:text-app-text file:transition-colors hover:file:bg-[#333333]"
                  />
                  <p className="mt-1 text-[11px] text-app-muted">
                    {cover
                      ? cover.name
                      : 'Kosongkan untuk memakai logo musik bawaan. Maksimal 5 MB.'}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className={LABEL_CLASS} htmlFor="song-audio">
                Audio playback (optional)
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <input
                  id="song-audio"
                  type="file"
                  accept={AUDIO_ACCEPT}
                  onChange={pickAudio}
                  className="max-w-full text-[12px] text-app-muted file:mr-3 file:cursor-pointer file:rounded-[8px] file:border-0 file:bg-app-elevated file:px-3.5 file:py-2 file:text-[12px] file:font-medium file:text-app-text file:transition-colors hover:file:bg-[#333333]"
                />
                {audio && (
                  <p className="text-[12px] text-app-accent">{audio.name}</p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="h-[44px] rounded-[9px] bg-app-accent px-7 text-[13px] font-bold text-app-bg transition-all hover:brightness-110 disabled:opacity-60"
              >
                {saving ? 'Publishing…' : 'Publish Song'}
              </button>
              <button
                type="button"
                onClick={() => navigate(ROUTES.CONTRIBUTIONS)}
                className="h-[44px] rounded-[9px] bg-app-elevated px-6 text-[13px] font-medium text-app-text transition-colors hover:bg-[#333333]"
              >
                Cancel
              </button>
              {message && (
                <p className="text-[12px] leading-[20px] text-[#ef4444]">{message}</p>
              )}
            </div>
          </form>

          <aside className="rounded-[12px] border border-app-border/50 bg-app-card p-6">
            <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-accent">
              GOOD CONTRIBUTIONS
            </p>
            <ul className="mt-3.5 flex flex-col gap-2 text-[13px] leading-[20px] text-app-muted">
              <li>• Double-check the original key</li>
              <li>• Keep chords aligned with lyrics</li>
              <li>• Use clear section labels</li>
              <li>• Credit the original artist</li>
            </ul>
          </aside>
        </div>
      </div>
    </PageShell>
  )
}

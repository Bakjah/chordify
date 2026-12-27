import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import PageShell from '../../components/layout/PageShell.jsx'
import SearchField from '../../components/search/SearchField.jsx'
import SongCover from '../../components/song/SongCover.jsx'
import { ROUTES } from '../../constants/routes.js'
import { genreService } from '../../services/genreService.js'
import { songService } from '../../services/songService.js'
import { getErrorMessage } from '../../services/api.js'

const ALL_GENRES = 'ALL SONGS'
const SORTS = ['Most Relevant', 'Newest', 'Difficulty']

// Pengurutan yang bisa dikirim ke server; sisanya diolah di sisi browser.
const SERVER_SORT = {
  'Most Relevant': 'title',
  Newest: undefined,
  Difficulty: 'title',
}

export default function SongLibraryPage() {
  // Kata kunci disimpan di URL supaya hasil pencarian bisa dibagikan dan
  // kotak search di top bar selalu sama dengan yang difilter di halaman ini.
  const [searchParams, setSearchParams] = useSearchParams()
  const keyword = searchParams.get('q') || ''

  const setKeyword = (value) => {
    const next = new URLSearchParams(searchParams)
    if (value.trim()) next.set('q', value)
    else next.delete('q')
    setSearchParams(next, { replace: true })
  }

  const [genre, setGenre] = useState(ALL_GENRES)
  const [sort, setSort] = useState('Most Relevant')
  const [songs, setSongs] = useState([])
  const [genres, setGenres] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let aktif = true
    genreService
      .list()
      .then((data) => {
        if (aktif) setGenres(data.map((item) => item.name))
      })
      .catch(() => {})
    return () => {
      aktif = false
    }
  }, [])

  useEffect(() => {
    let aktif = true
    setLoading(true)
    const timer = setTimeout(() => {
      songService
        .list({ q: keyword.trim(), size: 100, sort: SERVER_SORT[sort] })
        .then((data) => {
          if (!aktif) return
          setSongs(data.content)
          setError('')
        })
        .catch((err) => {
          if (!aktif) return
          setError(getErrorMessage(err, 'Gagal memuat daftar lagu.'))
        })
        .finally(() => {
          if (aktif) setLoading(false)
        })
    }, keyword ? 250 : 0)
    return () => {
      aktif = false
      clearTimeout(timer)
    }
  }, [keyword, sort])

  const visibleSongs = useMemo(() => {
    let list = songs
    if (genre !== ALL_GENRES) {
      list = list.filter((song) => song.genre === genre)
    }
    if (sort === 'Difficulty') {
      const rank = { Beginner: 0, Easy: 1, Intermediate: 2 }
      list = [...list].sort((a, b) => (rank[a.difficulty] ?? 3) - (rank[b.difficulty] ?? 3))
    }
    return list
  }, [songs, genre, sort])

  return (
    <PageShell>
      <div className="mt-4 pb-12 sm:mt-6 sm:pb-16">
        <h1 className="text-[21px] font-bold leading-tight tracking-tight text-app-text sm:text-[34px]">
          Song Library
        </h1>
        <p className="mt-1 text-[12px] leading-[18px] text-app-muted sm:text-[15px] sm:leading-[22px]">
          Explore guitar-ready songs from the Chordify community.
        </p>

        <div className="mt-4 flex flex-col gap-2.5 sm:mt-6 sm:flex-row sm:gap-3">
          <SearchField
            value={keyword}
            onChange={setKeyword}
            onSubmit={() => setKeyword(keyword)}
            placeholder="Search by song title or artist"
            className="h-[42px] flex-1 rounded-[10px] border border-app-border/60 bg-app-card px-4 transition-colors focus-within:border-app-accent/70 sm:h-[48px] sm:px-5"
            inputClassName="text-[13px] sm:text-[14px]"
          />

          <div className="flex gap-2.5 sm:gap-3">
            <label className="relative flex h-[40px] flex-1 items-center rounded-[10px] border border-app-border/60 bg-app-card px-3.5 transition-colors focus-within:border-app-accent/70 sm:h-[48px] sm:w-[170px] sm:flex-none sm:px-4">
              <select
                value={genre}
                onChange={(event) => setGenre(event.target.value)}
                className="w-full appearance-none bg-transparent pr-5 text-[12px] text-app-text outline-none sm:text-[13px]"
              >
                <option value={ALL_GENRES} className="bg-app-card">
                  Genre
                </option>
                {genres.map((item) => (
                  <option key={item} value={item} className="bg-app-card">
                    {item}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 text-[13px] text-app-muted">▾</span>
            </label>

            <label className="relative flex h-[40px] flex-1 items-center rounded-[10px] border border-app-border/60 bg-app-card px-3.5 transition-colors focus-within:border-app-accent/70 sm:h-[48px] sm:w-[195px] sm:flex-none sm:px-4">
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="w-full appearance-none bg-transparent pr-5 text-[12px] text-app-text outline-none sm:text-[13px]"
              >
                {SORTS.map((item) => (
                  <option key={item} value={item} className="bg-app-card">
                    {item}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 text-[13px] text-app-muted">▾</span>
            </label>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {[ALL_GENRES, ...genres].map((item) => {
            const active = genre === item
            return (
              <button
                key={item}
                type="button"
                onClick={() => setGenre(item)}
                className={`font-mono text-[11px] font-semibold leading-[22px] transition-colors ${
                  active
                    ? 'text-app-text underline decoration-app-accent decoration-2 underline-offset-[6px]'
                    : 'text-app-accent hover:text-app-text'
                }`}
              >
                {item}
              </button>
            )
          })}
        </div>

        {error && <p className="mt-5 text-[13px] text-app-muted">{error}</p>}

        <div className="mt-4 flex flex-col gap-2.5 sm:mt-6 sm:gap-3">
          {visibleSongs.map((song) => (
            <Link
              key={song.id}
              to={ROUTES.SONG_DETAIL(song.id)}
              className="group flex items-center gap-3 rounded-[10px] border border-app-border/40 bg-app-card p-2.5 transition-all duration-150 hover:border-app-border hover:bg-app-elevated sm:gap-4 sm:rounded-[12px] sm:p-3.5"
            >
              <SongCover
                cover={song.cover}
                artwork={song.artwork}
                title={song.title}
                className="size-[44px] shrink-0 rounded-[7px] sm:size-[54px] sm:rounded-[8px]"
                iconClassName="text-[18px] sm:text-[22px]"
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold leading-[19px] text-app-text transition-colors group-hover:text-app-accent sm:text-[15px] sm:leading-[22px]">
                  {song.title}
                </p>
                <p className="truncate text-[11px] leading-[16px] text-app-muted sm:text-[12px] sm:leading-[18px]">
                  {song.artist}
                </p>
              </div>

              <p className="hidden w-[110px] shrink-0 truncate text-[12px] text-app-muted md:block">
                {song.genre}
              </p>
              <p className="hidden w-[96px] shrink-0 font-mono text-[12px] text-app-text sm:block">
                {song.key}
              </p>
              <p className="hidden w-[110px] shrink-0 text-[12px] text-app-muted lg:block">
                {song.difficulty}
              </p>
              <p
                className={`hidden w-[180px] shrink-0 truncate text-right text-[11px] font-medium xl:block ${
                  song.verified ? 'text-app-verified' : 'text-app-muted'
                }`}
              >
                {song.verified ? '✓ Official Artist' : song.contributor}
              </p>
            </Link>
          ))}

          {!loading && !error && visibleSongs.length === 0 && (
            <p className="rounded-[12px] border border-app-border/40 bg-app-card/50 py-10 text-center text-[14px] text-app-muted">
              Belum ada lagu yang cocok.
            </p>
          )}
        </div>
      </div>
    </PageShell>
  )
}

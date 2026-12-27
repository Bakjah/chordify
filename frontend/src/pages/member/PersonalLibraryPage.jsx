import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import PlaylistCard from '../../components/library/PlaylistCard.jsx'
import PageShell from '../../components/layout/PageShell.jsx'
import SongCarousel from '../../components/song/SongCarousel.jsx'
import SongCover from '../../components/song/SongCover.jsx'
import { LIBRARY_TABS } from '../../constants/library.js'
import { ROUTES } from '../../constants/routes.js'
import { getErrorMessage } from '../../services/api.js'
import { libraryService } from '../../services/libraryService.js'

const FALLBACK_ARTWORK = '#2f3b36'

// Tab aktif dibaca dari URL, jadi pindah menu di sidebar dan klik tab di
// halaman ini selalu konsisten.
const PATH_TABS = {
  [ROUTES.LIBRARY]: 'Overview',
  [ROUTES.FAVORITES]: 'Favorites',
  [ROUTES.PLAYLISTS]: 'Playlists',
}

const TAB_ROUTES = {
  Overview: ROUTES.LIBRARY,
  Favorites: ROUTES.FAVORITES,
  Playlists: ROUTES.PLAYLISTS,
  'Recently Viewed': `${ROUTES.LIBRARY}?tab=Recently+Viewed`,
}

const TAB_COPY = {
  Overview: {
    title: 'Your Library',
    subtitle: 'All the songs and playlists you keep close.',
  },
  Favorites: {
    title: 'My Favorites',
    subtitle: 'Songs you saved for later.',
  },
  Playlists: {
    title: 'My Playlists',
    subtitle: 'Curated collections of your favourite songs.',
  },
  'Recently Viewed': {
    title: 'Recently Viewed',
    subtitle: 'Songs you opened recently.',
  },
}

function LibrarySongCard({ song }) {
  return (
    <Link
      to={ROUTES.SONG_DETAIL(song.id)}
      className="group flex w-[148px] shrink-0 flex-col rounded-[10px] border border-app-border/40 bg-app-card p-2 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.025] hover:border-app-accent/40 hover:bg-app-elevated hover:shadow-xl hover:shadow-black/35 sm:w-[205px] sm:rounded-[12px] sm:p-3"
    >
      <SongCover
        cover={song.cover}
        artwork={song.artwork || FALLBACK_ARTWORK}
        title={song.title}
        className="h-[100px] w-full rounded-[7px] sm:h-[124px] sm:rounded-[8px]"
        iconClassName="text-[28px] sm:text-[36px]"
      />
      <p className="mt-2 truncate text-[12px] font-semibold leading-[17px] text-app-text sm:mt-3 sm:text-[14px] sm:leading-[20px]">
        {song.title}
      </p>
      <p className="mt-0.5 truncate text-[11px] leading-[16px] text-app-muted sm:text-[12px] sm:leading-[18px]">
        {song.artist}
      </p>
    </Link>
  )
}

function CollectionSongRow({ song, onRemove }) {
  return (
    <div className="flex items-center gap-[6px]">
      <Link
        to={ROUTES.SONG_DETAIL(song.id)}
        className="min-w-0 flex-1 truncate py-[5px] text-[12px] leading-[18px] text-app-text hover:text-app-accent"
      >
        {song.title}
        <span className="text-app-muted"> · {song.artist}</span>
      </Link>
      {onRemove && (
        <button
          type="button"
          onClick={() => onRemove(song.id)}
          aria-label={`Hapus ${song.title} dari daftar`}
          className="h-[22px] w-[22px] shrink-0 rounded-[6px] text-[12px] leading-[22px] text-app-muted hover:bg-app-elevated hover:text-[#ef4444]"
        >
          ×
        </button>
      )}
    </div>
  )
}

function EmptyNote({ children }) {
  return <p className="mt-[10px] text-[13px] leading-[20px] text-app-muted">{children}</p>
}

export default function PersonalLibraryPage() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const tabParam = new URLSearchParams(search).get('tab')
  const tab = tabParam || PATH_TABS[pathname] || 'Overview'

  const [favorites, setFavorites] = useState([])
  const [playlists, setPlaylists] = useState([])
  const [history, setHistory] = useState([])
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newCover, setNewCover] = useState(null)
  const [saving, setSaving] = useState(false)

  // Playlist yang sedang dibuka, beserta isi lagunya.
  const [openPlaylistId, setOpenPlaylistId] = useState(null)
  const [playlistSongs, setPlaylistSongs] = useState([])

  useEffect(() => {
    let aktif = true
    Promise.all([
      libraryService.favorites(),
      libraryService.playlists(),
      libraryService.history(),
    ])
      .then(([favorit, daftarPlaylist, riwayat]) => {
        if (!aktif) return
        setFavorites(favorit)
        setPlaylists(daftarPlaylist)
        setHistory(riwayat)
        setError('')
      })
      .catch((err) => {
        if (!aktif) return
        setError(getErrorMessage(err, 'Library tidak dapat dimuat.'))
      })
    return () => {
      aktif = false
    }
  }, [])

  const toggleCreate = () => {
    setCreating((current) => !current)
    setNewTitle('')
    setNewCover(null)
  }

  const submitCreate = async (event) => {
    event.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    setSaving(true)
    try {
      let dibuat = await libraryService.createPlaylist({
        title,
        description: '',
        artwork: '#315a52',
      })
      if (newCover) {
        const stored = await libraryService.uploadPlaylistCover(dibuat.id, newCover)
        dibuat = { ...dibuat, cover: stored.url }
      }
      setPlaylists((prev) => [dibuat, ...prev])
      setCreating(false)
      setNewTitle('')
      setNewCover(null)
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Playlist tidak dapat dibuat.'))
    } finally {
      setSaving(false)
    }
  }

  const uploadPlaylistCover = async (id, file) => {
    if (file.size > 5 * 1024 * 1024) {
      setError('Ukuran foto cover maksimal 5 MB.')
      return
    }
    try {
      const stored = await libraryService.uploadPlaylistCover(id, file)
      setPlaylists((prev) =>
        prev.map((row) => (row.id === id ? { ...row, cover: stored.url } : row))
      )
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Foto cover playlist gagal diunggah.'))
    }
  }

  const togglePlaylist = async (id) => {
    if (openPlaylistId === id) {
      setOpenPlaylistId(null)
      return
    }
    setPlaylistSongs([])
    setOpenPlaylistId(id)
    try {
      setPlaylistSongs(await libraryService.playlistSongs(id))
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Isi playlist tidak dapat dimuat.'))
    }
  }

  const removeFromPlaylist = async (id, songId) => {
    try {
      await libraryService.removeSongFromPlaylist(id, songId)
      setPlaylistSongs(await libraryService.playlistSongs(id))
      // Jumlah lagu pada kartu ikut diperbarui.
      setPlaylists(await libraryService.playlists())
    } catch (err) {
      setError(getErrorMessage(err, 'Lagu tidak dapat dihapus dari playlist.'))
    }
  }

  const renamePlaylist = async (item, nextTitle) => {
    const payload = {
      title: nextTitle,
      description: item.description || '',
      artwork: item.artwork || FALLBACK_ARTWORK,
    }
    try {
      const updated = await libraryService.updatePlaylist(item.id, payload)
      setPlaylists((prev) => prev.map((row) => (row.id === item.id ? { ...row, ...updated } : row)))
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Playlist tidak dapat diubah.'))
      throw err
    }
  }

  const deletePlaylist = async (id, title) => {
    if (!window.confirm(`Hapus playlist "${title}"?`)) return
    try {
      await libraryService.deletePlaylist(id)
      setPlaylists((prev) => prev.filter((item) => item.id !== id))
      if (openPlaylistId === id) setOpenPlaylistId(null)
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Playlist tidak dapat dihapus.'))
    }
  }

  const renderCreateForm = () => (
    <form onSubmit={submitCreate} className="mt-4 flex flex-wrap items-center gap-2.5">
      <input
        value={newTitle}
        onChange={(event) => setNewTitle(event.target.value)}
        placeholder="Nama playlist baru"
        className="h-[40px] w-full max-w-[260px] rounded-[8px] border border-app-border/60 bg-app-elevated px-3.5 text-[13px] text-app-text outline-none transition-colors placeholder:text-app-muted focus:border-app-accent/70"
      />
      <label className="flex h-[40px] cursor-pointer items-center gap-2 rounded-[8px] border border-app-border/60 bg-app-elevated px-3.5 text-[12px] text-app-muted transition-colors hover:border-app-accent/60 hover:text-app-text">
        <span>{newCover ? newCover.name : '+ Foto cover (opsional)'}</span>
        <input
          type="file"
          accept=".png,.jpg,.jpeg,.webp,.gif"
          onChange={(event) => setNewCover(event.target.files?.[0] || null)}
          className="hidden"
        />
      </label>
      <button
        type="submit"
        disabled={saving}
        className="h-[40px] rounded-[8px] bg-app-accent px-5 text-[12px] font-bold text-app-bg transition-all hover:brightness-110 disabled:opacity-60"
      >
        {saving ? 'Saving…' : 'Create'}
      </button>
      <button
        type="button"
        onClick={() => {
          setCreating(false)
          setNewCover(null)
        }}
        className="h-[40px] rounded-[8px] bg-app-elevated px-4 text-[12px] font-medium text-app-text transition-colors hover:bg-[#333333]"
      >
        Cancel
      </button>
    </form>
  )

  const renderSongs = (songs, kosong, title) => (
    <>
      {songs.length === 0 ? (
        <EmptyNote>{kosong}</EmptyNote>
      ) : (
        <SongCarousel title={title}>
          {songs.map((song) => (
            <LibrarySongCard key={song.id} song={song} />
          ))}
        </SongCarousel>
      )}
    </>
  )

  const renderPlaylists = () => (
    <>
      {playlists.length === 0 ? (
        <EmptyNote>Belum ada playlist.</EmptyNote>
      ) : (
        <div className="mt-[10px] flex flex-wrap gap-[20px]">
          {playlists.map((item) => {
            const expanded = openPlaylistId === item.id
            return (
              <PlaylistCard
                key={item.id}
                title={item.title}
                songs={item.songs}
                artwork={item.artwork || FALLBACK_ARTWORK}
                cover={item.cover}
                expanded={expanded}
                onToggle={() => togglePlaylist(item.id)}
                onRename={(nextTitle) => renamePlaylist(item, nextTitle)}
                onUploadCover={(file) => uploadPlaylistCover(item.id, file)}
                onDelete={() => deletePlaylist(item.id, item.title)}
              >
                {expanded &&
                  (playlistSongs.length === 0 ? (
                    <p className="py-[6px] text-[12px] leading-[18px] text-app-muted">
                      Belum ada lagu di playlist ini.
                    </p>
                  ) : (
                    playlistSongs.map((song) => (
                      <CollectionSongRow
                        key={song.id}
                        song={song}
                        onRemove={(songId) => removeFromPlaylist(item.id, songId)}
                      />
                    ))
                  ))}
              </PlaylistCard>
            )
          })}
        </div>
      )}
    </>
  )

  const copy = TAB_COPY[tab] || TAB_COPY.Overview

  return (
    <PageShell>
      <div className="mt-4 pb-12 sm:mt-6 sm:pb-16">
        <h1 className="text-[21px] font-bold leading-tight tracking-tight text-app-text sm:text-[34px]">
          {copy.title}
        </h1>
        <p className="mt-1 text-[12px] leading-[18px] text-app-muted sm:text-[14px] sm:leading-[20px]">
          {copy.subtitle}
        </p>

        {error && <p className="mt-3 text-[13px] text-[#ef4444]">{error}</p>}

        <div className="mt-4 flex flex-wrap gap-2 sm:mt-6 sm:gap-3">
          {LIBRARY_TABS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => navigate(TAB_ROUTES[item])}
              className={`h-[34px] rounded-[8px] px-3.5 text-[12px] font-medium transition-colors sm:h-[40px] sm:rounded-[9px] sm:px-5 sm:text-[13px] ${
                tab === item
                  ? 'bg-app-accent font-semibold text-app-bg'
                  : 'border border-app-border/40 bg-app-card text-app-text hover:border-app-border hover:bg-app-elevated'
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        {tab === 'Overview' && (
          <>
            <div className="mt-[38px]">
              {renderSongs(favorites, 'Belum ada lagu favorit. Tekan ♡ Favorite di halaman lagu.', 'My Favorites')}
            </div>

            <h2 className="mt-[45px] text-[22px] font-bold leading-[30px] text-app-text">
              Your Playlists
            </h2>
            {renderPlaylists()}
          </>
        )}

        {tab === 'Favorites' && (
          <div className="mt-[38px]">
            {renderSongs(favorites, 'Belum ada lagu favorit. Tekan ♡ Favorite di halaman lagu.', 'My Favorites')}
          </div>
        )}

        {tab === 'Playlists' && (
          <>
            <div className="mt-[38px] flex items-center justify-between">
              <h2 className="text-[22px] font-bold leading-[30px] text-app-text">Your Playlists</h2>
              <button
                type="button"
                onClick={toggleCreate}
                className="h-[40px] w-[150px] rounded-[8px] bg-app-accent text-[12px] font-bold leading-[20px] text-app-bg"
              >
                + New Playlist
              </button>
            </div>
            {creating && renderCreateForm()}
            {renderPlaylists()}
          </>
        )}

        {tab === 'Recently Viewed' && (
          <div className="mt-[38px]">
            {renderSongs(history, 'Belum ada riwayat. Buka sebuah lagu untuk mulai mencatat.', 'Recently Viewed')}
          </div>
        )}
      </div>
    </PageShell>
  )
}

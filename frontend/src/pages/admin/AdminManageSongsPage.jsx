import { useCallback, useEffect, useState } from 'react'
import AdminTable from '../../components/admin/AdminTable.jsx'
import PageShell from '../../components/layout/PageShell.jsx'
import { getErrorMessage } from '../../services/api.js'
import { adminService } from '../../services/adminService.js'

const COLUMNS = [
  { key: 'title', label: 'SONG TITLE' },
  { key: 'artist', label: 'ARTIST' },
  { key: 'genre', label: 'GENRE' },
  { key: 'contributor', label: 'CONTRIBUTOR' },
  { key: 'created', label: 'CREATED' },
  { key: 'status', label: 'STATUS' },
]

function formatDate(value) {
  if (!value) return '-'
  return new Date(value).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })
}

export default function AdminManageSongsPage() {
  const [songs, setSongs] = useState([])
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    try {
      const data = await adminService.listSongs()
      setSongs(data || [])
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Daftar lagu tidak dapat dimuat.'))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const changeStatus = async (id, status) => {
    try {
      await adminService.setSongStatus(id, status)
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Status lagu tidak dapat diubah.'))
    }
  }

  const rows = songs.map((song) => ({
    id: song.id,
    title: song.title,
    artist: song.artist,
    genre: song.genre,
    contributor: song.contributor,
    created: formatDate(song.createdAt),
    status: song.status,
  }))

  return (
    <PageShell>
      <div className="mt-6 pb-16">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-app-text sm:text-[32px]">
          Manage Songs
        </h1>
        {error && <p className="mt-3 text-[13px] text-[#ef4444]">{error}</p>}
        <AdminTable
          columns={COLUMNS}
          rows={rows}
          searchPlaceholder="Search manage songs..."
          renderActions={(row) =>
            row.status === 'PUBLISHED' ? (
              <button
                type="button"
                onClick={() => changeStatus(row.id, 'REJECTED')}
                className="rounded-[6px] bg-[#ef4444]/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#ef4444] transition-colors hover:bg-[#ef4444]/25"
              >
                REJECT
              </button>
            ) : (
              <button
                type="button"
                onClick={() => changeStatus(row.id, 'PUBLISHED')}
                className="rounded-[6px] bg-app-accent/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-app-accent transition-colors hover:bg-app-accent/25"
              >
                PUBLISH
              </button>
            )
          }
        />
      </div>
    </PageShell>
  )
}

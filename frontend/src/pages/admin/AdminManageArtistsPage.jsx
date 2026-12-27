import { useCallback, useEffect, useState } from 'react'
import AdminTable from '../../components/admin/AdminTable.jsx'
import PageShell from '../../components/layout/PageShell.jsx'
import { getErrorMessage } from '../../services/api.js'
import { adminService } from '../../services/adminService.js'

const COLUMNS = [
  { key: 'name', label: 'ARTIST' },
  { key: 'songCount', label: 'SONGS' },
  { key: 'artwork', label: 'ARTWORK' },
  { key: 'bio', label: 'BIO' },
]

const EMPTY_FORM = { name: '', artwork: '', bio: '' }

const FIELD_CLASS =
  'mt-1.5 h-[42px] w-full rounded-[8px] border border-transparent bg-app-elevated px-3.5 text-[13px] text-app-text outline-none transition-colors placeholder:text-app-muted focus:border-app-accent/70'

function truncate(value, limit = 28) {
  if (!value) return '-'
  return value.length > limit ? `${value.slice(0, limit - 1)}…` : value
}

export default function AdminManageArtistsPage() {
  const [artists, setArtists] = useState([])
  const [form, setForm] = useState(EMPTY_FORM)
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      const data = await adminService.listArtists()
      setArtists(data || [])
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Daftar artis tidak dapat dimuat.'))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const resetForm = () => {
    setForm(EMPTY_FORM)
    setEditingId(null)
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = {
        name: form.name.trim(),
        artwork: form.artwork.trim(),
        bio: form.bio.trim(),
      }
      if (editingId === null) {
        await adminService.createArtist(payload)
      } else {
        await adminService.updateArtist(editingId, payload)
      }
      resetForm()
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Artis tidak dapat disimpan.'))
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (artist) => {
    setEditingId(artist.id)
    setForm({
      name: artist.name || '',
      artwork: artist.artwork || '',
      bio: artist.bio || '',
    })
    setError('')
  }

  const remove = async (artist) => {
    if (!window.confirm(`Hapus artis "${artist.name}"?`)) return
    try {
      await adminService.deleteArtist(artist.id)
      if (editingId === artist.id) resetForm()
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Artis tidak dapat dihapus.'))
    }
  }

  const rows = artists.map((artist) => ({
    id: artist.id,
    name: artist.name,
    songCount: artist.songCount,
    artwork: artist.artwork || '-',
    bio: truncate(artist.bio),
  }))

  return (
    <PageShell>
      <div className="mt-6 pb-16">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-app-text sm:text-[32px]">
          Manage Artists
        </h1>

        <form
          onSubmit={submit}
          className="mt-5 rounded-[12px] border border-app-border/50 bg-app-card p-6"
        >
          <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-accent">
            {editingId === null ? 'ADD ARTIST' : 'EDIT ARTIST'}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-[12px] text-app-muted" htmlFor="artist-name">
                Artist name
              </label>
              <input
                id="artist-name"
                className={FIELD_CLASS}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="e.g. NOAH"
                required
              />
            </div>
            <div>
              <label className="block text-[12px] text-app-muted" htmlFor="artist-artwork">
                Artwork color
              </label>
              <input
                id="artist-artwork"
                className={FIELD_CLASS}
                value={form.artwork}
                onChange={(event) => setForm({ ...form, artwork: event.target.value })}
                placeholder="#315a52"
              />
            </div>
            <div>
              <label className="block text-[12px] text-app-muted" htmlFor="artist-bio">
                Bio
              </label>
              <input
                id="artist-bio"
                className={FIELD_CLASS}
                value={form.bio}
                onChange={(event) => setForm({ ...form, bio: event.target.value })}
                placeholder="Short description"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={saving}
              className="h-[40px] rounded-[8px] bg-app-accent px-6 text-[12px] font-bold text-app-bg transition-all hover:brightness-110 disabled:opacity-60"
            >
              {saving ? 'Saving…' : editingId === null ? 'Add Artist' : 'Save Changes'}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="h-[40px] rounded-[8px] bg-app-elevated px-5 text-[12px] font-medium text-app-text transition-colors hover:bg-[#333333]"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        {error && <p className="mt-3 text-[12px] text-[#ef4444]">{error}</p>}

        <AdminTable
          columns={COLUMNS}
          rows={rows}
          searchPlaceholder="Search manage artists..."
          renderActions={(row) => (
            <>
              <button
                type="button"
                onClick={() => startEdit(artists.find((artist) => artist.id === row.id))}
                className="rounded-[6px] bg-app-accent/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-app-accent transition-colors hover:bg-app-accent/25"
              >
                EDIT
              </button>
              <button
                type="button"
                onClick={() => remove(artists.find((artist) => artist.id === row.id))}
                className="rounded-[6px] bg-[#ef4444]/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-[#ef4444] transition-colors hover:bg-[#ef4444]/25"
              >
                DELETE
              </button>
            </>
          )}
        />
      </div>
    </PageShell>
  )
}

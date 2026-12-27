import { useCallback, useEffect, useState } from 'react'
import AdminTable from '../../components/admin/AdminTable.jsx'
import PageShell from '../../components/layout/PageShell.jsx'
import { getErrorMessage } from '../../services/api.js'
import { adminService } from '../../services/adminService.js'

const COLUMNS = [
  { key: 'name', label: 'GENRE' },
  { key: 'songCount', label: 'SONGS' },
]

const FIELD_CLASS =
  'mt-1.5 h-[42px] w-full rounded-[8px] border border-transparent bg-app-elevated px-3.5 text-[13px] text-app-text outline-none transition-colors placeholder:text-app-muted focus:border-app-accent/70'

export default function AdminManageGenresPage() {
  const [genres, setGenres] = useState([])
  const [name, setName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      const data = await adminService.listGenres()
      setGenres(data || [])
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Daftar genre tidak dapat dimuat.'))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const resetForm = () => {
    setName('')
    setEditingId(null)
  }

  const submit = async (event) => {
    event.preventDefault()
    setSaving(true)
    setError('')
    try {
      const payload = { name: name.trim() }
      if (editingId === null) {
        await adminService.createGenre(payload)
      } else {
        await adminService.updateGenre(editingId, payload)
      }
      resetForm()
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Genre tidak dapat disimpan.'))
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (genre) => {
    setEditingId(genre.id)
    setName(genre.name || '')
    setError('')
  }

  const remove = async (genre) => {
    if (!window.confirm(`Hapus genre "${genre.name}"?`)) return
    try {
      await adminService.deleteGenre(genre.id)
      if (editingId === genre.id) resetForm()
      await load()
    } catch (err) {
      setError(getErrorMessage(err, 'Genre tidak dapat dihapus.'))
    }
  }

  const rows = genres.map((genre) => ({
    id: genre.id,
    name: genre.name,
    songCount: genre.songCount,
  }))

  return (
    <PageShell>
      <div className="mt-6 pb-16">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-app-text sm:text-[32px]">
          Manage Genres
        </h1>

        <form
          onSubmit={submit}
          className="mt-5 rounded-[12px] border border-app-border/50 bg-app-card p-6"
        >
          <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-accent">
            {editingId === null ? 'ADD GENRE' : 'EDIT GENRE'}
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="w-full max-w-[320px]">
              <label className="block text-[12px] text-app-muted" htmlFor="genre-name">
                Genre name
              </label>
              <input
                id="genre-name"
                className={FIELD_CLASS}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Pop Rock"
                required
              />
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="submit"
                disabled={saving}
                className="h-[42px] rounded-[8px] bg-app-accent px-6 text-[12px] font-bold text-app-bg transition-all hover:brightness-110 disabled:opacity-60"
              >
                {saving ? 'Saving…' : editingId === null ? 'Add Genre' : 'Save Changes'}
              </button>
              {editingId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="h-[42px] rounded-[8px] bg-app-elevated px-5 text-[12px] font-medium text-app-text transition-colors hover:bg-[#333333]"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        </form>

        {error && <p className="mt-3 text-[12px] text-[#ef4444]">{error}</p>}

        <AdminTable
          columns={COLUMNS}
          rows={rows}
          searchPlaceholder="Search manage genres..."
          renderActions={(row) => (
            <>
              <button
                type="button"
                onClick={() => startEdit(genres.find((genre) => genre.id === row.id))}
                className="rounded-[6px] bg-app-accent/15 px-2.5 py-1 font-mono text-[10px] font-semibold text-app-accent transition-colors hover:bg-app-accent/25"
              >
                EDIT
              </button>
              <button
                type="button"
                onClick={() => remove(genres.find((genre) => genre.id === row.id))}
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

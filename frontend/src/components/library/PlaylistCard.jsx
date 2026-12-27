import { useEffect, useRef, useState } from 'react'
import SongCover from '../song/SongCover.jsx'

const COVER_ACCEPT = '.png,.jpg,.jpeg,.webp,.gif'

// Kartu playlist: cover 78px (bisa diklik untuk ganti foto cover) + judul
// (bisa diedit inline seperti rename file) + jumlah lagu.
export default function PlaylistCard({
  title,
  songs,
  artwork,
  cover,
  expanded = false,
  onToggle,
  onDelete,
  onRename,
  onUploadCover,
  children,
}) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(title)
  const [saving, setSaving] = useState(false)
  const [uploadingCover, setUploadingCover] = useState(false)
  const inputRef = useRef(null)
  const fileRef = useRef(null)

  useEffect(() => {
    setDraft(title)
  }, [title])

  useEffect(() => {
    if (!editing || !inputRef.current) return
    inputRef.current.focus()
    inputRef.current.select()
  }, [editing])

  const stop = (event) => event.stopPropagation()

  const open = () => {
    if (editing) return
    if (onToggle) onToggle()
  }

  const startEditing = (event) => {
    stop(event)
    setDraft(title)
    setEditing(true)
  }

  const cancelEditing = () => {
    setDraft(title)
    setEditing(false)
  }

  const commitRename = async () => {
    const trimmed = draft.trim()
    setEditing(false)
    if (!trimmed || trimmed === title || !onRename) {
      setDraft(title)
      return
    }
    setSaving(true)
    try {
      await onRename(trimmed)
    } catch {
      setDraft(title)
    } finally {
      setSaving(false)
    }
  }

  const handleCoverPick = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || !onUploadCover) return
    setUploadingCover(true)
    try {
      await onUploadCover(file)
    } finally {
      setUploadingCover(false)
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onClick={open}
      onKeyDown={(event) => {
        if (editing) return
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          open()
        }
      }}
      className="w-full max-w-[280px] cursor-pointer rounded-[12px] border border-app-border/40 bg-app-card p-3 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.02] hover:border-app-accent/40 hover:bg-app-elevated hover:shadow-lg hover:shadow-black/30"
    >
      <div className="flex items-start gap-[10px]">
        <div
          onClick={(event) => {
            if (!onUploadCover) return
            stop(event)
            fileRef.current?.click()
          }}
          title={onUploadCover ? 'Klik untuk ganti foto cover playlist' : undefined}
          className="group/cover relative size-[78px] shrink-0 overflow-hidden rounded-[8px]"
        >
          <SongCover
            cover={cover}
            artwork={artwork}
            title={title}
            className="size-full rounded-[8px]"
            iconClassName="text-[24px]"
          />
          {onUploadCover && (
            <>
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 opacity-0 transition-opacity duration-150 group-hover/cover:opacity-100">
                <svg
                  width="16"
                  height="16"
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
                <span className="mt-1 text-[9px] font-semibold text-white">
                  {uploadingCover ? 'Uploading…' : 'Foto'}
                </span>
              </div>
              <input
                ref={fileRef}
                type="file"
                accept={COVER_ACCEPT}
                onClick={stop}
                onChange={handleCoverPick}
                className="hidden"
              />
            </>
          )}
        </div>

        <span className="min-w-0 flex-1">
          {editing ? (
            <input
              ref={inputRef}
              type="text"
              value={draft}
              disabled={saving}
              onClick={stop}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commitRename}
              onKeyDown={(event) => {
                stop(event)
                if (event.key === 'Enter') {
                  event.preventDefault()
                  inputRef.current?.blur()
                } else if (event.key === 'Escape') {
                  event.preventDefault()
                  cancelEditing()
                }
              }}
              aria-label="Ubah nama playlist"
              className="w-full rounded-[6px] border border-app-accent/80 bg-app-bg px-2 py-0.5 text-[13.5px] font-semibold leading-[20px] text-app-text outline-none ring-2 ring-app-accent/20"
            />
          ) : (
            <span className="block truncate text-[14px] font-semibold leading-[20px] text-app-text">
              {title}
            </span>
          )}
          <span className="mt-0.5 block text-[11px] leading-[20px] text-app-muted">
            {saving || uploadingCover ? 'Menyimpan…' : `${songs} songs`}
          </span>
        </span>

        {onRename && !editing && (
          <button
            type="button"
            onClick={startEditing}
            aria-label={`Ubah nama ${title}`}
            title="Ubah nama"
            className="h-[24px] w-[24px] shrink-0 rounded-[6px] text-[12px] leading-[24px] text-app-muted transition-colors hover:bg-app-elevated hover:text-app-accent"
          >
            ✎
          </button>
        )}

        {onDelete && !editing && (
          <button
            type="button"
            onClick={(event) => {
              stop(event)
              onDelete()
            }}
            aria-label={`Hapus ${title}`}
            className="h-[24px] w-[24px] shrink-0 rounded-[6px] text-[13px] leading-[24px] text-app-muted transition-colors hover:bg-app-elevated hover:text-[#ef4444]"
          >
            ×
          </button>
        )}
      </div>

      {expanded && (
        <div onClick={stop} className="mt-[10px] border-t border-app-border pt-[6px]">
          {children}
        </div>
      )}
    </div>
  )
}

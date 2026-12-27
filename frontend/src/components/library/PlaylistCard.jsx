// Kartu playlist/setlist: artwork 78px + judul + jumlah lagu.
// Seluruh div kartu bisa diklik untuk membuka daftar lagunya di dalam kartu,
// sama seperti kartu lagu di My Favorites yang link-nya menutupi penuh kartu.
export default function PlaylistCard({
  title,
  songs,
  artwork,
  expanded = false,
  onToggle,
  onDelete,
  onRename,
  children,
}) {
  // Area daftar lagu yang sudah terbuka punya link dan tombol sendiri, jadi
  // klik di sana tidak boleh ikut membuka/menutup kartu.
  const stop = (event) => event.stopPropagation()

  const open = () => {
    if (onToggle) onToggle()
  }

  return (
    <div
      role="button"
      tabIndex={0}
      aria-expanded={expanded}
      onClick={open}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          open()
        }
      }}
      className="w-full max-w-[280px] cursor-pointer rounded-[12px] border border-app-border/40 bg-app-card p-3 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:scale-[1.02] hover:border-app-accent/40 hover:bg-app-elevated hover:shadow-lg hover:shadow-black/30"
    >
      <div className="flex items-start gap-[10px]">
        <span
          className="size-[78px] shrink-0 rounded-[8px]"
          style={{ backgroundColor: artwork }}
        />

        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-semibold leading-[20px] text-app-text">
            {title}
          </span>
          <span className="block text-[11px] leading-[20px] text-app-muted">{songs} songs</span>
        </span>

        {onRename && (
          <button
            type="button"
            onClick={(event) => {
              stop(event)
              onRename()
            }}
            aria-label={`Ubah ${title}`}
            title="Ubah nama & deskripsi"
            className="h-[24px] w-[24px] shrink-0 rounded-[6px] text-[12px] leading-[24px] text-app-muted hover:bg-app-elevated hover:text-app-accent"
          >
            ✎
          </button>
        )}

        {onDelete && (
          <button
            type="button"
            onClick={(event) => {
              stop(event)
              onDelete()
            }}
            aria-label={`Hapus ${title}`}
            className="h-[24px] w-[24px] shrink-0 rounded-[6px] text-[13px] leading-[24px] text-app-muted hover:bg-app-elevated hover:text-[#ef4444]"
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

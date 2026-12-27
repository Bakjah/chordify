import { useEffect, useRef, useState } from 'react'

// Custom dropdown pengganti native <select> agar tampilannya konsisten dan
// modern di semua browser (Windows/macOS/mobile), dengan dukungan keyboard Esc
// dan klik di luar untuk menutup.
export default function SelectDropdown({
  id,
  value,
  onChange,
  options,
  placeholder = 'Select…',
  className = '',
  buttonClassName = '',
  align = 'left',
}) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)

  // Normalisasi opsi: boleh berupa string atau { value, label }.
  const normalized = options.map((opt) =>
    typeof opt === 'object' && opt !== null ? opt : { value: opt, label: String(opt) }
  )

  const selected = normalized.find((opt) => String(opt.value) === String(value))

  useEffect(() => {
    if (!open) return undefined
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false)
    }
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 text-left outline-none transition-colors ${buttonClassName} ${
          open ? '!border-app-accent/70' : ''
        }`}
      >
        <span className={`truncate ${selected ? 'text-app-text' : 'text-app-muted'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={`shrink-0 text-app-muted transition-transform duration-150 ${
            open ? 'rotate-180 text-app-accent' : ''
          }`}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className={`animate-dropdown-enter absolute top-[calc(100%+6px)] z-40 max-h-[240px] min-w-full overflow-y-auto rounded-[12px] border border-white/10 bg-[#1e1e1e] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ring-1 ring-black/40 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {normalized.map((opt) => {
            const active = String(opt.value) === String(value)
            return (
              <button
                key={String(opt.value)}
                type="button"
                role="option"
                aria-selected={active}
                onClick={() => {
                  onChange(opt.value)
                  setOpen(false)
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-[8px] px-3 py-2 text-left text-[12.5px] leading-[18px] transition-colors ${
                  active
                    ? 'bg-app-accent/15 font-semibold text-app-accent'
                    : 'font-medium text-app-text/90 hover:bg-white/[0.07] hover:text-app-text'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {active && (
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="shrink-0"
                  >
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

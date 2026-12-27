import { NavLink, useLocation } from 'react-router-dom'
import { MEMBER_NAV } from '../../constants/library.js'
import { ROUTES } from '../../constants/routes.js'
import { useNotifications } from '../../context/NotificationContext.jsx'

// Halaman detail lagu (/songs/:id) masih bagian Song Library, tapi /songs/new
// dan /songs/:id/edit adalah halaman kerja pengguna.
const isSongDetail = (path) => /^\/songs\/[^/]+$/.test(path) && path !== ROUTES.ADD_SONG

export default function Sidebar({ mobile = false, onClose }) {
  const { pathname } = useLocation()
  const { unread } = useNotifications()

  // Hanya halaman yang sedang dibuka yang hijau dan bertitik.
  const isActive = (item) =>
    item.to === pathname || (item.to === ROUTES.SONGS && isSongDetail(pathname))

  const containerClass = mobile
    ? 'flex h-full w-full flex-col overflow-y-auto border-r border-app-border/70 bg-app-sidebar shadow-2xl shadow-black/60'
    : 'hidden h-screen w-[240px] shrink-0 self-start flex-col overflow-y-auto border-r border-app-border/60 bg-app-sidebar lg:sticky lg:top-0 lg:flex'

  return (
    <aside className={containerClass}>
      <div className="flex items-start justify-between px-6 pt-6 lg:pt-7">
        <div>
          <p className="text-[22px] font-bold leading-tight tracking-tight text-app-text lg:text-[24px]">
            CHORDIFY
          </p>
          <p className="mt-0.5 font-mono text-[9px] font-bold tracking-[0.12em] text-app-accent">
            YOUR GUITAR CHORD LIBRARY
          </p>
        </div>

        {mobile && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu"
            className="flex size-[34px] items-center justify-center rounded-[8px] bg-app-card text-[18px] leading-none text-app-muted transition-colors hover:bg-app-elevated hover:text-app-text"
          >
            ×
          </button>
        )}
      </div>

      <div className="mx-6 mt-4 h-px bg-app-border/70" />

      <nav className="mt-5 flex flex-col gap-1 px-4 pb-6">
        {MEMBER_NAV.map((item) => {
          const active = isActive(item)
          return (
            <NavLink
              key={item.label}
              to={item.to}
              onClick={onClose}
              className={`group relative flex h-[42px] items-center gap-2.5 rounded-[8px] px-3 text-[13px] font-medium transition-colors lg:h-[40px] ${
                active
                  ? 'bg-app-card text-app-accent'
                  : 'text-app-muted hover:bg-app-card/50 hover:text-app-text'
              }`}
            >
              <span
                className={`size-1.5 shrink-0 rounded-full transition-opacity ${
                  active ? 'bg-app-accent opacity-100' : 'bg-app-muted opacity-0 group-hover:opacity-40'
                }`}
              />
              <span className="truncate">{item.label}</span>
              {item.badge && unread > 0 && (
                <span
                  title={`${unread} notifikasi belum dibaca`}
                  className="ml-auto size-2 shrink-0 rounded-full bg-[#ef4444]"
                />
              )}
            </NavLink>
          )
        })}
      </nav>
    </aside>
  )
}

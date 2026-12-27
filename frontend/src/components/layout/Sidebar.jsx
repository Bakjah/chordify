import { NavLink, useLocation } from 'react-router-dom'
import { MEMBER_NAV } from '../../constants/library.js'
import { ROUTES } from '../../constants/routes.js'
import { useNotifications } from '../../context/NotificationContext.jsx'

// Halaman detail lagu (/songs/:id) masih bagian Song Library, tapi /songs/new
// dan /songs/:id/edit adalah halaman kerja pengguna.
const isSongDetail = (path) => /^\/songs\/[^/]+$/.test(path) && path !== ROUTES.ADD_SONG

export default function Sidebar() {
  const { pathname } = useLocation()
  const { unread } = useNotifications()

  // Hanya halaman yang sedang dibuka yang hijau dan bertitik.
  const isActive = (item) =>
    item.to === pathname || (item.to === ROUTES.SONGS && isSongDetail(pathname))

  return (
    // Sticky + self-start: sidebar tetap menempel di kiri layar saat halaman
    // digulir, dan ikut tinggi layar penuh supaya warnanya menutup sisi kiri.
    <aside className="hidden h-screen w-[240px] shrink-0 self-start flex-col overflow-y-auto border-r border-app-border/60 bg-app-sidebar lg:sticky lg:top-0 lg:flex">
      <div className="px-6 pt-7">
        <p className="text-[24px] font-bold tracking-tight leading-tight text-app-text">CHORDIFY</p>
        <p className="mt-0.5 font-mono text-[9px] font-bold tracking-[0.12em] text-app-accent">
          YOUR GUITAR CHORD LIBRARY
        </p>
      </div>

      <div className="mx-6 mt-4 h-px bg-app-border/70" />

      <nav className="mt-5 flex flex-col gap-1 px-4 pb-6">
        {MEMBER_NAV.map((item) => {
          const active = isActive(item)
          return (
            <NavLink
              key={item.label}
              to={item.to}
              className={`group relative flex h-[40px] items-center gap-2.5 rounded-[8px] px-3 text-[13px] font-medium transition-colors ${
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

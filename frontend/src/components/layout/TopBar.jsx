import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import SearchField from '../search/SearchField.jsx'
import { ROUTES } from '../../constants/routes.js'
import { useNotifications } from '../../context/NotificationContext.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import NotificationBell from './NotificationBell.jsx'

const DETAIL_TRAIL = 'DISCOVER  /  SONG LIBRARY  /  CHORD STUDIO'
const PUBLIC_TRAIL = 'DISCOVER  /  CHORDIFY'
const SPACE_TRAIL = 'YOUR SPACE  /  CHORDIFY'

// Halaman "diri sendiri" milik user: sidebar personal, top bar dengan trail YOUR SPACE.
const SPACE_PATHS = [
  ROUTES.LIBRARY,
  ROUTES.FAVORITES,
  ROUTES.PLAYLISTS,
  ROUTES.CONTRIBUTIONS,
  ROUTES.ADD_SONG,
  ROUTES.NOTIFICATIONS,
  ROUTES.VERIFICATION,
]

const MENU_ITEM =
  'flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-[12.5px] font-medium leading-[18px] text-app-text/90 transition-colors hover:bg-white/[0.07] hover:text-app-text'

export default function TopBar({ onOpenMenu }) {
  const { user, isAuthenticated, logout } = useAuth()
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const { unread } = useNotifications()
  const [menuOpen, setMenuOpen] = useState(false)
  const [keyword, setKeyword] = useState('')
  const menuRef = useRef(null)
  const initial = user?.username?.charAt(0).toUpperCase() || 'G'

  const inSpace = SPACE_PATHS.includes(pathname) || /^\/songs\/[^/]+\/edit$/.test(pathname)
  const isDetail = pathname.startsWith('/songs/') && !pathname.startsWith('/songs/new')

  const trail = inSpace ? SPACE_TRAIL : isDetail ? DETAIL_TRAIL : PUBLIC_TRAIL
  const placeholder = 'Search songs or artists'

  // Menu akun menutup sendiri saat pindah halaman atau klik di luar.
  useEffect(() => {
    setMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [menuOpen])

  const go = (path) => {
    setMenuOpen(false)
    navigate(path)
  }

  // Kolom search di top bar mengikuti kata kunci yang sedang dipakai di Song
  // Library, jadi keduanya tidak pernah menampilkan keadaan berbeda.
  useEffect(() => {
    setKeyword(new URLSearchParams(search).get('q') || '')
  }, [search])

  const submitSearch = () => {
    const q = keyword.trim()
    navigate(q ? `${ROUTES.SONGS}?q=${encodeURIComponent(q)}` : ROUTES.SONGS)
  }

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate(ROUTES.LOGIN, { replace: true })
  }

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-app-border/60 bg-app-bg/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[56px] w-full max-w-[1320px] items-center justify-between gap-2 px-4 sm:h-[72px] sm:gap-4 sm:px-6 lg:px-9">
        <div className="flex shrink-0 items-center gap-2.5">
          {onOpenMenu && (
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Buka menu navigasi"
              className="flex size-[34px] items-center justify-center rounded-[8px] border border-app-border/60 bg-app-card text-app-text transition-all duration-150 hover:bg-app-elevated active:scale-95 sm:size-[38px] lg:hidden"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>
          )}
          <p className="hidden truncate font-mono text-[10px] tracking-[0.08em] text-app-muted lg:block">
            {trail}
          </p>
          <Link
            to={ROUTES.HOME}
            className="text-[15px] font-bold tracking-tight text-app-text sm:text-[18px] lg:hidden"
          >
            CHORDIFY
          </Link>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 sm:gap-3">
          <Link
            to={ROUTES.SONGS}
            aria-label="Cari lagu"
            className="flex size-[34px] shrink-0 items-center justify-center rounded-full border border-app-border/60 bg-app-elevated text-[14px] text-app-muted transition-colors hover:text-app-text sm:hidden"
          >
            ⌕
          </Link>

          <SearchField
            value={keyword}
            onChange={setKeyword}
            onSubmit={submitSearch}
            placeholder={placeholder}
            className="hidden h-[40px] w-full max-w-[340px] rounded-full border border-app-border/60 bg-app-card px-4 transition-colors focus-within:border-app-accent/70 sm:flex"
            inputClassName="text-[13px]"
          />

          {isAuthenticated && <NotificationBell />}

          {isAuthenticated ? (
            <div ref={menuRef} className="relative shrink-0">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                aria-label="Menu akun"
                className="flex size-[34px] items-center justify-center overflow-hidden rounded-full border border-app-border/60 bg-app-elevated transition-all duration-150 hover:border-app-accent/60 hover:bg-app-card active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-app-accent sm:size-[38px]"
              >
                {user.profilePhotoUrl ? (
                  <img src={user.profilePhotoUrl} alt={user.username} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-[13px] font-bold text-app-accent sm:text-[14px]">{initial}</span>
                )}
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="animate-dropdown-enter absolute right-0 top-[44px] z-40 w-[236px] overflow-hidden rounded-[12px] border border-white/10 bg-[#1e1e1e] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ring-1 ring-black/40"
                >
                  <div className="flex items-center gap-2.5 rounded-[8px] bg-white/[0.03] px-3 py-2.5">
                    <div className="flex size-[32px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-app-accent/15 text-[13px] font-bold text-app-accent">
                      {user.profilePhotoUrl ? (
                        <img src={user.profilePhotoUrl} alt={user.username} className="h-full w-full object-cover" />
                      ) : (
                        initial
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold leading-[18px] text-app-text">
                        {user.username}
                      </p>
                      <p className="truncate text-[11px] leading-[15px] text-app-muted">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <div className="my-1.5 h-px w-full bg-white/[0.08]" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => go(ROUTES.NOTIFICATIONS)}
                    className={MENU_ITEM}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-app-muted" aria-hidden="true">
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                    <span>Notifications</span>
                    {unread > 0 && (
                      <span className="ml-auto rounded-full bg-[#ef4444] px-1.5 py-0.5 text-[10px] font-bold leading-none text-white">
                        {unread}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => go(ROUTES.VERIFICATION)}
                    className={MENU_ITEM}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-app-muted" aria-hidden="true">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                    <span>Verification Request</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => go(ROUTES.PROFILE(user.username))}
                    className={MENU_ITEM}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-app-muted" aria-hidden="true">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" />
                    </svg>
                    <span>My Profile</span>
                  </button>
                  <div className="my-1.5 h-px w-full bg-white/[0.08]" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-[12.5px] font-medium leading-[18px] text-[#f87171] transition-colors hover:bg-[#ef4444]/10 hover:text-[#ef4444]"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden="true">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to={ROUTES.LOGIN}
              aria-label="Masuk"
              className="flex size-[34px] shrink-0 items-center justify-center rounded-full border border-app-border/60 bg-app-elevated transition-colors hover:border-app-accent/60 hover:bg-app-card sm:size-[38px]"
            >
              <span className="text-[13px] font-bold text-app-accent sm:text-[14px]">{initial}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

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
  'flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-[12px] font-semibold leading-[18px] text-app-text transition-colors hover:bg-app-elevated'

export default function TopBar() {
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
      <div className="mx-auto flex h-[72px] w-full max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-9">
        <p className="hidden truncate font-mono text-[10px] tracking-[0.08em] text-app-muted md:block">
          {trail}
        </p>
        <Link
          to={ROUTES.HOME}
          className="text-[18px] font-bold tracking-tight text-app-text lg:hidden"
        >
          CHORDIFY
        </Link>

        <div className="flex flex-1 items-center justify-end gap-3">
          <SearchField
            value={keyword}
            onChange={setKeyword}
            onSubmit={submitSearch}
            placeholder={placeholder}
            className="h-[40px] w-full max-w-[340px] rounded-full border border-app-border/60 bg-app-card px-4 transition-colors focus-within:border-app-accent/70"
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
                className="flex size-[38px] items-center justify-center rounded-full border border-app-border/60 bg-app-elevated transition-colors hover:border-app-accent/60 hover:bg-app-card focus:outline-none focus-visible:ring-2 focus-visible:ring-app-accent"
              >
                <span className="text-[14px] font-bold text-app-accent">{initial}</span>
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 top-[46px] z-40 w-[220px] rounded-[12px] border border-app-border bg-app-card p-1.5 shadow-xl shadow-black/40"
                >
                  <div className="px-2.5 py-2">
                    <p className="truncate text-[13px] font-semibold leading-[18px] text-app-text">
                      {user.username}
                    </p>
                    <p className="truncate text-[11px] leading-[16px] text-app-muted">{user.email}</p>
                  </div>
                  <div className="my-1 h-px w-full bg-app-border/80" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => go(ROUTES.NOTIFICATIONS)}
                    className={MENU_ITEM}
                  >
                    Notifications
                    {unread > 0 && (
                      <span className="ml-auto rounded-full bg-[#ef4444] px-1.5 text-[10px] font-bold leading-[16px] text-white">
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
                    Verification Request
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => go(ROUTES.PROFILE(user.username))}
                    className={MENU_ITEM}
                  >
                    My Profile
                  </button>
                  <div className="my-1 h-px w-full bg-app-border/80" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className={MENU_ITEM}
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to={ROUTES.LOGIN}
              aria-label="Masuk"
              className="flex size-[38px] shrink-0 items-center justify-center rounded-full border border-app-border/60 bg-app-elevated transition-colors hover:border-app-accent/60 hover:bg-app-card"
            >
              <span className="text-[14px] font-bold text-app-accent">{initial}</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

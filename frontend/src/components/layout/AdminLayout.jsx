import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { ADMIN_NAV } from '../../constants/library.js'
import { ROUTES } from '../../constants/routes.js'
import { useNotifications } from '../../context/NotificationContext.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import NotificationBell from './NotificationBell.jsx'

const ADMIN_TRAILS = {
  '/admin': 'ADMINISTRATION  /  OVERVIEW',
}

const MENU_ITEM =
  'flex w-full items-center gap-2 rounded-[8px] px-2.5 py-2 text-left text-[12px] font-semibold leading-[18px] text-app-text transition-colors hover:bg-app-elevated'

export default function AdminLayout() {
  const { pathname } = useLocation()
  const { user, logout } = useAuth()
  const { unread } = useNotifications()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const trail = ADMIN_TRAILS[pathname] || 'ADMINISTRATION  /  MANAGEMENT'
  const initial = user?.username?.charAt(0).toUpperCase() || 'A'

  useEffect(() => {
    setMenuOpen(false)
    setMobileMenuOpen(false)
  }, [pathname])

  useEffect(() => {
    if (!mobileMenuOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileMenuOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileMenuOpen])

  useEffect(() => {
    if (!menuOpen) return undefined
    const onClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [menuOpen])

  const handleLogout = async () => {
    setMenuOpen(false)
    await logout()
    navigate(ROUTES.LOGIN, { replace: true })
  }

  const go = (path) => {
    setMenuOpen(false)
    navigate(path)
  }

  return (
    <div className="flex min-h-screen bg-app-bg text-app-text">
      <aside className="hidden h-screen w-[240px] shrink-0 self-start flex-col overflow-y-auto border-r border-app-border/60 bg-app-sidebar lg:sticky lg:top-0 lg:flex">
        <div className="px-6 pt-7">
          <p className="text-[24px] font-bold tracking-tight leading-tight text-app-text">CHORDIFY</p>
          <p className="mt-0.5 font-mono text-[9px] font-bold tracking-[0.12em] text-app-accent">
            ADMIN CONSOLE
          </p>
        </div>

        <div className="mx-6 mt-4 h-px bg-app-border/70" />

        <nav className="mt-5 flex flex-col gap-1 px-4">
          {ADMIN_NAV.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              end
              className={({ isActive }) =>
                `group flex h-[40px] items-center gap-2.5 rounded-[8px] px-3 text-[13px] font-medium transition-colors ${
                  isActive
                    ? 'bg-app-card text-app-accent'
                    : 'text-app-muted hover:bg-app-card/50 hover:text-app-text'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`size-1.5 shrink-0 rounded-full transition-opacity ${
                      isActive ? 'bg-app-accent opacity-100' : 'bg-app-muted opacity-0 group-hover:opacity-40'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto px-6 pb-6 pt-4">
          <div className="h-px bg-app-border/70" />
          <p className="mt-3.5 truncate text-[12px] font-semibold leading-[18px] text-app-text">
            @{user?.username}
          </p>
          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 h-[36px] w-full rounded-[8px] border border-app-border/60 bg-app-card text-[12px] font-medium text-app-muted transition-colors hover:bg-app-elevated hover:text-app-text"
          >
            Log out
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {mobileMenuOpen && (
          <div
            className="animate-backdrop-enter fixed inset-0 z-50 flex bg-black/70 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMobileMenuOpen(false)}
          >
            <aside
              className="animate-drawer-enter flex h-full w-[264px] max-w-[82vw] flex-col overflow-y-auto border-r border-app-border/70 bg-app-sidebar shadow-2xl shadow-black/60"
              onClick={(event) => event.stopPropagation()}
            >
              <div className="flex items-start justify-between px-6 pt-6">
                <div>
                  <p className="text-[22px] font-bold leading-tight tracking-tight text-app-text">
                    CHORDIFY
                  </p>
                  <p className="mt-0.5 font-mono text-[9px] font-bold tracking-[0.12em] text-app-accent">
                    ADMIN CONSOLE
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="flex size-[34px] items-center justify-center rounded-[8px] bg-app-card text-[18px] leading-none text-app-muted transition-colors hover:bg-app-elevated hover:text-app-text"
                >
                  ×
                </button>
              </div>

              <div className="mx-6 mt-4 h-px bg-app-border/70" />

              <nav className="mt-5 flex flex-col gap-1 px-4">
                {ADMIN_NAV.map((item) => (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    end
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `group flex h-[42px] items-center gap-2.5 rounded-[8px] px-3 text-[13px] font-medium transition-colors ${
                        isActive
                          ? 'bg-app-card text-app-accent'
                          : 'text-app-muted hover:bg-app-card/50 hover:text-app-text'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`size-1.5 shrink-0 rounded-full transition-opacity ${
                            isActive ? 'bg-app-accent opacity-100' : 'bg-app-muted opacity-0 group-hover:opacity-40'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>

              <div className="mt-auto px-6 pb-6 pt-4">
                <div className="h-px bg-app-border/70" />
                <p className="mt-3.5 truncate text-[12px] font-semibold leading-[18px] text-app-text">
                  @{user?.username}
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="mt-2 h-[38px] w-full rounded-[8px] border border-app-border/60 bg-app-card text-[12px] font-medium text-app-muted transition-colors hover:bg-app-elevated hover:text-app-text"
                >
                  Log out
                </button>
              </div>
            </aside>
          </div>
        )}

        <header className="sticky top-0 z-30 shrink-0 border-b border-app-border/60 bg-app-bg/95 backdrop-blur-sm">
          <div className="mx-auto flex h-[56px] w-full max-w-[1200px] items-center justify-between gap-2.5 px-4 sm:h-[72px] sm:px-6 lg:px-9">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Buka menu admin"
                className="flex size-[34px] shrink-0 items-center justify-center rounded-[8px] border border-app-border/60 bg-app-card text-app-text transition-all duration-150 hover:bg-app-elevated active:scale-95 sm:size-[38px] lg:hidden"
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
              <p className="truncate font-mono text-[9px] tracking-[0.08em] text-app-muted sm:text-[10px]">
                {trail}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <NotificationBell />

              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label="Menu akun"
                  className="flex size-[38px] items-center justify-center rounded-full border border-app-border/60 bg-app-elevated transition-all duration-150 hover:border-app-accent/60 hover:bg-app-card active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-app-accent"
                >
                  <span className="text-[14px] font-bold text-app-accent">{initial}</span>
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="animate-dropdown-enter absolute right-0 top-[46px] z-40 w-[220px] rounded-[12px] border border-app-border bg-app-card p-1.5 shadow-xl shadow-black/40"
                  >
                    <div className="px-2.5 py-2">
                      <p className="truncate text-[13px] font-semibold leading-[18px] text-app-text">
                        {user?.username}
                      </p>
                      <p className="truncate text-[11px] leading-[16px] text-app-muted">
                        {user?.email}
                      </p>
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
                      onClick={() => go(ROUTES.PROFILE(user?.username))}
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
            </div>
          </div>
        </header>
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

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
  'flex w-full items-center gap-2.5 rounded-[8px] px-3 py-2 text-left text-[12.5px] font-medium leading-[18px] text-app-text/90 transition-colors hover:bg-white/[0.07] hover:text-app-text'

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
    <div className="app-ambient-bg flex min-h-screen bg-app-bg text-app-text">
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
                  className="flex size-[38px] items-center justify-center overflow-hidden rounded-full border border-app-border/60 bg-app-elevated transition-all duration-150 hover:border-app-accent/60 hover:bg-app-card active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-app-accent"
                >
                  {user?.profilePhotoUrl ? (
                    <img src={user.profilePhotoUrl} alt={user.username} className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-[14px] font-bold text-app-accent">{initial}</span>
                  )}
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="animate-dropdown-enter absolute right-0 top-[44px] z-40 w-[236px] overflow-hidden rounded-[12px] border border-white/10 bg-[#1e1e1e] p-1.5 shadow-[0_16px_40px_rgba(0,0,0,0.55)] ring-1 ring-black/40"
                  >
                    <div className="flex items-center gap-2.5 rounded-[8px] bg-white/[0.03] px-3 py-2.5">
                      <div className="flex size-[32px] shrink-0 items-center justify-center overflow-hidden rounded-full bg-app-accent/15 text-[13px] font-bold text-app-accent">
                        {user?.profilePhotoUrl ? (
                          <img src={user.profilePhotoUrl} alt={user.username} className="h-full w-full object-cover" />
                        ) : (
                          initial
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold leading-[18px] text-app-text">
                          {user?.username}
                        </p>
                        <p className="truncate text-[11px] leading-[15px] text-app-muted">
                          {user?.email}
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
                      onClick={() => go(ROUTES.PROFILE(user?.username))}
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

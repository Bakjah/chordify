import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import TopBar from './TopBar.jsx'

// Shell aplikasi: sidebar desktop + mobile drawer (hamburger) + topbar global.
export default function MainLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { pathname } = useLocation()

  // Drawer otomatis menutup setiap pindah halaman.
  useEffect(() => {
    setMobileMenuOpen(false)
  }, [pathname])

  // Tutup drawer dengan tombol Escape dan kunci scroll body saat terbuka.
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

  return (
    <div className="app-ambient-bg flex min-h-screen bg-app-bg text-app-text">
      <Sidebar />

      {mobileMenuOpen && (
        <div
          className="animate-backdrop-enter fixed inset-0 z-50 flex bg-black/70 backdrop-blur-[2px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            className="animate-drawer-enter h-full w-[264px] max-w-[82vw]"
            onClick={(event) => event.stopPropagation()}
          >
            <Sidebar mobile onClose={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

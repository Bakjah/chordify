import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.js'

// Layout 2 kolom untuk Login/Register: pas satu layar (tanpa scroll) dengan
// animasi teks bertahap di panel kiri dan aura ambient di latar belakang.
export default function AuthLayout({ children }) {
  return (
    <div className="app-ambient-bg flex min-h-dvh bg-auth-bg font-sans text-white lg:h-dvh lg:overflow-hidden">
      <aside className="relative hidden w-[43%] max-w-[580px] shrink-0 flex-col justify-between overflow-hidden border-r border-white/[0.07] bg-auth-panel px-12 py-10 lg:flex xl:px-16">
        {/* Cahaya lembut di dalam panel hijau agar tidak datar */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 size-[380px] rounded-full bg-auth-green/20 blur-[100px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 -right-24 size-[360px] rounded-full bg-black/40 blur-[90px]"
        />

        <div className="animate-auth-text relative z-10" style={{ animationDelay: '0ms' }}>
          <Link to={ROUTES.WELCOME} className="inline-block transition-opacity hover:opacity-90">
            <p className="text-[28px] font-bold leading-tight tracking-tight text-white">
              CHORDIFY
            </p>
            <span className="mt-1.5 block h-[3px] w-8 rounded-full bg-auth-green" />
          </Link>
          <p className="mt-2.5 text-[14px] text-auth-mint/90">
            Your Personal Guitar Chord Library.
          </p>
        </div>

        <div className="relative z-10 my-auto">
          <h2 className="text-[34px] font-bold leading-[1.22] tracking-tight text-white xl:text-[42px]">
            <span
              className="animate-auth-text block"
              style={{ animationDelay: '120ms' }}
            >
              Discover songs.
            </span>
            <span
              className="animate-auth-text block"
              style={{ animationDelay: '260ms' }}
            >
              Learn chords.
            </span>
            <span
              className="animate-auth-text block text-auth-mint"
              style={{ animationDelay: '400ms' }}
            >
              Play your way.
            </span>
          </h2>
          <p
            className="animate-auth-text mt-4 max-w-[350px] text-[13.5px] leading-[1.6] text-auth-mint/75"
            style={{ animationDelay: '540ms' }}
          >
            Save favorites, build playlists, transpose chords in real time, and share guitar-ready
            songs with the community.
          </p>
        </div>

        <p
          className="animate-auth-text relative z-10 font-mono text-[10px] tracking-[0.1em] text-auth-mint/60"
          style={{ animationDelay: '660ms' }}
        >
          © 2026 CHORDIFY • PLAY • CREATE • CONNECT
        </p>
      </aside>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 lg:overflow-hidden lg:py-4">
        <div className="animate-page-enter w-full max-w-[430px]">
          <div className="mb-4 flex items-center justify-between lg:hidden">
            <Link to={ROUTES.WELCOME} className="inline-block">
              <p className="text-[18px] font-bold leading-tight tracking-tight text-white">
                CHORDIFY
              </p>
              <span className="mt-1 block h-[2.5px] w-6 rounded-full bg-auth-green" />
            </Link>
            <Link
              to={ROUTES.SONGS}
              className="font-mono text-[10px] font-medium tracking-wide text-auth-muted transition-colors hover:text-auth-green"
            >
              BROWSE AS GUEST →
            </Link>
          </div>

          <div className="rounded-[16px] border border-white/[0.08] bg-[#181818]/90 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.5)] backdrop-blur-md sm:p-7">
            {children}
          </div>
        </div>
      </main>
    </div>
  )
}

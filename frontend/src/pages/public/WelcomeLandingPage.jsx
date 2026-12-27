import Button from '../../components/ui/Button.jsx'
import HeroVisual from '../../components/landing/HeroVisual.jsx'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.js'

// Landing page pas 1 layar (tanpa scroll) dengan aura ambient, piringan vinyl
// berputar, dan kartu Now Playing yang mengorbit pelan.
export default function WelcomeLandingPage() {
  return (
    <div className="app-ambient-bg relative flex h-dvh flex-col overflow-hidden bg-chord-bg text-chord-text">
      <header className="shrink-0 border-b border-chord-border/70">
        <div className="mx-auto flex h-16 max-w-[1380px] items-center justify-between px-5 sm:h-20 sm:px-8 md:px-12">
          <div>
            <p className="text-[19px] font-bold leading-none tracking-tight sm:text-2xl">
              CHORDIFY
            </p>
            <span className="mt-1.5 block h-[3px] w-7 rounded-full bg-chord-green sm:w-8" />
          </div>
          <p className="hidden font-mono text-[10px] font-semibold tracking-[0.14em] text-chord-muted md:block">
            PLAY • CREATE • CONNECT
          </p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1380px] flex-1 items-center justify-between gap-8 overflow-hidden px-5 sm:px-8 md:px-12 lg:px-16">
        <section className="max-w-[580px]">
          <p
            className="animate-auth-text font-mono text-[10.5px] font-bold tracking-[0.12em] text-chord-green sm:text-xs"
            style={{ animationDelay: '0ms' }}
          >
            YOUR MUSIC. YOUR COMMUNITY.
          </p>

          <h1
            className="animate-auth-text mt-3.5 text-[32px] font-bold leading-[1.12] tracking-tight sm:mt-5 sm:text-[48px] lg:text-[58px]"
            style={{ animationDelay: '100ms' }}
          >
            Find your sound.
            <br />
            Play it your way.
          </h1>

          <p
            className="animate-auth-text mt-4 max-w-[520px] text-[14px] leading-[1.55] text-chord-muted sm:mt-5 sm:text-[17px]"
            style={{ animationDelay: '200ms' }}
          >
            Discover songs, explore chords, and share your music with a community that plays
            together.
          </p>

          <div
            className="animate-auth-text mt-7 flex flex-wrap items-center gap-3 sm:mt-10 sm:gap-4"
            style={{ animationDelay: '300ms' }}
          >
            <Button to={ROUTES.SONGS} variant="primary" className="w-[152px] !px-0 sm:w-[176px]">
              Try Now&nbsp;&nbsp;→
            </Button>
            <Button
              to={ROUTES.LOGIN}
              variant="secondary"
              className="w-[118px] !px-0 text-[13px] sm:w-[132px] sm:text-[15px]"
            >
              Sign in
            </Button>
          </div>

          <p
            className="animate-auth-text mt-6 text-[13px] text-chord-muted sm:mt-7 sm:text-sm"
            style={{ animationDelay: '380ms' }}
          >
            New to Chordify?&nbsp;&nbsp;
            <Link to={ROUTES.REGISTER} className="font-semibold text-chord-green hover:underline">
              Sign up
            </Link>
          </p>

          <p
            className="animate-auth-text mt-3 text-[11px] text-chord-muted/80 sm:text-xs"
            style={{ animationDelay: '440ms' }}
          >
            No account needed. Jump straight into discovery as a guest.
          </p>
        </section>

        <HeroVisual />
      </main>

      <footer className="mx-auto w-full max-w-[1380px] shrink-0 px-5 py-4 sm:px-8 sm:py-6 md:px-12 lg:px-16">
        <p className="whitespace-pre font-mono text-[10px] tracking-[0.06em] text-chord-muted/80">
          © 2026 CHORDIFY{'   •   '}MADE FOR THE LOVE OF MUSIC
        </p>
      </footer>
    </div>
  )
}

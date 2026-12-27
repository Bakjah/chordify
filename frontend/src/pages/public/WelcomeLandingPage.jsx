import Button from '../../components/ui/Button.jsx'
import HeroVisual from '../../components/landing/HeroVisual.jsx'
import { Link } from 'react-router-dom'
import { ROUTES } from '../../constants/routes.js'

// Figma: Desktop / 00 Welcome Landing (node 64:2)
export default function WelcomeLandingPage() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-chord-bg text-chord-text">
      <header className="border-b border-chord-border">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 sm:h-24 sm:items-start sm:px-6 sm:pt-8 md:px-12">
          <div>
            <p className="text-[19px] font-bold leading-[1.2] sm:text-2xl">CHORDIFY</p>
            <span className="mt-1 block h-[3px] w-7 rounded-sm bg-chord-green sm:mt-[7px] sm:w-8" />
          </div>
          <p className="hidden pt-2 text-[10px] font-semibold tracking-wide text-chord-muted md:block xl:mr-[300px]">
            PLAY • CREATE • CONNECT
          </p>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1440px] flex-1 items-start justify-between gap-8 px-5 pb-10 pt-8 sm:px-6 sm:pb-16 sm:pt-16 md:px-12 lg:pl-[88px] lg:pr-0 lg:pt-[122px]">
        <section className="animate-page-enter max-w-[650px]">
          <p className="text-[11px] font-bold tracking-wide text-chord-green sm:text-xs">
            YOUR MUSIC. YOUR COMMUNITY.
          </p>

          <h1 className="mt-4 text-[28px] font-bold leading-[1.16] tracking-tight sm:mt-[26px] sm:text-[50px] lg:text-[64px]">
            Find your sound.
            <br />
            Play it your way.
          </h1>

          <p className="mt-3.5 max-w-[590px] text-[14px] leading-[1.5] text-chord-muted sm:mt-6 sm:text-lg">
            Discover songs, explore chords, and share your music with a community that plays together.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3 sm:mt-[60px] sm:gap-4">
            <Button to={ROUTES.SONGS} variant="primary" className="w-[148px] !px-0 sm:w-[176px]">
              Try Now&nbsp;&nbsp;→
            </Button>
            <Button to={ROUTES.LOGIN} variant="secondary" className="w-[116px] !px-0 text-[13px] sm:w-[132px] sm:text-[15px]">
              Sign in
            </Button>
          </div>

          <p className="mt-6 text-[13px] text-chord-muted sm:mt-8 sm:text-sm">
            New to Chordify?&nbsp;&nbsp;
            <Link to={ROUTES.REGISTER} className="font-semibold text-chord-green hover:underline">
              Sign up
            </Link>
          </p>

          <p className="mt-5 text-[11px] text-chord-muted sm:mt-[30px] sm:text-xs">
            No account needed. Jump straight into discovery as a guest.
          </p>
        </section>

        <HeroVisual />
      </main>

      <footer className="mx-auto w-full max-w-[1440px] px-5 pb-8 sm:px-6 sm:pb-12 md:px-12 lg:pl-[88px]">
        <p className="whitespace-pre text-[10px] text-chord-muted">
          © 2026 CHORDIFY{'     •     '}MADE FOR THE LOVE OF MUSIC
        </p>
      </footer>
    </div>
  )
}

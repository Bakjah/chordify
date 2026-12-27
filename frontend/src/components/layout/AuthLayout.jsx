// Layout 2 kolom untuk Login/Register: panel brand hijau gelap (610px) + area form.
export default function AuthLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-auth-bg font-sans text-white">
      <aside className="hidden w-[42.36%] max-w-[610px] shrink-0 flex-col justify-between bg-auth-panel px-12 py-16 lg:flex xl:px-[70px] xl:py-[70px]">
        <div>
          <p className="text-[36px] font-bold tracking-tight leading-tight">CHORDIFY</p>
          <p className="mt-1.5 text-lg text-auth-mint">Your Personal Guitar Chord Library.</p>
        </div>
        <h2 className="my-auto text-[38px] font-bold leading-[1.3] tracking-tight xl:text-[42px]">
          Discover songs.
          <br />
          Learn chords.
          <br />
          Play your way.
        </h2>
        <div className="h-4" />
      </aside>

      <main className="flex flex-1 items-center justify-center px-6 py-12 xl:justify-start xl:pl-[100px]">
        <div className="animate-page-enter w-full max-w-[460px]">{children}</div>
      </main>
    </div>
  )
}

// Wrapper konten aplikasi yang responsif di desktop, tablet, dan mobile.
// `wide` memberi ruang horizontal lebih lega untuk halaman Song Detail.
export default function PageShell({ children, wide = false }) {
  return (
    <div
      className={
        wide
          ? 'mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8'
          : 'mx-auto w-full max-w-[1200px] px-4 sm:px-6 lg:px-9'
      }
    >
      {children}
    </div>
  )
}

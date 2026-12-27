import { useEffect, useState } from 'react'

// Menampilkan foto cover album/lagu kalau ada; jika belum diunggah (atau gagal
// dimuat), otomatis kembali menampilkan latar warna + logo musik ♫ bawaan.
export default function SongCover({
  cover,
  artwork = '#315a52',
  title = 'Song cover',
  className = '',
  iconClassName = 'text-[36px]',
}) {
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    setFailed(false)
  }, [cover])

  const showImage = Boolean(cover) && !failed

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden ${className}`}
      style={{ backgroundColor: artwork || '#315a52' }}
    >
      {showImage ? (
        <img
          src={cover}
          alt={title}
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
      ) : (
        <span className={`font-display font-bold leading-none text-white/95 ${iconClassName}`}>
          ♫
        </span>
      )}
    </div>
  )
}

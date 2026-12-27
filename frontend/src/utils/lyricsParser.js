// Mengubah blok teks "chord di atas lirik" menjadi pasangan chord + baris lirik
// yang dipakai backend, dan sebaliknya.
//
// Format teks: baris yang isinya hanya nama chord (boleh lebih dari satu dan
// boleh ada spasi di depan/tengah untuk meluruskan dengan lirik) dianggap
// sebagai baris chord untuk lirik di bawahnya. Tanda kurung siku opsional,
// jadi "   [G]" sama dengan "   G" dan spasi di depannya tetap dipertahankan.
//
// Chord yang ditulis di dalam baris lirik (misal "teks [G] lanjut") tidak
// diangkat ke baris di atasnya, karena posisinya menentukan; chord seperti ini
// ditampilkan menyatu di tempatnya.
const CHORD_PATTERN = /^[A-G][#b]?(\/[A-G][#b]?)?(m|maj|min|sus|dim|aug|add\d+|\d+)*$/

// Chord di dalam kurung siku, misalnya "[G]" atau "[Am7]".
const INLINE_CHORD_PATTERN = /\[([^\]\n]{1,12})\]/g

function stripBrackets(token) {
  return token.replace(/^\[/, '').replace(/\]$/, '')
}

function isChordLine(line) {
  const trimmed = line.trim()
  if (!trimmed) return false
  const tokens = trimmed.split(/\s+/)
  return tokens.every((token) => {
    const cleaned = stripBrackets(token)
    return cleaned.length > 0 && CHORD_PATTERN.test(cleaned)
  })
}

// Menghapus kurung siku pada setiap token chord tanpa menghilangkan spasi
// di depan maupun spasi antar-chord.
function normalizeChordLine(raw) {
  return raw.replace(/\S+/g, (token) => stripBrackets(token)).replace(/\s+$/, '')
}

/**
 * Memecah baris lirik jadi segmen teks dan segmen chord.
 *
 * <p>Segmen chord dipakai untuk menampilkan chord hijau tepat di posisi aslinya,
 * tanpa kurung siku.
 *
 * @param {string} line satu baris lirik
 * @returns {{type: 'text'|'chord', value: string}[]} segmen baris
 */
export function splitInlineChords(line) {
  const text = String(line || '')
  const segments = []
  let lastIndex = 0

  for (const match of text.matchAll(INLINE_CHORD_PATTERN)) {
    const value = match[1].trim()
    if (!CHORD_PATTERN.test(value)) continue
    if (match.index > lastIndex) {
      segments.push({ type: 'text', value: text.slice(lastIndex, match.index) })
    }
    segments.push({ type: 'chord', value })
    lastIndex = match.index + match[0].length
  }

  if (lastIndex < text.length) {
    segments.push({ type: 'text', value: text.slice(lastIndex) })
  }

  return segments
}

/**
 * Memecah teks editor menjadi daftar baris lirik beserta chord-nya.
 *
 * @param {string} text isi textarea
 * @returns {{chord: string, line: string}[]} baris yang siap dikirim ke API
 */
export function parseLyrics(text) {
  const rows = []
  let pendingChord = ''

  for (const raw of String(text || '').split('\n')) {
    // Baris kosong diabaikan, tapi spasi di depan baris chord dan lirik
    // tetap disimpan apa adanya supaya posisi chord terhadap lirik utuh.
    const trimmed = raw.trim()
    if (!trimmed) continue
    if (isChordLine(raw)) {
      pendingChord = normalizeChordLine(raw)
      continue
    }
    rows.push({ chord: pendingChord, line: raw })
    pendingChord = ''
  }

  // Chord di baris terakhir tidak punya baris lirik di bawahnya, jadi
  // dikaitkan ke baris lirik terakhir yang belum punya chord.
  if (pendingChord && rows.length > 0 && !rows[rows.length - 1].chord) {
    rows[rows.length - 1].chord = pendingChord
  }

  return rows
}

/**
 * Menyusun baris lirik kembali menjadi teks editor, mempertahankan spasi
 * di depan dan di antara chord.
 *
 * @param {{chord: string, line: string}[]} lyrics baris dari API
 * @returns {string} teks siap diletakkan di textarea
 */
export function formatLyrics(lyrics) {
  return (lyrics || [])
    .map(({ chord, line }) => {
      if (!chord || !chord.trim()) return line
      const formattedChord = chord.replace(/\S+/g, (token) => `[${stripBrackets(token)}]`)
      return `${formattedChord}\n${line}`
    })
    .join('\n')
}

import { useEffect, useState } from 'react'
import PageShell from '../../components/layout/PageShell.jsx'
import { VERIFICATION_CATEGORIES } from '../../constants/library.js'
import { getErrorMessage } from '../../services/api.js'
import { verificationService } from '../../services/verificationService.js'

const STATUS_STYLE = {
  PENDING: { chip: 'bg-[#493a1b]', text: 'text-[#fbbf24]' },
  APPROVED: { chip: 'bg-[#183c29]', text: 'text-app-accent' },
  REJECTED: { chip: 'bg-[#4a1f1f]', text: 'text-[#ef4444]' },
}

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'

export default function VerificationRequestPage() {
  const [category, setCategory] = useState('Verified Musician')
  const [proof, setProof] = useState('')
  const [proofUrl, setProofUrl] = useState('')
  const [applications, setApplications] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const loadApplications = () =>
    verificationService
      .mine()
      .then(setApplications)
      .catch(() => {
        // Gagal memuat riwayat tidak boleh menutupi form pengajuan.
      })

  useEffect(() => {
    loadApplications()
  }, [])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!proof.trim() && !proofUrl.trim()) {
      setError('Isi minimal salah satu: deskripsi bukti atau tautan bukti.')
      return
    }
    setSubmitting(true)
    setError('')
    setNotice('')
    try {
      await verificationService.submit({ category, proof: proof.trim(), proofUrl: proofUrl.trim() })
      setProof('')
      setProofUrl('')
      setNotice('Pengajuan terkirim dan sedang ditinjau admin.')
      await loadApplications()
    } catch (err) {
      setError(getErrorMessage(err, 'Pengajuan gagal dikirim.'))
    } finally {
      setSubmitting(false)
    }
  }

  const latest = applications[0]
  const statusStyle = latest ? STATUS_STYLE[latest.status] || STATUS_STYLE.PENDING : null

  return (
    <PageShell>
      <div className="mt-6 pb-16">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-app-text sm:text-[32px]">
          Get your verified badge
        </h1>
        <p className="mt-1 text-[14px] leading-[20px] text-app-muted">
          Help the community recognize your musical identity.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <form
            className="flex flex-col gap-5 rounded-[14px] border border-app-border/50 bg-app-card p-6 sm:p-7"
            onSubmit={handleSubmit}
          >
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-accent">
                VERIFICATION CATEGORY
              </p>

              <div className="mt-3 flex flex-col gap-2.5">
                {VERIFICATION_CATEGORIES.map((item) => {
                  const selected = category === item
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCategory(item)}
                      className={`flex h-[44px] w-full items-center gap-2.5 rounded-[8px] border px-4 text-left text-[13px] font-medium transition-colors ${
                        selected
                          ? 'border-app-accent/50 bg-[#183c29] text-app-accent'
                          : 'border-transparent bg-app-elevated text-app-text hover:border-app-border'
                      }`}
                    >
                      <span>{selected ? '◉' : '○'}</span>
                      <span>{item}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <label
                className="block text-[12px] font-medium leading-[20px] text-app-text"
                htmlFor="proof-description"
              >
                Proof description
              </label>
              <textarea
                id="proof-description"
                value={proof}
                onChange={(event) => setProof(event.target.value)}
                placeholder="Describe your role, official releases, or musical credits."
                className="mt-1.5 h-[96px] w-full resize-none rounded-[8px] border border-transparent bg-app-elevated p-3.5 text-[13px] leading-[20px] text-app-text outline-none transition-colors placeholder:text-app-muted focus:border-app-accent/70"
              />
            </div>

            <div>
              <label
                className="block text-[12px] font-medium leading-[20px] text-app-text"
                htmlFor="proof-url"
              >
                Proof URL
              </label>
              <input
                id="proof-url"
                value={proofUrl}
                onChange={(event) => setProofUrl(event.target.value)}
                placeholder="https://official-website.com/artist"
                className="mt-1.5 h-[44px] w-full rounded-[8px] border border-transparent bg-app-elevated px-3.5 text-[13px] text-app-text outline-none transition-colors placeholder:text-app-muted focus:border-app-accent/70"
              />
            </div>

            <div className="pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="h-[44px] w-full rounded-[9px] bg-app-accent px-6 text-[13px] font-bold text-app-bg transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:w-[190px]"
              >
                {submitting ? 'Submitting…' : 'Submit Request'}
              </button>

              {error && (
                <p className="mt-3 text-[12px] leading-[18px] text-[#ef4444]">{error}</p>
              )}
              {notice && (
                <p className="mt-3 text-[12px] leading-[18px] text-app-accent">{notice}</p>
              )}
            </div>
          </form>

          <div className="flex flex-col gap-5">
            <aside className="rounded-[12px] border border-app-border/50 bg-app-card p-6">
              <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-accent">
                HOW IT WORKS
              </p>
              <ol className="mt-3.5 flex flex-col gap-2 text-[13px] leading-[20px] text-app-muted">
                <li>1. Choose the category that fits.</li>
                <li>2. Add credible proof and links.</li>
                <li>3. Admin reviews your request.</li>
                <li>4. Approved badges appear publicly.</li>
              </ol>
            </aside>

            <aside className="rounded-[12px] border border-app-border/50 bg-app-card p-6">
              <p className="font-mono text-[10px] font-bold tracking-[0.06em] text-app-muted">
                CURRENT APPLICATION
              </p>
              {latest && statusStyle ? (
                <div className="mt-3.5">
                  <span
                    className={`inline-flex h-[28px] items-center rounded-full px-4 font-mono text-[10px] font-bold tracking-wide ${statusStyle.chip} ${statusStyle.text}`}
                  >
                    {latest.status}
                  </span>
                  <p className="mt-2.5 text-[11px] leading-[18px] text-app-muted">
                    Submitted {formatDate(latest.createdAt)}
                  </p>
                  {latest.adminNote && (
                    <p className="mt-1.5 text-[11px] leading-[17px] text-app-muted">
                      {latest.adminNote}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-3 text-[12px] leading-[20px] text-app-muted">
                  Belum ada pengajuan.
                </p>
              )}
            </aside>
          </div>
        </div>
      </div>
    </PageShell>
  )
}

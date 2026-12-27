import { useEffect, useState } from 'react'
import StatCard from '../../components/admin/StatCard.jsx'
import PageShell from '../../components/layout/PageShell.jsx'
import { getErrorMessage } from '../../services/api.js'
import { adminService } from '../../services/adminService.js'

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    adminService
      .stats()
      .then((data) => {
        if (active) {
          setStats(data)
          setError('')
        }
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Statistik tidak dapat dimuat.'))
      })
    return () => {
      active = false
    }
  }, [])

  const cards = stats
    ? [
        { label: 'Total Users', value: stats.totalUsers },
        { label: 'Total Songs', value: stats.totalSongs },
        { label: 'Published', value: stats.publishedSongs },
        { label: 'Open Reports', value: stats.openReports },
        { label: 'Verified Users', value: stats.verifiedUsers },
      ]
    : []

  const queue = stats
    ? [
        { value: stats.pendingVerifications, label: 'Pending verification' },
        { value: stats.openReports, label: 'Open reports' },
        { value: stats.pendingSongs, label: 'Songs awaiting review' },
      ]
    : []

  return (
    <PageShell>
      <div className="mt-4 pb-12 sm:mt-6 sm:pb-16">
        <h1 className="text-[21px] font-bold leading-tight tracking-tight text-app-text sm:text-[32px]">
          Dashboard overview
        </h1>
        <p className="mt-1 text-[12px] leading-[18px] text-app-muted sm:text-[14px] sm:leading-[20px]">
          Monitor platform activity and review community submissions.
        </p>

        {error && <p className="mt-4 text-[13px] text-[#ef4444]">{error}</p>}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-7 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {cards.map((stat) => (
            <StatCard key={stat.label} value={stat.value} label={stat.label} />
          ))}
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <section className="rounded-[12px] border border-app-border/50 bg-app-card p-6">
            <h2 className="text-[18px] font-semibold leading-[26px] text-app-text">
              Recent activity
            </h2>
            <div className="mt-4 divide-y divide-app-border/60">
              {(stats?.recentActivity || []).map((item) => (
                <p key={item} className="py-3.5 text-[13px] leading-[20px] text-app-text">
                  {item}
                </p>
              ))}
              {stats && stats.recentActivity.length === 0 && (
                <p className="py-6 text-[13px] leading-[20px] text-app-muted">
                  Belum ada aktivitas.
                </p>
              )}
            </div>
          </section>

          <section className="rounded-[12px] border border-app-border/50 bg-app-card p-6">
            <h2 className="text-[18px] font-semibold leading-[26px] text-app-text">
              Needs your attention
            </h2>
            <div className="mt-5 flex flex-col gap-5">
              {queue.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-4 rounded-[10px] bg-app-elevated/60 px-4 py-3.5"
                >
                  <p className="min-w-[44px] text-[26px] font-bold leading-none text-app-accent">
                    {item.value}
                  </p>
                  <p className="text-[13px] font-medium leading-[20px] text-app-text">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  )
}

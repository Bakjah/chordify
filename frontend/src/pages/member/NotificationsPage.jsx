import { useCallback, useEffect, useState } from 'react'
import PageShell from '../../components/layout/PageShell.jsx'
import { useNotifications } from '../../context/NotificationContext.jsx'
import { getErrorMessage } from '../../services/api.js'
import { notificationService } from '../../services/notificationService.js'

function formatTime(value) {
  if (!value) return '-'
  return new Date(value).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function NotificationsPage() {
  const [filter, setFilter] = useState('ALL')
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const { refresh } = useNotifications()

  const load = useCallback(async (unreadOnly) => {
    try {
      const data = await notificationService.list({ unread: unreadOnly })
      setItems(data || [])
      setError('')
    } catch (err) {
      setError(getErrorMessage(err, 'Notifikasi tidak dapat dimuat.'))
    }
  }, [])

  useEffect(() => {
    load(filter === 'UNREAD')
  }, [filter, load])

  const markAsRead = async (id) => {
    try {
      await notificationService.markAsRead(id)
      await load(filter === 'UNREAD')
      await refresh()
    } catch (err) {
      setError(getErrorMessage(err, 'Notifikasi tidak dapat ditandai.'))
    }
  }

  const markAllAsRead = async () => {
    try {
      await notificationService.markAllAsRead()
      await load(filter === 'UNREAD')
      await refresh()
    } catch (err) {
      setError(getErrorMessage(err, 'Notifikasi tidak dapat ditandai.'))
    }
  }

  return (
    <PageShell>
      <div className="mt-6 pb-16">
        <h1 className="text-[28px] font-bold leading-tight tracking-tight text-app-text sm:text-[32px]">
          Notifications
        </h1>
        <p className="mt-1 text-[14px] leading-[20px] text-app-muted">
          Updates about your contributions and community activity.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-6">
          {['ALL', 'UNREAD'].map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`font-mono text-[11px] font-semibold leading-[22px] transition-colors ${
                filter === item
                  ? 'text-app-accent underline decoration-app-accent decoration-2 underline-offset-[6px]'
                  : 'text-app-muted hover:text-app-text'
              }`}
            >
              {item}
            </button>
          ))}

          <button
            type="button"
            onClick={markAllAsRead}
            className="ml-auto font-mono text-[11px] font-medium leading-[22px] text-app-muted transition-colors hover:text-app-text"
          >
            MARK ALL READ
          </button>
        </div>

        {error && <p className="mt-4 text-[13px] text-[#ef4444]">{error}</p>}

        <div className="mt-6 flex flex-col gap-3.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-[12px] border border-app-border/40 bg-app-card px-5 py-4 transition-colors hover:border-app-border sm:flex-row sm:items-center"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                <span
                  className={`mt-1.5 size-2.5 shrink-0 rounded-full ${
                    item.unread ? 'bg-app-accent' : 'bg-app-muted/50'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold leading-[20px] text-app-text">
                    {item.title}
                  </p>
                  <p className="mt-1 text-[13px] leading-[19px] text-app-muted">{item.body}</p>
                  <p className="mt-1.5 font-mono text-[10px] text-app-muted/80">
                    {formatTime(item.createdAt)}
                  </p>
                </div>
              </div>

              <div className="shrink-0 pl-6 sm:pl-4">
                {item.unread ? (
                  <button
                    type="button"
                    onClick={() => markAsRead(item.id)}
                    className="rounded-[6px] border border-app-accent/30 bg-app-accent/10 px-3 py-1.5 font-mono text-[10px] font-semibold text-app-accent transition-colors hover:bg-app-accent/20"
                  >
                    MARK READ
                  </button>
                ) : (
                  <span className="font-mono text-[10px] font-medium text-app-muted">READ</span>
                )}
              </div>
            </div>
          ))}

          {items.length === 0 && !error && (
            <p className="rounded-[12px] border border-app-border/40 bg-app-card/50 py-10 text-center text-[13px] text-app-muted">
              Belum ada notifikasi.
            </p>
          )}
        </div>
      </div>
    </PageShell>
  )
}

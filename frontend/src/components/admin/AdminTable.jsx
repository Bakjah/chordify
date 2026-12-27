import { useState } from 'react'

const STATUS_TONES = {
  PUBLISHED: 'bg-app-accent/15 text-app-accent',
  ACTIVE: 'bg-app-accent/15 text-app-accent',
  VERIFIED: 'bg-app-accent/15 text-app-accent',
  APPROVED: 'bg-app-accent/15 text-app-accent',
  RESOLVED: 'bg-app-accent/15 text-app-accent',
  OPEN: 'bg-[#fbbf24]/15 text-[#fbbf24]',
  PENDING: 'bg-[#fbbf24]/15 text-[#fbbf24]',
  REVIEWED: 'bg-app-elevated text-app-muted',
  NONE: 'bg-app-elevated text-app-muted',
  DISMISSED: 'bg-app-elevated text-app-muted',
  REJECTED: 'bg-[#ef4444]/15 text-[#ef4444]',
}

export default function AdminTable({ columns, rows, searchPlaceholder, renderActions }) {
  const [keyword, setKeyword] = useState('')

  const visible = rows.filter((row) =>
    columns.some((column) =>
      String(row[column.key] ?? '').toLowerCase().includes(keyword.trim().toLowerCase())
    )
  )

  return (
    <div className="mt-5">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-[42px] w-full max-w-[460px] items-center rounded-[10px] border border-app-border/60 bg-app-card px-4 transition-colors focus-within:border-app-accent/70">
          <span className="text-[13px] text-app-muted">⌕</span>
          <input
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder={searchPlaceholder}
            className="ml-2.5 w-full bg-transparent text-[13px] text-app-text outline-none placeholder:text-app-muted"
          />
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded-[12px] border border-app-border/60 bg-app-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left">
            <thead>
              <tr className="border-b border-app-border/70">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className="px-4 py-3.5 font-mono text-[10px] font-bold tracking-[0.06em] text-app-muted"
                  >
                    {column.label}
                  </th>
                ))}
                {renderActions && (
                  <th className="px-4 py-3.5 text-right font-mono text-[10px] font-bold tracking-[0.06em] text-app-muted">
                    ACTIONS
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-app-border/40">
              {visible.map((row, rowIndex) => (
                <tr
                  key={row.id ?? rowIndex}
                  className="transition-colors odd:bg-app-elevated/45 hover:bg-app-elevated"
                >
                  {columns.map((column) => {
                    const value = row[column.key]
                    const badgeTone = STATUS_TONES[value]
                    return (
                      <td
                        key={column.key}
                        className="max-w-[260px] truncate px-4 py-3.5 text-[12px] leading-[18px] text-app-text"
                      >
                        {badgeTone ? (
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide ${badgeTone}`}
                          >
                            {value}
                          </span>
                        ) : (
                          value
                        )}
                      </td>
                    )
                  })}
                  {renderActions && (
                    <td className="whitespace-nowrap px-4 py-3.5 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {renderActions(row)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
              {visible.length === 0 && (
                <tr>
                  <td
                    colSpan={columns.length + (renderActions ? 1 : 0)}
                    className="px-4 py-12 text-center text-[13px] text-app-muted"
                  >
                    Tidak ada data yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-app-border/60 px-4 py-3">
          <p className="font-mono text-[10px] text-app-muted">
            Showing {visible.length === 0 ? 0 : 1}–{visible.length} of {visible.length}
          </p>
        </div>
      </div>
    </div>
  )
}

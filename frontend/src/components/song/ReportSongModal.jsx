import { useState } from 'react'
import { REPORT_CATEGORIES } from '../../services/reportService.js'

export default function ReportSongModal({ onClose, onSubmit }) {
  const [category, setCategory] = useState(null)
  const [details, setDetails] = useState('')

  return (
    <div
      className="animate-backdrop-enter fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="animate-modal-enter w-full max-w-[600px] rounded-[16px] border border-[#474747] bg-app-card p-6 shadow-2xl shadow-black/60 sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-col gap-1">
          <h2 className="text-[22px] font-semibold leading-tight text-app-text sm:text-[24px]">
            Report this song
          </h2>
          <p className="text-[13px] leading-[20px] text-[#adadad]">
            Tell the moderation team what is wrong with this song entry.
          </p>
        </div>

        <p className="mt-5 text-[13px] font-semibold leading-[20px] text-[#ebebeb]">
          Why are you reporting this song?
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {REPORT_CATEGORIES.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setCategory(item.value)}
              className={`rounded-[8px] border px-3 py-2 text-left text-[12px] leading-[18px] transition-colors ${
                category === item.value
                  ? 'border-app-accent bg-app-accent/15 text-app-accent'
                  : 'border-[#4f4f4f] bg-[#303030] text-[#e0e0e0] hover:border-[#6a6a6a] hover:bg-[#383838]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <p className="mt-5 text-[13px] font-semibold leading-[20px] text-[#ebebeb]">
          Additional details
        </p>
        <textarea
          value={details}
          onChange={(event) => setDetails(event.target.value)}
          placeholder="Describe the issue and include any useful context..."
          className="mt-2.5 h-[116px] w-full resize-none rounded-[8px] border border-[#474747] bg-[#1a1a1a] p-3 text-[13px] leading-[20px] text-app-text outline-none transition-colors placeholder:text-[#878787] focus:border-app-accent"
        />

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-[8px] bg-[#333333] px-4 py-2.5 text-[12px] font-semibold text-[#f0f0f0] transition-colors hover:bg-[#3f3f3f]"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!category}
            onClick={() => onSubmit({ category, details })}
            className="rounded-[8px] bg-[#1cb854] px-4 py-2.5 text-[12px] font-semibold text-[#0a140d] transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Submit report
          </button>
        </div>
      </div>
    </div>
  )
}

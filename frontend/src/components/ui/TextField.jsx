import { forwardRef, useId } from 'react'

/** Input gelap untuk halaman auth dengan border halus & focus ring smooth. */
const TextField = forwardRef(function TextField({ label, error, className = '', ...rest }, ref) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1 block text-[11.5px] font-medium text-white/90">
        {label}
      </label>
      <input
        id={id}
        ref={ref}
        aria-invalid={Boolean(error)}
        className={`h-[40px] w-full rounded-[9px] border bg-auth-input px-3.5 text-[13px] text-white placeholder-auth-muted/80 outline-none transition-all duration-150 hover:border-white/20 focus:border-auth-green focus:ring-2 focus:ring-auth-green/20 sm:h-[42px] ${
          error ? 'border-red-500/70 focus:border-red-500 focus:ring-red-500/20' : 'border-white/[0.08]'
        }`}
        {...rest}
      />
      {error && <p className="mt-1 text-[11px] text-red-400">{error}</p>}
    </div>
  )
})

export default TextField

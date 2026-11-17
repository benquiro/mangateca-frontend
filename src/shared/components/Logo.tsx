import { cn } from '@/shared/lib/utils'

/** Manga speech bubble with a book (`public/favicon.svg`); colors belong to the logo only. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={cn('size-9 shrink-0', className)}>
      <path
        d="M100 24 C56 24 24 54 24 90 C24 116 42 138 68 148 L60 176 L92 150 C95 150.3 97.5 150.5 100 150.5 C144 150.5 176 120.5 176 90 C176 54 144 24 100 24 Z"
        fill="#4EBA9D"
      />
      <g transform="translate(100,92)">
        <path
          d="M-36 -22 L-2 -28 L-2 24 L-36 30 C-39 30.5 -42 28 -42 25 L-42 -14 C-42 -18 -39 -21.5 -36 -22 Z"
          fill="#F4F1EA"
        />
        <path
          d="M36 -22 L2 -28 L2 24 L36 30 C39 30.5 42 28 42 25 L42 -14 C42 -18 39 -21.5 36 -22 Z"
          fill="#FFFFFF"
        />
        <g stroke="#4EBA9D" strokeWidth="2.5" strokeLinecap="round">
          <line x1="-32" y1="-8" x2="-8" y2="-11" />
          <line x1="-32" y1="2" x2="-8" y2="-1" />
          <line x1="-32" y1="12" x2="-14" y2="9" />
        </g>
        <circle cx="18" cy="-6" r="9" fill="#F2A93B" />
        <path d="M12 -2 L18 -10 L24 -2 Z" fill="#ffffff" />
      </g>
      <path
        d="M158 32 L160.5 39.5 L168 42 L160.5 44.5 L158 52 L155.5 44.5 L148 42 L155.5 39.5 Z"
        fill="#E85D5D"
      />
      <circle cx="30" cy="140" r="5" fill="#FFC94A" />
    </svg>
  )
}

/** Logo and name, `36px` in the header and footer. */
export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight">Mangateca</span>
    </span>
  )
}

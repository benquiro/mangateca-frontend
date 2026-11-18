import { Check, Eye, EyeOff } from 'lucide-react'
import { useState, type ComponentProps } from 'react'

import { cn } from '@/shared/lib/utils'

import { Input } from './input'

/** Password field with an eye button that shows or hides what was typed. */
export function PasswordInput({ className, id, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  const [visible, setVisible] = useState(false)

  return (
    <span className="relative block w-full">
      <Input
        id={id}
        type={visible ? 'text' : 'password'}
        className={cn('pe-11', className)}
        {...props}
      />
      <button
        type="button"
        aria-controls={id}
        aria-pressed={visible}
        aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        onClick={() => setVisible((value) => !value)}
        className="absolute inset-y-0 end-1 my-auto grid h-8 w-9 place-items-center rounded-sm text-muted-foreground transition-colors duration-150 hover:text-foreground"
      >
        {visible ? (
          <EyeOff aria-hidden="true" className="size-4" />
        ) : (
          <Eye aria-hidden="true" className="size-4" />
        )}
      </button>
    </span>
  )
}

/** The only password rule, shown under the field; its mark turns green when it is met. */
export function PasswordRule({ met }: { met: boolean }) {
  return (
    <span
      className={cn(
        'flex items-center gap-1.5 transition-colors duration-150',
        met && 'text-brand-ink',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid size-4 shrink-0 place-items-center rounded-full transition-colors duration-150',
          met ? 'bg-accent' : 'bg-muted',
        )}
      >
        <Check className="size-2.5" />
      </span>
      <span>
        Entre 8 y 64 caracteres. Puedes usar una frase que recuerdes.
        {met && <span className="sr-only"> Cumple la regla.</span>}
      </span>
    </span>
  )
}

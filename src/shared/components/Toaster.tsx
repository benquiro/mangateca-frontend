import { Toaster as Sonner } from 'sonner'

/**
 * Where `useToast` messages appear. Mounted once, inside the router (the cards contain links).
 * `toaster` swaps Sonner's slide for the prototype's entrance (`globals.css`).
 */
export function Toaster() {
  return (
    <Sonner
      className="toaster"
      position="bottom-right"
      offset={24}
      mobileOffset={16}
      visibleToasts={3}
    />
  )
}

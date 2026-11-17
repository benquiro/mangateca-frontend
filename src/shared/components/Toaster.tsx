import { Toaster as Sonner } from 'sonner'

/** Where `useToast` messages appear. Mounted once, inside the router (the cards contain links). */
export function Toaster() {
  return <Sonner position="bottom-right" offset={24} mobileOffset={16} visibleToasts={3} />
}

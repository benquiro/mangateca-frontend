import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { StyleGuidePage } from '@/app/StyleGuidePage'
import '@/styles/globals.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StyleGuidePage />
  </StrictMode>,
)

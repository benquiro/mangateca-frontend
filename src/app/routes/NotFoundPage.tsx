import { BookText } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router'

import { MessageLayout } from '@/app/layouts/MessageLayout'
import { ResultScreen } from '@/shared/components/ResultScreen'
import { Button } from '@/shared/ui/button'

export function NotFoundPage({ boxed = false }: { boxed?: boolean }) {
  const Wrapper = boxed ? Fragment : MessageLayout
  return (
    <Wrapper>
      <ResultScreen
        icon={<BookText />}
        stacked={boxed}
        eyebrow="Error 404"
        title="No encontramos esta página"
        description="Puede que la dirección esté mal escrita o que la página ya no exista. Busca lo que querías arriba o sigue desde el inicio."
        actions={
          <>
            <Button asChild size="lg">
              <Link to="/">Ir al inicio</Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link to="/catalog?sort=createdAt,desc">Ver novedades</Link>
            </Button>
          </>
        }
      />
    </Wrapper>
  )
}

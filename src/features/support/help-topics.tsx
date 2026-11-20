import { CircleHelp, FileText, RotateCcw, ShieldCheck, Truck, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { formatClp } from '@/shared/lib/format'
import { FREE_SHIPPING_FROM } from '@/shared/lib/cart'

import { FaqGroup } from './FaqGroup'
import { ShippingFacts } from './ShippingFacts'

export const HELP_TOPIC_IDS = ['shipping', 'returns', 'faq', 'terms', 'privacy'] as const
export type HelpTopicId = (typeof HELP_TOPIC_IDS)[number]

export interface HelpTopic {
  label: string
  icon: LucideIcon
  intro: string
  /** Terms and privacy carry their date under the intro. */
  updated?: string
  body: ReactNode
}

const UPDATED = '16 de noviembre de 2026'
const FREE_FROM = formatClp(FREE_SHIPPING_FROM)

export const HELP_TOPICS: Record<HelpTopicId, HelpTopic> = {
  shipping: {
    label: 'Envíos y entregas',
    icon: Truck,
    intro: 'Despachamos a todo Chile. Esto es lo que cuesta y cómo sigues tu pedido.',
    body: (
      <>
        <ShippingFacts freeFrom={FREE_FROM} />
        <div className="mt-10">
          <h2 id="cost">Costo del envío</h2>
          <p>
            El envío cuesta <strong>$3.990</strong> por pedido, sin importar cuántos productos lleve
            ni a qué región vaya. Si los productos suman <strong>{FREE_FROM} o más</strong>, el
            envío es gratis. El carrito te muestra cuánto te falta para llegar.
          </p>
          <h2 id="time">Cuándo llega</h2>
          <p>
            El plazo depende de la comuna de destino y de la empresa de transporte. Cuando enviamos
            tu pedido te escribimos con el número de seguimiento: con él ves en todo momento dónde
            está.
          </p>
          <p>
            Los próximos lanzamientos no se pueden comprar todavía: con <strong>Avisarme</strong> te
            escribimos el día que lleguen a la tienda.
          </p>
          <h2 id="tracking">Seguir tu pedido</h2>
          <ol>
            <li>
              Cuando enviamos el pedido te llega un correo con la empresa de transporte y el número
              de seguimiento.
            </li>
            <li>
              También lo ves en <Link to="/account/orders">Mis pedidos</Link>, con el botón{' '}
              <strong>Seguir envío</strong>.
            </li>
            <li>
              Al entregarlo, el pedido pasa a <strong>Entregado</strong> y puedes escribir una
              reseña de lo que compraste.
            </li>
          </ol>
          <h2 id="address">Cambiar la dirección</h2>
          <p>
            Si necesitas cambiar la dirección de un pedido,{' '}
            <Link to="/contact">escríbenos con el número de pedido</Link> antes de que lo enviemos.
          </p>
        </div>
      </>
    ),
  },
  returns: {
    label: 'Devoluciones',
    icon: RotateCcw,
    intro: 'Qué hacer si un producto llegó dañado, no es el que pediste o quieres devolverlo.',
    body: (
      <div>
        <h2 id="damaged">Si llegó dañado o no es el que pediste</h2>
        <p>
          Avísanos dentro de los primeros días desde que lo recibiste, con fotos del producto y del
          embalaje. Lo cambiamos o te devolvemos el dinero, y el envío corre por nuestra cuenta.
        </p>
        <h2 id="request">Cómo pedir una devolución</h2>
        <ol>
          <li>
            Entra en <Link to="/account/orders">Mis pedidos</Link> y abre el pedido entregado.
          </li>
          <li>
            Pulsa <strong>Solicitar devolución</strong>, elige los productos y cuéntanos el motivo.
          </li>
          <li>Te respondemos por correo con los pasos para enviarlo.</li>
        </ol>
        <h2 id="refund">Reembolsos</h2>
        <p>
          Devolvemos el dinero al mismo medio de pago. El plazo en que se ve reflejado depende de tu
          banco.
        </p>
        <p>
          Si cancelamos un pedido ya pagado, el reembolso es automático y lo ves en el detalle del
          pedido.
        </p>
        <h2 id="cancel">Cancelar antes del pago</h2>
        <p>
          Mientras el pedido está pendiente de pago puedes cancelarlo desde su detalle. Si no se
          paga en <strong>30 minutos</strong>, se cancela solo y los productos vuelven a la tienda.
        </p>
      </div>
    ),
  },
  faq: {
    label: 'Preguntas frecuentes',
    icon: CircleHelp,
    intro: 'Las dudas más comunes sobre comprar en Mangateca.',
    body: (
      <div className="space-y-10">
        <FaqGroup
          title="Pedidos y pago"
          items={[
            [
              '¿Necesito una cuenta para comprar?',
              <p key="a">
                Puedes llenar el carrito sin cuenta. Para finalizar la compra te pedimos iniciar
                sesión o crear una cuenta, y los productos del carrito se suman a ella.
              </p>,
            ],
            [
              '¿Cómo puedo pagar?',
              <p key="a">Con tarjeta de crédito o débito, en una página de pago segura.</p>,
            ],
            [
              '¿Cuánto tiempo tengo para pagar?',
              <p key="a">
                <strong>30 minutos</strong> desde que confirmas el pedido. Durante ese tiempo
                guardamos tus productos; si no se paga, el pedido se cancela solo.
              </p>,
            ],
            [
              'Mi pago fue rechazado, ¿qué hago?',
              <p key="a">
                Puedes volver a intentarlo con otra tarjeta mientras el pedido siga pendiente. No se
                hace ningún cobro por un pago rechazado.
              </p>,
            ],
          ]}
        />
        <FaqGroup
          title="Envíos"
          items={[
            [
              '¿Cuánto cuesta el envío?',
              <p key="a">
                $3.990 a todo Chile, y gratis si los productos suman {FREE_FROM} o más. Más en{' '}
                <Link to="/help/shipping">Envíos y entregas</Link>.
              </p>,
            ],
            [
              '¿Cómo sigo mi pedido?',
              <p key="a">
                Con el número de seguimiento que te enviamos por correo o desde{' '}
                <Link to="/account/orders">Mis pedidos</Link>.
              </p>,
            ],
          ]}
        />
        <FaqGroup
          title="Productos"
          items={[
            ['¿Venden solo manga?', <p key="a">No: vendemos manga, cómics y libros en español.</p>],
            [
              'Un producto está agotado, ¿volverá?',
              <p key="a">
                Pulsa <strong>Avisarme</strong> en su ficha y te escribimos cuando vuelva a estar
                disponible. Puedes desactivar estos avisos en{' '}
                <Link to="/account/profile">Datos personales</Link>.
              </p>,
            ],
            [
              '¿Puedo reservar un próximo lanzamiento?',
              <p key="a">
                No hacemos reservas. Con <strong>Avisarme</strong> te escribimos el día que llegue
                para que lo compres.
              </p>,
            ],
          ]}
        />
        <FaqGroup
          title="Mi cuenta"
          items={[
            [
              'Olvidé mi contraseña',
              <p key="a">
                En <Link to="/forgot-password">Recupera tu contraseña</Link> te enviamos un enlace
                para crear una nueva. Vence en 30 minutos.
              </p>,
            ],
            [
              '¿Cómo me doy de baja del boletín?',
              <p key="a">
                Con el enlace &quot;Darme de baja&quot; que aparece al final de cada correo del
                boletín.
              </p>,
            ],
          ]}
        />
      </div>
    ),
  },
  terms: {
    label: 'Términos y condiciones',
    icon: FileText,
    intro: 'Las condiciones para usar la tienda y comprar en ella.',
    updated: UPDATED,
    body: (
      <div>
        <h2 id="about">Quiénes somos</h2>
        <p>
          Mangateca es una librería en línea especializada en manga, cómics y libros en español, con
          despacho a todo Chile.
        </p>
        <h2 id="prices">Precios y disponibilidad</h2>
        <p>
          Los precios están en pesos chilenos e incluyen IVA. El precio y el stock se confirman al
          crear el pedido; si cambian mientras compras, te lo avisamos antes de pagar.
        </p>
        <h2 id="orders">Pedidos y pago</h2>
        <p>
          El pedido queda confirmado cuando se aprueba el pago. Un pedido sin pagar se cancela a los
          30 minutos.
        </p>
        <h2 id="shipping">Envíos</h2>
        <p>
          Las condiciones de despacho están en <Link to="/help/shipping">Envíos y entregas</Link>.
        </p>
        <h2 id="returns">Devoluciones</h2>
        <p>
          Las condiciones de devolución están en <Link to="/help/returns">Devoluciones</Link>.
        </p>
        <h2 id="reviews">Reseñas</h2>
        <p>
          Las reseñas se publican con tu nombre. Podemos retirar las que no traten del producto o
          incumplan estas condiciones.
        </p>
      </div>
    ),
  },
  privacy: {
    label: 'Privacidad y cookies',
    icon: ShieldCheck,
    intro: 'Qué datos usamos, para qué y cómo puedes cambiarlos.',
    updated: UPDATED,
    body: (
      <div>
        <h2 id="data">Qué datos guardamos</h2>
        <ul>
          <li>Tu nombre, correo y contraseña cifrada, para tu cuenta.</li>
          <li>Tus direcciones y pedidos, para enviarte lo que compras.</li>
          <li>Tus reseñas, lista de deseos y avisos de disponibilidad.</li>
        </ul>
        <h2 id="use">Para qué los usamos</h2>
        <p>
          Para procesar tus pedidos, responder tus mensajes y, si lo aceptas, enviarte el boletín.
          No vendemos tus datos.
        </p>
        <h2 id="rights">Cambiar o borrar tus datos</h2>
        <p>
          Puedes cambiar tus datos y direcciones en <Link to="/account/profile">Mi cuenta</Link>.
          Para pedir una copia o el borrado de tu cuenta, <Link to="/contact">escríbenos</Link>.
        </p>
        <h2 id="cookies">Cookies</h2>
        <p>
          Usamos cookies necesarias para mantener tu sesión y tu carrito. No usamos cookies de
          publicidad.
        </p>
      </div>
    ),
  },
}

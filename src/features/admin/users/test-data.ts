export const camila = {
  id: 'u-10',
  displayName: 'Camila Rojas',
  email: 'camila.rojas@mail.cl',
  role: 'CUSTOMER',
  status: 'ENABLED',
  temporarilyLocked: false,
  createdAt: '2026-11-15T10:42:00',
  orderCount: 4,
  reviewCount: 2,
}
export const diego = {
  ...camila,
  id: 'u-11',
  displayName: 'Diego Fuentes',
  email: 'dfuentes@gmail.com',
  temporarilyLocked: true,
}
export const tomas = {
  ...camila,
  id: 'u-12',
  displayName: 'Tomás Herrera',
  email: 'tomas.h@mail.cl',
  status: 'BLOCKED',
}
export const ignacio = {
  ...camila,
  id: 'u-13',
  displayName: 'Ignacio Muñoz',
  email: 'imunoz@mangateca.cl',
  role: 'ADMIN',
}
/** The signed-in administrator of `@/test/render` (`ADMIN`, id `u-2`). */
export const me = {
  ...ignacio,
  id: 'u-2',
  displayName: 'Ana Admin',
  email: 'camila@ejemplo.cl',
  createdAt: '2026-03-01T12:00:00',
}

export const detail = (user: typeof camila, updatedAt = '2026-11-16T09:12:00') => ({
  ...user,
  updatedAt,
})

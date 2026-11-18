import { canRequestReturn, returnableLines, returnDeadline } from './return-window'
import { daysAgo, detail, returnRequest } from './test-data'

const heldBy = (
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'REFUNDED' | 'REFUND_FAILED',
  id = 'l-2',
  quantity = 2,
) =>
  returnRequest({
    status,
    lines: [{ orderLineId: id, productId: 'p', title: 'x', quantity, unitPrice: 8990 }],
  })

describe('return window', () => {
  it('ends 10 days after the delivery', () => {
    const order = detail('DELIVERED', {}, { delivered: 3 })
    const deadline = returnDeadline(order)!
    expect(Math.round((deadline.getTime() - new Date(daysAgo(3)).getTime()) / 86_400_000)).toBe(10)
  })

  it('has no end before the delivery', () => {
    expect(returnDeadline(detail('SHIPPED'))).toBeNull()
  })

  it.each(['PENDING_PAYMENT', 'PAID', 'SHIPPED', 'CANCELLED'] as const)(
    'cannot be requested for an order in %s',
    (status) => {
      expect(canRequestReturn(detail(status))).toBe(false)
    },
  )

  it('can be requested right after the delivery and on the last day', () => {
    expect(canRequestReturn(detail('DELIVERED', {}, { delivered: 0 }))).toBe(true)
    expect(canRequestReturn(detail('DELIVERED', {}, { delivered: 9.9 }))).toBe(true)
  })

  it('cannot be requested after 10 days', () => {
    expect(canRequestReturn(detail('DELIVERED', {}, { delivered: 10.1 }))).toBe(false)
  })

  it.each(['PENDING', 'ACCEPTED', 'REFUNDED', 'REFUND_FAILED'] as const)(
    'a %s request holds its units',
    (status) => {
      const order = detail('DELIVERED', { returnRequests: [heldBy(status)] })
      expect(returnableLines(order).map((line) => [line.id, line.left])).toEqual([['l-1', 1]])
    },
  )

  it('a rejected request frees its units', () => {
    const order = detail('DELIVERED', { returnRequests: [heldBy('REJECTED')] })
    expect(returnableLines(order).map((line) => [line.id, line.left])).toEqual([
      ['l-1', 1],
      ['l-2', 2],
    ])
  })

  it('counts the units of several requests together and stops when none are left', () => {
    const order = detail('DELIVERED', {
      returnRequests: [heldBy('PENDING', 'l-2', 1), heldBy('ACCEPTED', 'l-2', 1)],
    })
    expect(returnableLines(order).map((line) => [line.id, line.left])).toEqual([['l-1', 1]])
    const all = detail('DELIVERED', {
      returnRequests: [heldBy('PENDING', 'l-1', 1), heldBy('PENDING', 'l-2', 2)],
    })
    expect(returnableLines(all)).toEqual([])
    expect(canRequestReturn(all)).toBe(false)
  })
})

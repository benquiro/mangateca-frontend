import { COMMUNES, REGION_CODES, REGIONS, regionName } from './chile'
import { addressSchema, phoneSchema } from './schemas'
import { formatCountdown, formatOrderRef } from './format'

describe('regions and communes', () => {
  it('has the 16 regions with the codes the API takes and 346 communes', () => {
    expect(REGIONS).toHaveLength(16)
    expect(new Set(REGION_CODES)).toEqual(
      new Set([
        'AP',
        'TA',
        'AN',
        'AT',
        'CO',
        'VS',
        'RM',
        'LI',
        'ML',
        'NB',
        'BI',
        'AR',
        'LR',
        'LL',
        'AI',
        'MA',
      ]),
    )
    expect(Object.keys(COMMUNES).sort()).toEqual([...REGION_CODES].sort())
    expect(Object.values(COMMUNES).reduce((sum, list) => sum + list.length, 0)).toBe(346)
    expect(COMMUNES.RM).toHaveLength(52)
  })

  it('names a region from its code and leaves a name alone', () => {
    expect(regionName('RM')).toBe('Metropolitana de Santiago')
    expect(regionName('Biobío')).toBe('Biobío')
  })
})

describe('address schema', () => {
  const valid = {
    recipient: 'Camila Rojas',
    phone: '+56 9 8765 4321',
    region: 'RM',
    commune: 'Providencia',
    street: 'Av. Providencia 1234',
    complement: '',
    postalCode: '',
  }

  it('accepts a complete address with the optional fields empty', () => {
    expect(addressSchema.safeParse(valid).success).toBe(true)
  })

  it('accepts a phone in international format and ignores spaces, dashes and brackets', () => {
    expect(phoneSchema.safeParse('+56 (9) 8765-4321').success).toBe(true)
    expect(phoneSchema.safeParse('987654321').success).toBe(false)
    expect(phoneSchema.safeParse('+5698').success).toBe(false)
  })

  it('names what is missing in the words of the guide', () => {
    const result = addressSchema.safeParse({
      ...valid,
      recipient: '',
      region: '',
      commune: '',
      street: ' ',
    })
    const messages = result.error?.issues.map((issue) => issue.message)
    expect(messages).toEqual(
      expect.arrayContaining([
        'Ingresa el nombre de quien recibe.',
        'Elige una región.',
        'Elige una comuna.',
        'Ingresa la calle y el número.',
      ]),
    )
  })

  it('wants seven digits in the postal code when it is given', () => {
    expect(addressSchema.safeParse({ ...valid, postalCode: '7500000' }).success).toBe(true)
    expect(addressSchema.safeParse({ ...valid, postalCode: '750' }).success).toBe(false)
  })
})

describe('order helpers', () => {
  it('shows the countdown as m:ss', () => {
    expect(formatCountdown(1781)).toBe('29:41')
    expect(formatCountdown(61)).toBe('1:01')
    expect(formatCountdown(0)).toBe('0:00')
    expect(formatCountdown(-5)).toBe('0:00')
  })

  it('shortens an order id to its reference', () => {
    expect(formatOrderRef('3b74b152-4000-4000-8000-000000000001')).toBe('#3B74B152')
  })
})

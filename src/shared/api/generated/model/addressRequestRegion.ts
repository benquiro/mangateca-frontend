
/**
 * Código ISO 3166-2:CL sin prefijo.
 * @minLength 1
 * @pattern AP|TA|AN|AT|CO|VS|RM|LI|ML|NB|BI|AR|LR|LL|AI|MA
 */
export type AddressRequestRegion = typeof AddressRequestRegion[keyof typeof AddressRequestRegion];


export const AddressRequestRegion = {
  AP: 'AP',
  TA: 'TA',
  AN: 'AN',
  AT: 'AT',
  CO: 'CO',
  VS: 'VS',
  RM: 'RM',
  LI: 'LI',
  ML: 'ML',
  NB: 'NB',
  BI: 'BI',
  AR: 'AR',
  LR: 'LR',
  LL: 'LL',
  AI: 'AI',
  MA: 'MA',
} as const;

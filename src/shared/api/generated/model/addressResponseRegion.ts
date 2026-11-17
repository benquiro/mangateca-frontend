
export type AddressResponseRegion = typeof AddressResponseRegion[keyof typeof AddressResponseRegion];


export const AddressResponseRegion = {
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

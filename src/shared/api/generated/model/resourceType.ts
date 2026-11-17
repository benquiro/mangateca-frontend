
export type ResourceType = typeof ResourceType[keyof typeof ResourceType];


export const ResourceType = {
  PRODUCT: 'PRODUCT',
  ORDER: 'ORDER',
  REVIEW: 'REVIEW',
  ACCOUNT: 'ACCOUNT',
} as const;

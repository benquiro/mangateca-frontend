
export type TokenResponseTokenType = typeof TokenResponseTokenType[keyof typeof TokenResponseTokenType];


export const TokenResponseTokenType = {
  Bearer: 'Bearer',
} as const;

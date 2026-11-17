
export type ReturnRequestResponseReason = typeof ReturnRequestResponseReason[keyof typeof ReturnRequestResponseReason];


export const ReturnRequestResponseReason = {
  DAMAGED: 'DAMAGED',
  WRONG_ITEM: 'WRONG_ITEM',
  NOT_AS_DESCRIBED: 'NOT_AS_DESCRIBED',
  CHANGED_MIND: 'CHANGED_MIND',
} as const;

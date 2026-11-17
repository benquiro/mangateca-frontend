
export type CreateReturnRequestRequestReason = typeof CreateReturnRequestRequestReason[keyof typeof CreateReturnRequestRequestReason];


export const CreateReturnRequestRequestReason = {
  DAMAGED: 'DAMAGED',
  WRONG_ITEM: 'WRONG_ITEM',
  NOT_AS_DESCRIBED: 'NOT_AS_DESCRIBED',
  CHANGED_MIND: 'CHANGED_MIND',
} as const;


export type ListContactMessagesStatus = typeof ListContactMessagesStatus[keyof typeof ListContactMessagesStatus] | null;


export const ListContactMessagesStatus = {
  PENDING: 'PENDING',
  HANDLED: 'HANDLED',
} as const;

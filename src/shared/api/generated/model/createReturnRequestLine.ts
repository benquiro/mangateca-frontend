
export interface CreateReturnRequestLine {
  orderLineId: string;
  /**
     * No puede superar lo comprado (400).
     * @minimum 1
     */
  quantity: number;
}

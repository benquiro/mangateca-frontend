import type { ResourceType } from './resourceType';

export interface Resource {
  id: string;
  /**
     * Etiqueta legible del recurso (título del producto, número de pedido, nombre de la cuenta o "Reseña de" y el título del producto de la reseña).
     * @nullable
     */
  label?: string | null;
  type: ResourceType;
}

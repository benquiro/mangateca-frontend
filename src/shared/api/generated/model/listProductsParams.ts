import type { ListProductsTypeItem } from './listProductsTypeItem';

export type ListProductsParams = {
  /**
   * @minimum 0
   * @maximum 500
   */
  page?: number;
  /**
   * @minimum 1
   * @maximum 100
   */
  size?: number;
  /**
   * `relevance` (o `relevance,desc`), `title`, `price`, `publicationDate` o `createdAt` (fecha de primera publicación); las cuatro últimas admiten `,asc` o `,desc` (ascendente por defecto). `bestSelling` ordena por unidades vendidas en pedidos pagados de los últimos 30 días (puede retrasarse hasta 1 h) y `rating` por valoración media de mejor a peor (con menos de 3 reseñas visibles va después); ambas admiten `,desc` y desempatan por primera publicación descendente e `id`. Sin `sort`, el orden por defecto en catálogo público es `relevance` cuando `q` tiene texto y `createdAt,desc` en otro caso (`relevance` sin `q` equivale a `createdAt,desc`). Relevancia de mejor a peor: ISBN exacto; título igual al texto; título que empieza por el texto; todas las palabras como palabra completa en el título; todas las palabras parcialmente en el título; autores; serie; sinopsis (empates: primera publicación descendente y luego `id`). En tolerancia a errores (ver `q`), ordena por título más parecido con el mismo desempate.
   * @nullable
   * @pattern ^((title|price|publicationDate|createdAt)(,(asc|desc))?|relevance(,desc)?|bestSelling(,desc)?|rating(,desc)?)$
   */
  sort?: string | null;
  /**
   * Texto literal de búsqueda, de hasta 100 caracteres; en blanco se ignora. Todas las palabras deben aparecer, sin distinguir mayúsculas ni tildes, en al menos uno de estos campos: título o nombre de la serie (coincidencia parcial), autor (coincidencia parcial) o sinopsis (solo palabra completa: `ana` no coincide con «mañana»). Alternativamente, el texto completo puede ser el ISBN del producto (con o sin guiones). Los caracteres especiales son siempre literales. Si ningún producto coincide en el catálogo público con los filtros aplicados, se devuelven los publicados cuyo título se parezca tolerando una letra cambiada, añadida u omitida en palabras de 4 o más letras, respetando los filtros y sin alterar la forma de la respuesta.
   * @minLength 0
   * @maxLength 100
   * @nullable
   */
  q?: string | null;
  /**
   * Admite varios valores, repetidos (`genreId=a&genreId=b`) o separados por comas (`genreId=a,b`); basta con cumplir uno de ellos (hasta 20). Un solo valor se comporta como siempre.
   * @minItems 0
   * @maxItems 20
   * @nullable
   */
  type?: ListProductsTypeItem[] | null;
  /**
   * Admite varios valores, repetidos (`genreId=a&genreId=b`) o separados por comas (`genreId=a,b`); basta con cumplir uno de ellos (hasta 20). Un solo valor se comporta como siempre.
   * @minItems 0
   * @maxItems 20
   * @nullable
   */
  genreId?: string[] | null;
  /**
   * Admite varios valores, repetidos (`genreId=a&genreId=b`) o separados por comas (`genreId=a,b`); basta con cumplir uno de ellos (hasta 20). Un solo valor se comporta como siempre.
   * @minItems 0
   * @maxItems 20
   * @nullable
   */
  authorId?: string[] | null;
  /**
   * Admite varios valores, repetidos (`genreId=a&genreId=b`) o separados por comas (`genreId=a,b`); basta con cumplir uno de ellos (hasta 20). Un solo valor se comporta como siempre.
   * @minItems 0
   * @maxItems 20
   * @nullable
   */
  publisherId?: string[] | null;
  /**
   * Admite varios valores, repetidos (`genreId=a&genreId=b`) o separados por comas (`genreId=a,b`); basta con cumplir uno de ellos (hasta 20). Un solo valor se comporta como siempre.
   * @minItems 0
   * @maxItems 20
   * @nullable
   */
  seriesId?: string[] | null;
  /**
   * @exclusiveMinimum 0
   * @nullable
   */
  minPrice?: number | null;
  /**
   * @exclusiveMinimum 0
   * @nullable
   */
  maxPrice?: number | null;
  /**
   * Fecha de publicación mínima, inclusiva (ISO `yyyy-MM-dd`); no puede ser posterior a `publishedTo`.
   * @nullable
   */
  publishedFrom?: string | null;
  /**
   * Fecha de publicación máxima, inclusiva (ISO `yyyy-MM-dd`).
   * @nullable
   */
  publishedTo?: string | null;
  /**
   * `true` deja solo productos con stock; `false` o ausente no filtra.
   * @nullable
   */
  available?: boolean | null;
  /**
   * `true` deja solo productos con una oferta vigente; `false` o ausente no filtra. `minPrice`, `maxPrice` y `sort=price` usan el precio efectivo (el de la oferta vigente si la hay).
   * @nullable
   */
  onSale?: boolean | null;
};

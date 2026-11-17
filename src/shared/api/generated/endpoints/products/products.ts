import {
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  GetProductFacetsParams,
  GetSearchSuggestionsParams,
  ListProductsParams,
  PageResponseProductSummaryResponse,
  ProblemDetail,
  ProductDetailResponse,
  ProductFacetsResponse,
  ProductSummaryResponse,
  SearchSuggestionsResponse
} from '../../model';

import { httpClient } from '../../../http-client';
import type { ErrorType } from '../../../http-client';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];



const withQueryKey = <T extends object, K>(query: T, queryKey: K): T & { queryKey: K } => {
  const result = { queryKey } as T & { queryKey: K };
  for (const key of Object.keys(query)) {
    // The explicit queryKey always wins, matching the previous
    // `{ ...query, queryKey }` spread where it was set last.
    if (key === 'queryKey') continue;
    Object.defineProperty(result, key, {
      enumerable: true,
      configurable: true,
      get: () => (query as Record<string, unknown>)[key],
    });
  }
  return result;
};

export const getGetProductFacetsUrl = (params?: GetProductFacetsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/product-facets?${stringifiedParams}` : `/api/v1/product-facets`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Acepta los mismos filtros que `listProducts` (sin `page`, `size` ni `sort`). Cada grupo (`genres`, `authors`, `publishers`, `series`) se cuenta con todos los filtros activos salvo el suyo, así que cada opción muestra cuántos productos habría al elegirla; `total` usa todos los filtros y coincide con `page.totalElements` de `listProducts`. Cada grupo devuelve como máximo 50 opciones, ordenadas por `count` descendente, luego `name` e `id`; si el filtro del propio grupo está activo y su opción quedaría fuera de las 50 primeras, ocupa el último puesto. Solo cuenta productos publicados y los grupos sin productos no aparecen.
 * @summary Recuentos de productos publicados por género, autor, editorial y serie
 */
export const getProductFacets = async (params?: GetProductFacetsParams, options?: Parameters<typeof httpClient>[1]): Promise<ProductFacetsResponse> => {

  return httpClient<ProductFacetsResponse>(getGetProductFacetsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetProductFacetsQueryKey = (params?: GetProductFacetsParams,) => {
    return [
    `/api/v1/product-facets`, ...(params ? [params] : [])
    ] as const;
    }


export const getGetProductFacetsQueryOptions = <TData = Awaited<ReturnType<typeof getProductFacets>>, TError = ErrorType<ProblemDetail>>(params?: GetProductFacetsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProductFacets>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetProductFacetsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getProductFacets>>> = ({ signal }) => getProductFacets(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getProductFacets>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetProductFacetsQueryResult = NonNullable<Awaited<ReturnType<typeof getProductFacets>>>
export type GetProductFacetsQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Acepta los mismos filtros que `listProducts` (sin `page`, `size` ni `sort`). Cada grupo (`genres`, `authors`, `publishers`, `series`) se cuenta con todos los filtros activos salvo el suyo, así que cada opción muestra cuántos productos habría al elegirla; `total` usa todos los filtros y coincide con `page.totalElements` de `listProducts`. Cada grupo devuelve como máximo 50 opciones, ordenadas por `count` descendente, luego `name` e `id`; si el filtro del propio grupo está activo y su opción quedaría fuera de las 50 primeras, ocupa el último puesto. Solo cuenta productos publicados y los grupos sin productos no aparecen.
 * @summary Recuentos de productos publicados por género, autor, editorial y serie
 */
export function useGetProductFacets<TData = Awaited<ReturnType<typeof getProductFacets>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  GetProductFacetsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProductFacets>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getProductFacets>>,
          TError,
          Awaited<ReturnType<typeof getProductFacets>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Acepta los mismos filtros que `listProducts` (sin `page`, `size` ni `sort`). Cada grupo (`genres`, `authors`, `publishers`, `series`) se cuenta con todos los filtros activos salvo el suyo, así que cada opción muestra cuántos productos habría al elegirla; `total` usa todos los filtros y coincide con `page.totalElements` de `listProducts`. Cada grupo devuelve como máximo 50 opciones, ordenadas por `count` descendente, luego `name` e `id`; si el filtro del propio grupo está activo y su opción quedaría fuera de las 50 primeras, ocupa el último puesto. Solo cuenta productos publicados y los grupos sin productos no aparecen.
 * @summary Recuentos de productos publicados por género, autor, editorial y serie
 */
export function useGetProductFacets<TData = Awaited<ReturnType<typeof getProductFacets>>, TError = ErrorType<ProblemDetail>>(
 params?: GetProductFacetsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProductFacets>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getProductFacets>>,
          TError,
          Awaited<ReturnType<typeof getProductFacets>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Acepta los mismos filtros que `listProducts` (sin `page`, `size` ni `sort`). Cada grupo (`genres`, `authors`, `publishers`, `series`) se cuenta con todos los filtros activos salvo el suyo, así que cada opción muestra cuántos productos habría al elegirla; `total` usa todos los filtros y coincide con `page.totalElements` de `listProducts`. Cada grupo devuelve como máximo 50 opciones, ordenadas por `count` descendente, luego `name` e `id`; si el filtro del propio grupo está activo y su opción quedaría fuera de las 50 primeras, ocupa el último puesto. Solo cuenta productos publicados y los grupos sin productos no aparecen.
 * @summary Recuentos de productos publicados por género, autor, editorial y serie
 */
export function useGetProductFacets<TData = Awaited<ReturnType<typeof getProductFacets>>, TError = ErrorType<ProblemDetail>>(
 params?: GetProductFacetsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProductFacets>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Acepta los mismos filtros que `listProducts` (sin `page`, `size` ni `sort`). Cada grupo (`genres`, `authors`, `publishers`, `series`) se cuenta con todos los filtros activos salvo el suyo, así que cada opción muestra cuántos productos habría al elegirla; `total` usa todos los filtros y coincide con `page.totalElements` de `listProducts`. Cada grupo devuelve como máximo 50 opciones, ordenadas por `count` descendente, luego `name` e `id`; si el filtro del propio grupo está activo y su opción quedaría fuera de las 50 primeras, ocupa el último puesto. Solo cuenta productos publicados y los grupos sin productos no aparecen.
 * @summary Recuentos de productos publicados por género, autor, editorial y serie
 */
export function useGetProductFacets<TData = Awaited<ReturnType<typeof getProductFacets>>, TError = ErrorType<ProblemDetail>>(
 params?: GetProductFacetsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProductFacets>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetProductFacetsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getListProductsUrl = (params?: ListProductsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/products?${stringifiedParams}` : `/api/v1/products`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve una página de resumen de los productos publicados (título, tipo, autores, precio en CLP, portada, serie, número de volumen y valoración). Filtros combinables, todos opcionales: `q` (texto literal de hasta 100 caracteres; en blanco se ignora: todas las palabras deben aparecer, sin distinguir mayúsculas ni tildes, en el título, en el nombre de algún autor o de la serie —coincidencia parcial— o en la sinopsis —palabra completa—, o bien coincidir exactamente con el ISBN con o sin guiones; si ningún producto coincide con los filtros aplicados, devuelve los productos publicados cuyo título se parezca tolerando hasta una letra cambiada, añadida u omitida en palabras de 4 o más letras, cumpliendo también los filtros), `type` (`MANGA`, `LIBRO` o `COMIC`), `genreId`, `authorId`, `publisherId` y `seriesId` (identificadores obtenidos con `listGenres`, `listAuthors`, `listPublishers` y `listSeries`), y `minPrice` y `maxPrice` (precio en CLP, enteros mayores que 0, con `minPrice` menor o igual que `maxPrice`). `sort` admite `relevance` (o `relevance,desc`), `title`, `price`, `publicationDate` o `createdAt` (fecha de primera publicación); las cuatro últimas admiten `,asc` o `,desc` (ascendente sin sufijo); `bestSelling` (unidades vendidas en órdenes pagadas de los últimos 30 días) y `rating` (valoración media de mejor a peor; con menos de 3 reseñas visibles va después) admiten solo `,desc` y desempatan por primera publicación descendente e `id`. Sin `sort`, el orden por defecto es `relevance` cuando `q` contiene texto y `createdAt,desc` cuando no (`relevance` sin `q` también ordena por `createdAt,desc`). La relevancia prioriza ISBN exacto, título igual al texto, título que empieza por el texto, todas las palabras como palabra completa en el título, fragmento en el título, autores, serie y sinopsis, desempatando por fecha de primera publicación descendente e `id` ascendente; en tolerancia a errores ordena por similitud de título descendente con el mismo desempate salvo orden explícito. Cualquier otra clave o `relevance,asc` se rechaza con 400 (`sort debe ser relevance, title, price, publicationDate o createdAt, opcionalmente seguido de ,asc o ,desc (relevance solo admite ,desc)`). Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Listar, buscar y filtrar productos publicados
 */
export const listProducts = async (params?: ListProductsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseProductSummaryResponse> => {

  return httpClient<PageResponseProductSummaryResponse>(getListProductsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListProductsQueryKey = (params?: ListProductsParams,) => {
    return [
    `/api/v1/products`, ...(params ? [params] : [])
    ] as const;
    }


export const getListProductsQueryOptions = <TData = Awaited<ReturnType<typeof listProducts>>, TError = ErrorType<ProblemDetail>>(params?: ListProductsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProducts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListProductsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listProducts>>> = ({ signal }) => listProducts(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listProducts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListProductsQueryResult = NonNullable<Awaited<ReturnType<typeof listProducts>>>
export type ListProductsQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve una página de resumen de los productos publicados (título, tipo, autores, precio en CLP, portada, serie, número de volumen y valoración). Filtros combinables, todos opcionales: `q` (texto literal de hasta 100 caracteres; en blanco se ignora: todas las palabras deben aparecer, sin distinguir mayúsculas ni tildes, en el título, en el nombre de algún autor o de la serie —coincidencia parcial— o en la sinopsis —palabra completa—, o bien coincidir exactamente con el ISBN con o sin guiones; si ningún producto coincide con los filtros aplicados, devuelve los productos publicados cuyo título se parezca tolerando hasta una letra cambiada, añadida u omitida en palabras de 4 o más letras, cumpliendo también los filtros), `type` (`MANGA`, `LIBRO` o `COMIC`), `genreId`, `authorId`, `publisherId` y `seriesId` (identificadores obtenidos con `listGenres`, `listAuthors`, `listPublishers` y `listSeries`), y `minPrice` y `maxPrice` (precio en CLP, enteros mayores que 0, con `minPrice` menor o igual que `maxPrice`). `sort` admite `relevance` (o `relevance,desc`), `title`, `price`, `publicationDate` o `createdAt` (fecha de primera publicación); las cuatro últimas admiten `,asc` o `,desc` (ascendente sin sufijo); `bestSelling` (unidades vendidas en órdenes pagadas de los últimos 30 días) y `rating` (valoración media de mejor a peor; con menos de 3 reseñas visibles va después) admiten solo `,desc` y desempatan por primera publicación descendente e `id`. Sin `sort`, el orden por defecto es `relevance` cuando `q` contiene texto y `createdAt,desc` cuando no (`relevance` sin `q` también ordena por `createdAt,desc`). La relevancia prioriza ISBN exacto, título igual al texto, título que empieza por el texto, todas las palabras como palabra completa en el título, fragmento en el título, autores, serie y sinopsis, desempatando por fecha de primera publicación descendente e `id` ascendente; en tolerancia a errores ordena por similitud de título descendente con el mismo desempate salvo orden explícito. Cualquier otra clave o `relevance,asc` se rechaza con 400 (`sort debe ser relevance, title, price, publicationDate o createdAt, opcionalmente seguido de ,asc o ,desc (relevance solo admite ,desc)`). Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Listar, buscar y filtrar productos publicados
 */
export function useListProducts<TData = Awaited<ReturnType<typeof listProducts>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListProductsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProducts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listProducts>>,
          TError,
          Awaited<ReturnType<typeof listProducts>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve una página de resumen de los productos publicados (título, tipo, autores, precio en CLP, portada, serie, número de volumen y valoración). Filtros combinables, todos opcionales: `q` (texto literal de hasta 100 caracteres; en blanco se ignora: todas las palabras deben aparecer, sin distinguir mayúsculas ni tildes, en el título, en el nombre de algún autor o de la serie —coincidencia parcial— o en la sinopsis —palabra completa—, o bien coincidir exactamente con el ISBN con o sin guiones; si ningún producto coincide con los filtros aplicados, devuelve los productos publicados cuyo título se parezca tolerando hasta una letra cambiada, añadida u omitida en palabras de 4 o más letras, cumpliendo también los filtros), `type` (`MANGA`, `LIBRO` o `COMIC`), `genreId`, `authorId`, `publisherId` y `seriesId` (identificadores obtenidos con `listGenres`, `listAuthors`, `listPublishers` y `listSeries`), y `minPrice` y `maxPrice` (precio en CLP, enteros mayores que 0, con `minPrice` menor o igual que `maxPrice`). `sort` admite `relevance` (o `relevance,desc`), `title`, `price`, `publicationDate` o `createdAt` (fecha de primera publicación); las cuatro últimas admiten `,asc` o `,desc` (ascendente sin sufijo); `bestSelling` (unidades vendidas en órdenes pagadas de los últimos 30 días) y `rating` (valoración media de mejor a peor; con menos de 3 reseñas visibles va después) admiten solo `,desc` y desempatan por primera publicación descendente e `id`. Sin `sort`, el orden por defecto es `relevance` cuando `q` contiene texto y `createdAt,desc` cuando no (`relevance` sin `q` también ordena por `createdAt,desc`). La relevancia prioriza ISBN exacto, título igual al texto, título que empieza por el texto, todas las palabras como palabra completa en el título, fragmento en el título, autores, serie y sinopsis, desempatando por fecha de primera publicación descendente e `id` ascendente; en tolerancia a errores ordena por similitud de título descendente con el mismo desempate salvo orden explícito. Cualquier otra clave o `relevance,asc` se rechaza con 400 (`sort debe ser relevance, title, price, publicationDate o createdAt, opcionalmente seguido de ,asc o ,desc (relevance solo admite ,desc)`). Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Listar, buscar y filtrar productos publicados
 */
export function useListProducts<TData = Awaited<ReturnType<typeof listProducts>>, TError = ErrorType<ProblemDetail>>(
 params?: ListProductsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProducts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listProducts>>,
          TError,
          Awaited<ReturnType<typeof listProducts>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve una página de resumen de los productos publicados (título, tipo, autores, precio en CLP, portada, serie, número de volumen y valoración). Filtros combinables, todos opcionales: `q` (texto literal de hasta 100 caracteres; en blanco se ignora: todas las palabras deben aparecer, sin distinguir mayúsculas ni tildes, en el título, en el nombre de algún autor o de la serie —coincidencia parcial— o en la sinopsis —palabra completa—, o bien coincidir exactamente con el ISBN con o sin guiones; si ningún producto coincide con los filtros aplicados, devuelve los productos publicados cuyo título se parezca tolerando hasta una letra cambiada, añadida u omitida en palabras de 4 o más letras, cumpliendo también los filtros), `type` (`MANGA`, `LIBRO` o `COMIC`), `genreId`, `authorId`, `publisherId` y `seriesId` (identificadores obtenidos con `listGenres`, `listAuthors`, `listPublishers` y `listSeries`), y `minPrice` y `maxPrice` (precio en CLP, enteros mayores que 0, con `minPrice` menor o igual que `maxPrice`). `sort` admite `relevance` (o `relevance,desc`), `title`, `price`, `publicationDate` o `createdAt` (fecha de primera publicación); las cuatro últimas admiten `,asc` o `,desc` (ascendente sin sufijo); `bestSelling` (unidades vendidas en órdenes pagadas de los últimos 30 días) y `rating` (valoración media de mejor a peor; con menos de 3 reseñas visibles va después) admiten solo `,desc` y desempatan por primera publicación descendente e `id`. Sin `sort`, el orden por defecto es `relevance` cuando `q` contiene texto y `createdAt,desc` cuando no (`relevance` sin `q` también ordena por `createdAt,desc`). La relevancia prioriza ISBN exacto, título igual al texto, título que empieza por el texto, todas las palabras como palabra completa en el título, fragmento en el título, autores, serie y sinopsis, desempatando por fecha de primera publicación descendente e `id` ascendente; en tolerancia a errores ordena por similitud de título descendente con el mismo desempate salvo orden explícito. Cualquier otra clave o `relevance,asc` se rechaza con 400 (`sort debe ser relevance, title, price, publicationDate o createdAt, opcionalmente seguido de ,asc o ,desc (relevance solo admite ,desc)`). Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Listar, buscar y filtrar productos publicados
 */
export function useListProducts<TData = Awaited<ReturnType<typeof listProducts>>, TError = ErrorType<ProblemDetail>>(
 params?: ListProductsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProducts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve una página de resumen de los productos publicados (título, tipo, autores, precio en CLP, portada, serie, número de volumen y valoración). Filtros combinables, todos opcionales: `q` (texto literal de hasta 100 caracteres; en blanco se ignora: todas las palabras deben aparecer, sin distinguir mayúsculas ni tildes, en el título, en el nombre de algún autor o de la serie —coincidencia parcial— o en la sinopsis —palabra completa—, o bien coincidir exactamente con el ISBN con o sin guiones; si ningún producto coincide con los filtros aplicados, devuelve los productos publicados cuyo título se parezca tolerando hasta una letra cambiada, añadida u omitida en palabras de 4 o más letras, cumpliendo también los filtros), `type` (`MANGA`, `LIBRO` o `COMIC`), `genreId`, `authorId`, `publisherId` y `seriesId` (identificadores obtenidos con `listGenres`, `listAuthors`, `listPublishers` y `listSeries`), y `minPrice` y `maxPrice` (precio en CLP, enteros mayores que 0, con `minPrice` menor o igual que `maxPrice`). `sort` admite `relevance` (o `relevance,desc`), `title`, `price`, `publicationDate` o `createdAt` (fecha de primera publicación); las cuatro últimas admiten `,asc` o `,desc` (ascendente sin sufijo); `bestSelling` (unidades vendidas en órdenes pagadas de los últimos 30 días) y `rating` (valoración media de mejor a peor; con menos de 3 reseñas visibles va después) admiten solo `,desc` y desempatan por primera publicación descendente e `id`. Sin `sort`, el orden por defecto es `relevance` cuando `q` contiene texto y `createdAt,desc` cuando no (`relevance` sin `q` también ordena por `createdAt,desc`). La relevancia prioriza ISBN exacto, título igual al texto, título que empieza por el texto, todas las palabras como palabra completa en el título, fragmento en el título, autores, serie y sinopsis, desempatando por fecha de primera publicación descendente e `id` ascendente; en tolerancia a errores ordena por similitud de título descendente con el mismo desempate salvo orden explícito. Cualquier otra clave o `relevance,asc` se rechaza con 400 (`sort debe ser relevance, title, price, publicationDate o createdAt, opcionalmente seguido de ,asc o ,desc (relevance solo admite ,desc)`). Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Listar, buscar y filtrar productos publicados
 */
export function useListProducts<TData = Awaited<ReturnType<typeof listProducts>>, TError = ErrorType<ProblemDetail>>(
 params?: ListProductsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listProducts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListProductsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getGetProductUrl = (id: string,) => {




  return `/api/v1/products/${id}`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve la ficha completa de un producto publicado: sinopsis, autores, editorial, géneros, ISBN, idioma, páginas, fecha de publicación, precio en CLP, portada, serie, número de volumen y valoración con su distribución por estrellas. Responde 404 si el producto no existe o no está publicado, y 400 si el identificador no es un UUID.
 * @summary Detalle de un producto publicado
 */
export const getProduct = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<ProductDetailResponse> => {

  return httpClient<ProductDetailResponse>(getGetProductUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetProductQueryKey = (id: string,) => {
    return [
    `/api/v1/products/${id}`
    ] as const;
    }


export const getGetProductQueryOptions = <TData = Awaited<ReturnType<typeof getProduct>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProduct>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetProductQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getProduct>>> = ({ signal }) => getProduct(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getProduct>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetProductQueryResult = NonNullable<Awaited<ReturnType<typeof getProduct>>>
export type GetProductQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve la ficha completa de un producto publicado: sinopsis, autores, editorial, géneros, ISBN, idioma, páginas, fecha de publicación, precio en CLP, portada, serie, número de volumen y valoración con su distribución por estrellas. Responde 404 si el producto no existe o no está publicado, y 400 si el identificador no es un UUID.
 * @summary Detalle de un producto publicado
 */
export function useGetProduct<TData = Awaited<ReturnType<typeof getProduct>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProduct>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getProduct>>,
          TError,
          Awaited<ReturnType<typeof getProduct>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve la ficha completa de un producto publicado: sinopsis, autores, editorial, géneros, ISBN, idioma, páginas, fecha de publicación, precio en CLP, portada, serie, número de volumen y valoración con su distribución por estrellas. Responde 404 si el producto no existe o no está publicado, y 400 si el identificador no es un UUID.
 * @summary Detalle de un producto publicado
 */
export function useGetProduct<TData = Awaited<ReturnType<typeof getProduct>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProduct>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getProduct>>,
          TError,
          Awaited<ReturnType<typeof getProduct>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve la ficha completa de un producto publicado: sinopsis, autores, editorial, géneros, ISBN, idioma, páginas, fecha de publicación, precio en CLP, portada, serie, número de volumen y valoración con su distribución por estrellas. Responde 404 si el producto no existe o no está publicado, y 400 si el identificador no es un UUID.
 * @summary Detalle de un producto publicado
 */
export function useGetProduct<TData = Awaited<ReturnType<typeof getProduct>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProduct>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve la ficha completa de un producto publicado: sinopsis, autores, editorial, géneros, ISBN, idioma, páginas, fecha de publicación, precio en CLP, portada, serie, número de volumen y valoración con su distribución por estrellas. Responde 404 si el producto no existe o no está publicado, y 400 si el identificador no es un UUID.
 * @summary Detalle de un producto publicado
 */
export function useGetProduct<TData = Awaited<ReturnType<typeof getProduct>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getProduct>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetProductQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getListRelatedProductsUrl = (id: string,) => {




  return `/api/v1/products/${id}/related`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve hasta 12 productos publicados relacionados, en este orden de prioridad y sin repetidos ni el propio producto: otros tomos de la misma serie (por número de volumen), otros títulos de los mismos autores y otros del mismo género (los dos últimos del más reciente al más antiguo). Cada elemento es un resumen como el de `listProducts`. Responde 404 si el producto no existe o no está publicado, y 400 si el identificador no es un UUID.
 * @summary Hasta 12 productos relacionados
 */
export const listRelatedProducts = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<ProductSummaryResponse[]> => {

  return httpClient<ProductSummaryResponse[]>(getListRelatedProductsUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListRelatedProductsQueryKey = (id: string,) => {
    return [
    `/api/v1/products/${id}/related`
    ] as const;
    }


export const getListRelatedProductsQueryOptions = <TData = Awaited<ReturnType<typeof listRelatedProducts>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRelatedProducts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListRelatedProductsQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listRelatedProducts>>> = ({ signal }) => listRelatedProducts(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listRelatedProducts>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListRelatedProductsQueryResult = NonNullable<Awaited<ReturnType<typeof listRelatedProducts>>>
export type ListRelatedProductsQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve hasta 12 productos publicados relacionados, en este orden de prioridad y sin repetidos ni el propio producto: otros tomos de la misma serie (por número de volumen), otros títulos de los mismos autores y otros del mismo género (los dos últimos del más reciente al más antiguo). Cada elemento es un resumen como el de `listProducts`. Responde 404 si el producto no existe o no está publicado, y 400 si el identificador no es un UUID.
 * @summary Hasta 12 productos relacionados
 */
export function useListRelatedProducts<TData = Awaited<ReturnType<typeof listRelatedProducts>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRelatedProducts>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listRelatedProducts>>,
          TError,
          Awaited<ReturnType<typeof listRelatedProducts>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve hasta 12 productos publicados relacionados, en este orden de prioridad y sin repetidos ni el propio producto: otros tomos de la misma serie (por número de volumen), otros títulos de los mismos autores y otros del mismo género (los dos últimos del más reciente al más antiguo). Cada elemento es un resumen como el de `listProducts`. Responde 404 si el producto no existe o no está publicado, y 400 si el identificador no es un UUID.
 * @summary Hasta 12 productos relacionados
 */
export function useListRelatedProducts<TData = Awaited<ReturnType<typeof listRelatedProducts>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRelatedProducts>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listRelatedProducts>>,
          TError,
          Awaited<ReturnType<typeof listRelatedProducts>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve hasta 12 productos publicados relacionados, en este orden de prioridad y sin repetidos ni el propio producto: otros tomos de la misma serie (por número de volumen), otros títulos de los mismos autores y otros del mismo género (los dos últimos del más reciente al más antiguo). Cada elemento es un resumen como el de `listProducts`. Responde 404 si el producto no existe o no está publicado, y 400 si el identificador no es un UUID.
 * @summary Hasta 12 productos relacionados
 */
export function useListRelatedProducts<TData = Awaited<ReturnType<typeof listRelatedProducts>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRelatedProducts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve hasta 12 productos publicados relacionados, en este orden de prioridad y sin repetidos ni el propio producto: otros tomos de la misma serie (por número de volumen), otros títulos de los mismos autores y otros del mismo género (los dos últimos del más reciente al más antiguo). Cada elemento es un resumen como el de `listProducts`. Responde 404 si el producto no existe o no está publicado, y 400 si el identificador no es un UUID.
 * @summary Hasta 12 productos relacionados
 */
export function useListRelatedProducts<TData = Awaited<ReturnType<typeof listRelatedProducts>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listRelatedProducts>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListRelatedProductsQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getGetSearchSuggestionsUrl = (params: GetSearchSuggestionsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/search-suggestions?${stringifiedParams}` : `/api/v1/search-suggestions`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve hasta 5 títulos publicados (del más reciente al más antiguo), 5 autores y 5 series (por nombre) cuyas palabras empiezan por las del texto `q`; autores y series solo si tienen algún producto publicado. Con menos de 2 caracteres útiles devuelve las tres listas vacías. Aplica el límite general de solicitudes por IP (429).
 * @summary Sugerencias de búsqueda por prefijo de palabra, sin distinguir mayúsculas ni tildes
 */
export const getSearchSuggestions = async (params: GetSearchSuggestionsParams, options?: Parameters<typeof httpClient>[1]): Promise<SearchSuggestionsResponse> => {

  return httpClient<SearchSuggestionsResponse>(getGetSearchSuggestionsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetSearchSuggestionsQueryKey = (params?: GetSearchSuggestionsParams,) => {
    return [
    `/api/v1/search-suggestions`, ...(params ? [params] : [])
    ] as const;
    }


export const getGetSearchSuggestionsQueryOptions = <TData = Awaited<ReturnType<typeof getSearchSuggestions>>, TError = ErrorType<ProblemDetail>>(params: GetSearchSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSearchSuggestions>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetSearchSuggestionsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getSearchSuggestions>>> = ({ signal }) => getSearchSuggestions(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getSearchSuggestions>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetSearchSuggestionsQueryResult = NonNullable<Awaited<ReturnType<typeof getSearchSuggestions>>>
export type GetSearchSuggestionsQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve hasta 5 títulos publicados (del más reciente al más antiguo), 5 autores y 5 series (por nombre) cuyas palabras empiezan por las del texto `q`; autores y series solo si tienen algún producto publicado. Con menos de 2 caracteres útiles devuelve las tres listas vacías. Aplica el límite general de solicitudes por IP (429).
 * @summary Sugerencias de búsqueda por prefijo de palabra, sin distinguir mayúsculas ni tildes
 */
export function useGetSearchSuggestions<TData = Awaited<ReturnType<typeof getSearchSuggestions>>, TError = ErrorType<ProblemDetail>>(
 params: GetSearchSuggestionsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSearchSuggestions>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSearchSuggestions>>,
          TError,
          Awaited<ReturnType<typeof getSearchSuggestions>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve hasta 5 títulos publicados (del más reciente al más antiguo), 5 autores y 5 series (por nombre) cuyas palabras empiezan por las del texto `q`; autores y series solo si tienen algún producto publicado. Con menos de 2 caracteres útiles devuelve las tres listas vacías. Aplica el límite general de solicitudes por IP (429).
 * @summary Sugerencias de búsqueda por prefijo de palabra, sin distinguir mayúsculas ni tildes
 */
export function useGetSearchSuggestions<TData = Awaited<ReturnType<typeof getSearchSuggestions>>, TError = ErrorType<ProblemDetail>>(
 params: GetSearchSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSearchSuggestions>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSearchSuggestions>>,
          TError,
          Awaited<ReturnType<typeof getSearchSuggestions>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve hasta 5 títulos publicados (del más reciente al más antiguo), 5 autores y 5 series (por nombre) cuyas palabras empiezan por las del texto `q`; autores y series solo si tienen algún producto publicado. Con menos de 2 caracteres útiles devuelve las tres listas vacías. Aplica el límite general de solicitudes por IP (429).
 * @summary Sugerencias de búsqueda por prefijo de palabra, sin distinguir mayúsculas ni tildes
 */
export function useGetSearchSuggestions<TData = Awaited<ReturnType<typeof getSearchSuggestions>>, TError = ErrorType<ProblemDetail>>(
 params: GetSearchSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSearchSuggestions>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve hasta 5 títulos publicados (del más reciente al más antiguo), 5 autores y 5 series (por nombre) cuyas palabras empiezan por las del texto `q`; autores y series solo si tienen algún producto publicado. Con menos de 2 caracteres útiles devuelve las tres listas vacías. Aplica el límite general de solicitudes por IP (429).
 * @summary Sugerencias de búsqueda por prefijo de palabra, sin distinguir mayúsculas ni tildes
 */
export function useGetSearchSuggestions<TData = Awaited<ReturnType<typeof getSearchSuggestions>>, TError = ErrorType<ProblemDetail>>(
 params: GetSearchSuggestionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSearchSuggestions>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetSearchSuggestionsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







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
  CollectionResponse,
  ListCollectionsParams,
  PageResponseCollectionSummaryResponse,
  ProblemDetail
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

export const getListCollectionsUrl = (params?: ListCollectionsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/collections?${stringifiedParams}` : `/api/v1/collections`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las colecciones publicadas, sin sus productos, ordenadas por `position` y, a igual posición, por `slug`. Las colecciones en borrador no aparecen. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Colecciones publicadas por posición y luego por slug
 */
export const listCollections = async (params?: ListCollectionsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseCollectionSummaryResponse> => {

  return httpClient<PageResponseCollectionSummaryResponse>(getListCollectionsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListCollectionsQueryKey = (params?: ListCollectionsParams,) => {
    return [
    `/api/v1/collections`, ...(params ? [params] : [])
    ] as const;
    }


export const getListCollectionsQueryOptions = <TData = Awaited<ReturnType<typeof listCollections>>, TError = ErrorType<ProblemDetail>>(params?: ListCollectionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listCollections>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListCollectionsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listCollections>>> = ({ signal }) => listCollections(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listCollections>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListCollectionsQueryResult = NonNullable<Awaited<ReturnType<typeof listCollections>>>
export type ListCollectionsQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las colecciones publicadas, sin sus productos, ordenadas por `position` y, a igual posición, por `slug`. Las colecciones en borrador no aparecen. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Colecciones publicadas por posición y luego por slug
 */
export function useListCollections<TData = Awaited<ReturnType<typeof listCollections>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListCollectionsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listCollections>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listCollections>>,
          TError,
          Awaited<ReturnType<typeof listCollections>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las colecciones publicadas, sin sus productos, ordenadas por `position` y, a igual posición, por `slug`. Las colecciones en borrador no aparecen. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Colecciones publicadas por posición y luego por slug
 */
export function useListCollections<TData = Awaited<ReturnType<typeof listCollections>>, TError = ErrorType<ProblemDetail>>(
 params?: ListCollectionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listCollections>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listCollections>>,
          TError,
          Awaited<ReturnType<typeof listCollections>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las colecciones publicadas, sin sus productos, ordenadas por `position` y, a igual posición, por `slug`. Las colecciones en borrador no aparecen. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Colecciones publicadas por posición y luego por slug
 */
export function useListCollections<TData = Awaited<ReturnType<typeof listCollections>>, TError = ErrorType<ProblemDetail>>(
 params?: ListCollectionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listCollections>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las colecciones publicadas, sin sus productos, ordenadas por `position` y, a igual posición, por `slug`. Las colecciones en borrador no aparecen. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Colecciones publicadas por posición y luego por slug
 */
export function useListCollections<TData = Awaited<ReturnType<typeof listCollections>>, TError = ErrorType<ProblemDetail>>(
 params?: ListCollectionsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listCollections>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListCollectionsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getGetCollectionUrl = (slug: string,) => {




  return `/api/v1/collections/${slug}`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve título, descripción, imagen y los productos publicados de la colección en el orden fijado por el administrador (hasta 50), con el mismo resumen que `listProducts`; un producto retirado de la publicación no aparece y vuelve al republicarse. Responde 404 si la colección no existe o está en borrador.
 * @summary Colección publicada con sus productos publicados, en orden
 */
export const getCollection = async (slug: string, options?: Parameters<typeof httpClient>[1]): Promise<CollectionResponse> => {

  return httpClient<CollectionResponse>(getGetCollectionUrl(slug),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetCollectionQueryKey = (slug: string,) => {
    return [
    `/api/v1/collections/${slug}`
    ] as const;
    }


export const getGetCollectionQueryOptions = <TData = Awaited<ReturnType<typeof getCollection>>, TError = ErrorType<ProblemDetail>>(slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCollection>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetCollectionQueryKey(slug);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getCollection>>> = ({ signal }) => getCollection(slug, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: slug !== null && slug !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getCollection>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetCollectionQueryResult = NonNullable<Awaited<ReturnType<typeof getCollection>>>
export type GetCollectionQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve título, descripción, imagen y los productos publicados de la colección en el orden fijado por el administrador (hasta 50), con el mismo resumen que `listProducts`; un producto retirado de la publicación no aparece y vuelve al republicarse. Responde 404 si la colección no existe o está en borrador.
 * @summary Colección publicada con sus productos publicados, en orden
 */
export function useGetCollection<TData = Awaited<ReturnType<typeof getCollection>>, TError = ErrorType<ProblemDetail>>(
 slug: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCollection>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCollection>>,
          TError,
          Awaited<ReturnType<typeof getCollection>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve título, descripción, imagen y los productos publicados de la colección en el orden fijado por el administrador (hasta 50), con el mismo resumen que `listProducts`; un producto retirado de la publicación no aparece y vuelve al republicarse. Responde 404 si la colección no existe o está en borrador.
 * @summary Colección publicada con sus productos publicados, en orden
 */
export function useGetCollection<TData = Awaited<ReturnType<typeof getCollection>>, TError = ErrorType<ProblemDetail>>(
 slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCollection>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getCollection>>,
          TError,
          Awaited<ReturnType<typeof getCollection>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve título, descripción, imagen y los productos publicados de la colección en el orden fijado por el administrador (hasta 50), con el mismo resumen que `listProducts`; un producto retirado de la publicación no aparece y vuelve al republicarse. Responde 404 si la colección no existe o está en borrador.
 * @summary Colección publicada con sus productos publicados, en orden
 */
export function useGetCollection<TData = Awaited<ReturnType<typeof getCollection>>, TError = ErrorType<ProblemDetail>>(
 slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCollection>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve título, descripción, imagen y los productos publicados de la colección en el orden fijado por el administrador (hasta 50), con el mismo resumen que `listProducts`; un producto retirado de la publicación no aparece y vuelve al republicarse. Responde 404 si la colección no existe o está en borrador.
 * @summary Colección publicada con sus productos publicados, en orden
 */
export function useGetCollection<TData = Awaited<ReturnType<typeof getCollection>>, TError = ErrorType<ProblemDetail>>(
 slug: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getCollection>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetCollectionQueryOptions(slug,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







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
  ListSeriesParams,
  ListSeriesVolumesParams,
  PageResponseProductSummaryResponse,
  PageResponseSeriesResponse,
  ProblemDetail,
  SeriesResponse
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

export const getListSeriesUrl = (params?: ListSeriesParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/series?${stringifiedParams}` : `/api/v1/series`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las series que tienen al menos un volumen publicado, ordenadas alfabéticamente por nombre, con su `id`, nombre, descripción y metadatos agregados de sus volúmenes publicados (`type`, `genres`, `authors`, `publisher`, `volumeCount`, `coverUrl` del primer tomo y `nextVolume`); admite filtros opcionales `type`, `genreId`, `authorId`, `publisherId` y `q`. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Series con al menos un volumen publicado, en orden alfabético
 */
export const listSeries = async (params?: ListSeriesParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseSeriesResponse> => {

  return httpClient<PageResponseSeriesResponse>(getListSeriesUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListSeriesQueryKey = (params?: ListSeriesParams,) => {
    return [
    `/api/v1/series`, ...(params ? [params] : [])
    ] as const;
    }


export const getListSeriesQueryOptions = <TData = Awaited<ReturnType<typeof listSeries>>, TError = ErrorType<ProblemDetail>>(params?: ListSeriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListSeriesQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listSeries>>> = ({ signal }) => listSeries(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listSeries>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListSeriesQueryResult = NonNullable<Awaited<ReturnType<typeof listSeries>>>
export type ListSeriesQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las series que tienen al menos un volumen publicado, ordenadas alfabéticamente por nombre, con su `id`, nombre, descripción y metadatos agregados de sus volúmenes publicados (`type`, `genres`, `authors`, `publisher`, `volumeCount`, `coverUrl` del primer tomo y `nextVolume`); admite filtros opcionales `type`, `genreId`, `authorId`, `publisherId` y `q`. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Series con al menos un volumen publicado, en orden alfabético
 */
export function useListSeries<TData = Awaited<ReturnType<typeof listSeries>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListSeriesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSeries>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listSeries>>,
          TError,
          Awaited<ReturnType<typeof listSeries>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las series que tienen al menos un volumen publicado, ordenadas alfabéticamente por nombre, con su `id`, nombre, descripción y metadatos agregados de sus volúmenes publicados (`type`, `genres`, `authors`, `publisher`, `volumeCount`, `coverUrl` del primer tomo y `nextVolume`); admite filtros opcionales `type`, `genreId`, `authorId`, `publisherId` y `q`. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Series con al menos un volumen publicado, en orden alfabético
 */
export function useListSeries<TData = Awaited<ReturnType<typeof listSeries>>, TError = ErrorType<ProblemDetail>>(
 params?: ListSeriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSeries>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listSeries>>,
          TError,
          Awaited<ReturnType<typeof listSeries>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las series que tienen al menos un volumen publicado, ordenadas alfabéticamente por nombre, con su `id`, nombre, descripción y metadatos agregados de sus volúmenes publicados (`type`, `genres`, `authors`, `publisher`, `volumeCount`, `coverUrl` del primer tomo y `nextVolume`); admite filtros opcionales `type`, `genreId`, `authorId`, `publisherId` y `q`. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Series con al menos un volumen publicado, en orden alfabético
 */
export function useListSeries<TData = Awaited<ReturnType<typeof listSeries>>, TError = ErrorType<ProblemDetail>>(
 params?: ListSeriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve las series que tienen al menos un volumen publicado, ordenadas alfabéticamente por nombre, con su `id`, nombre, descripción y metadatos agregados de sus volúmenes publicados (`type`, `genres`, `authors`, `publisher`, `volumeCount`, `coverUrl` del primer tomo y `nextVolume`); admite filtros opcionales `type`, `genreId`, `authorId`, `publisherId` y `q`. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Series con al menos un volumen publicado, en orden alfabético
 */
export function useListSeries<TData = Awaited<ReturnType<typeof listSeries>>, TError = ErrorType<ProblemDetail>>(
 params?: ListSeriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListSeriesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getGetSeriesUrl = (id: string,) => {




  return `/api/v1/series/${id}`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve el `id`, el nombre, la descripción y los metadatos agregados (`type`, `genres`, `authors`, `publisher`, `volumeCount`, `coverUrl` del primer tomo y `nextVolume`) de una serie que tiene al menos un volumen publicado. Responde 404 si la serie no existe o no tiene volúmenes publicados, y 400 si el identificador no es un UUID.
 * @summary Detalle de una serie con volúmenes publicados
 */
export const getSeries = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<SeriesResponse> => {

  return httpClient<SeriesResponse>(getGetSeriesUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetSeriesQueryKey = (id: string,) => {
    return [
    `/api/v1/series/${id}`
    ] as const;
    }


export const getGetSeriesQueryOptions = <TData = Awaited<ReturnType<typeof getSeries>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetSeriesQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getSeries>>> = ({ signal }) => getSeries(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getSeries>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetSeriesQueryResult = NonNullable<Awaited<ReturnType<typeof getSeries>>>
export type GetSeriesQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve el `id`, el nombre, la descripción y los metadatos agregados (`type`, `genres`, `authors`, `publisher`, `volumeCount`, `coverUrl` del primer tomo y `nextVolume`) de una serie que tiene al menos un volumen publicado. Responde 404 si la serie no existe o no tiene volúmenes publicados, y 400 si el identificador no es un UUID.
 * @summary Detalle de una serie con volúmenes publicados
 */
export function useGetSeries<TData = Awaited<ReturnType<typeof getSeries>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSeries>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSeries>>,
          TError,
          Awaited<ReturnType<typeof getSeries>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve el `id`, el nombre, la descripción y los metadatos agregados (`type`, `genres`, `authors`, `publisher`, `volumeCount`, `coverUrl` del primer tomo y `nextVolume`) de una serie que tiene al menos un volumen publicado. Responde 404 si la serie no existe o no tiene volúmenes publicados, y 400 si el identificador no es un UUID.
 * @summary Detalle de una serie con volúmenes publicados
 */
export function useGetSeries<TData = Awaited<ReturnType<typeof getSeries>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSeries>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getSeries>>,
          TError,
          Awaited<ReturnType<typeof getSeries>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve el `id`, el nombre, la descripción y los metadatos agregados (`type`, `genres`, `authors`, `publisher`, `volumeCount`, `coverUrl` del primer tomo y `nextVolume`) de una serie que tiene al menos un volumen publicado. Responde 404 si la serie no existe o no tiene volúmenes publicados, y 400 si el identificador no es un UUID.
 * @summary Detalle de una serie con volúmenes publicados
 */
export function useGetSeries<TData = Awaited<ReturnType<typeof getSeries>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve el `id`, el nombre, la descripción y los metadatos agregados (`type`, `genres`, `authors`, `publisher`, `volumeCount`, `coverUrl` del primer tomo y `nextVolume`) de una serie que tiene al menos un volumen publicado. Responde 404 si la serie no existe o no tiene volúmenes publicados, y 400 si el identificador no es un UUID.
 * @summary Detalle de una serie con volúmenes publicados
 */
export function useGetSeries<TData = Awaited<ReturnType<typeof getSeries>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetSeriesQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getListSeriesVolumesUrl = (id: string,
    params?: ListSeriesVolumesParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/series/${id}/volumes?${stringifiedParams}` : `/api/v1/series/${id}/volumes`
}

/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los productos publicados que pertenecen a la serie, ordenados por número de volumen (`volumeNumber`, de menor a mayor por defecto o `sort=volumeNumber,desc`), opcionalmente filtrados por disponibilidad (`available=true`), con el mismo resumen que `listProducts`. Responde 404 si la serie no existe o no tiene volúmenes publicados. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Volúmenes publicados de una serie, por número de volumen
 */
export const listSeriesVolumes = async (id: string,
    params?: ListSeriesVolumesParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseProductSummaryResponse> => {

  return httpClient<PageResponseProductSummaryResponse>(getListSeriesVolumesUrl(id,params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListSeriesVolumesQueryKey = (id: string,
    params?: ListSeriesVolumesParams,) => {
    return [
    `/api/v1/series/${id}/volumes`, ...(params ? [params] : [])
    ] as const;
    }


export const getListSeriesVolumesQueryOptions = <TData = Awaited<ReturnType<typeof listSeriesVolumes>>, TError = ErrorType<ProblemDetail>>(id: string,
    params?: ListSeriesVolumesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSeriesVolumes>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListSeriesVolumesQueryKey(id,params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listSeriesVolumes>>> = ({ signal }) => listSeriesVolumes(id,params, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listSeriesVolumes>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListSeriesVolumesQueryResult = NonNullable<Awaited<ReturnType<typeof listSeriesVolumes>>>
export type ListSeriesVolumesQueryError = ErrorType<ProblemDetail>


/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los productos publicados que pertenecen a la serie, ordenados por número de volumen (`volumeNumber`, de menor a mayor por defecto o `sort=volumeNumber,desc`), opcionalmente filtrados por disponibilidad (`available=true`), con el mismo resumen que `listProducts`. Responde 404 si la serie no existe o no tiene volúmenes publicados. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Volúmenes publicados de una serie, por número de volumen
 */
export function useListSeriesVolumes<TData = Awaited<ReturnType<typeof listSeriesVolumes>>, TError = ErrorType<ProblemDetail>>(
 id: string,
    params: undefined |  ListSeriesVolumesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSeriesVolumes>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listSeriesVolumes>>,
          TError,
          Awaited<ReturnType<typeof listSeriesVolumes>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los productos publicados que pertenecen a la serie, ordenados por número de volumen (`volumeNumber`, de menor a mayor por defecto o `sort=volumeNumber,desc`), opcionalmente filtrados por disponibilidad (`available=true`), con el mismo resumen que `listProducts`. Responde 404 si la serie no existe o no tiene volúmenes publicados. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Volúmenes publicados de una serie, por número de volumen
 */
export function useListSeriesVolumes<TData = Awaited<ReturnType<typeof listSeriesVolumes>>, TError = ErrorType<ProblemDetail>>(
 id: string,
    params?: ListSeriesVolumesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSeriesVolumes>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listSeriesVolumes>>,
          TError,
          Awaited<ReturnType<typeof listSeriesVolumes>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los productos publicados que pertenecen a la serie, ordenados por número de volumen (`volumeNumber`, de menor a mayor por defecto o `sort=volumeNumber,desc`), opcionalmente filtrados por disponibilidad (`available=true`), con el mismo resumen que `listProducts`. Responde 404 si la serie no existe o no tiene volúmenes publicados. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Volúmenes publicados de una serie, por número de volumen
 */
export function useListSeriesVolumes<TData = Awaited<ReturnType<typeof listSeriesVolumes>>, TError = ErrorType<ProblemDetail>>(
 id: string,
    params?: ListSeriesVolumesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSeriesVolumes>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Operación anónima: no requiere autenticación ni rol. Devuelve los productos publicados que pertenecen a la serie, ordenados por número de volumen (`volumeNumber`, de menor a mayor por defecto o `sort=volumeNumber,desc`), opcionalmente filtrados por disponibilidad (`available=true`), con el mismo resumen que `listProducts`. Responde 404 si la serie no existe o no tiene volúmenes publicados. Paginado con `page` (desde 0, 0 por defecto) y `size` (entre 1 y 100, 20 por defecto); un `size` fuera de rango se rechaza con 400.
 * @summary Volúmenes publicados de una serie, por número de volumen
 */
export function useListSeriesVolumes<TData = Awaited<ReturnType<typeof listSeriesVolumes>>, TError = ErrorType<ProblemDetail>>(
 id: string,
    params?: ListSeriesVolumesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listSeriesVolumes>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListSeriesVolumesQueryOptions(id,params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







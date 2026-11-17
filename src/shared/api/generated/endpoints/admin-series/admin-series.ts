import {
  useMutation,
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  MutationFunction,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  AdminListSeriesParams,
  AdminSeriesRequest,
  AdminSeriesResponse,
  PageResponseAdminSeriesResponse,
  ProblemDetail
} from '../../model';

import { httpClient } from '../../../http-client';
import type { ErrorType } from '../../../http-client';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];


const getHeaders = (...sources: (RequestInit['headers'] | Record<string, string | undefined>)[]) => {
  const seen = new Set<string>();
  const layers: [string, string | readonly string[]][][] = [];
  for (const source of sources.reverse()) {
    if (!source) continue;
    const entries = source instanceof Headers
      ? source.entries()
      : Symbol.iterator in source
        ? Array.from(source as Iterable<Iterable<string>>, (entry) => Array.from(entry) as [string, string])
        : Object.entries<string | readonly string[] | undefined>(source);
    const layer: [string, string | readonly string[]][] = [];
    for (const [name, value] of entries) {
      if (value !== undefined && !seen.has(name.toLowerCase())) layer.push([name, value]);
    }
    for (const [name] of layer) seen.add(name.toLowerCase());
    layers.push(layer);
  }
  return Object.fromEntries(layers.reverse().flat()) as Extract<RequestInit['headers'], Record<string, unknown>>;
};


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

export const getAdminListSeriesUrl = (params?: AdminListSeriesParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/series?${stringifiedParams}` : `/api/v1/admin/series`
}

/**
 * @summary Todas las series (con o sin volúmenes publicados), en orden alfabético
 */
export const adminListSeries = async (params?: AdminListSeriesParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseAdminSeriesResponse> => {

  return httpClient<PageResponseAdminSeriesResponse>(getAdminListSeriesUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminListSeriesQueryKey = (params?: AdminListSeriesParams,) => {
    return [
    `/api/v1/admin/series`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminListSeriesQueryOptions = <TData = Awaited<ReturnType<typeof adminListSeries>>, TError = ErrorType<ProblemDetail>>(params?: AdminListSeriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminListSeriesQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminListSeries>>> = ({ signal }) => adminListSeries(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminListSeries>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminListSeriesQueryResult = NonNullable<Awaited<ReturnType<typeof adminListSeries>>>
export type AdminListSeriesQueryError = ErrorType<ProblemDetail>


/** @summary Todas las series (con o sin volúmenes publicados), en orden alfabético */
export function useAdminListSeries<TData = Awaited<ReturnType<typeof adminListSeries>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  AdminListSeriesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListSeries>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListSeries>>,
          TError,
          Awaited<ReturnType<typeof adminListSeries>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todas las series (con o sin volúmenes publicados), en orden alfabético */
export function useAdminListSeries<TData = Awaited<ReturnType<typeof adminListSeries>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListSeriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListSeries>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListSeries>>,
          TError,
          Awaited<ReturnType<typeof adminListSeries>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todas las series (con o sin volúmenes publicados), en orden alfabético */
export function useAdminListSeries<TData = Awaited<ReturnType<typeof adminListSeries>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListSeriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Todas las series (con o sin volúmenes publicados), en orden alfabético */
export function useAdminListSeries<TData = Awaited<ReturnType<typeof adminListSeries>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListSeriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminListSeriesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminCreateSeriesUrl = () => {




  return `/api/v1/admin/series`
}

/**
 * @summary Crear una serie (nombre único, descripción obligatoria)
 */
export const adminCreateSeries = async (adminSeriesRequest: AdminSeriesRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminSeriesResponse> => {

  return httpClient<AdminSeriesResponse>(getAdminCreateSeriesUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminSeriesRequest)
  }
);}





export const getAdminCreateSeriesMutationKey = () => ['adminCreateSeries'] as const;

export const getAdminCreateSeriesMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCreateSeries>>, TError,AdminCreateSeriesMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminCreateSeries>>, TError,AdminCreateSeriesMutationVariables, TContext> => {

const mutationKey = getAdminCreateSeriesMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminCreateSeries>>, AdminCreateSeriesMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  adminCreateSeries(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminCreateSeriesMutationResult = NonNullable<Awaited<ReturnType<typeof adminCreateSeries>>>
    export type AdminCreateSeriesMutationBody = AdminSeriesRequest
    export type AdminCreateSeriesMutationError = ErrorType<ProblemDetail>
    export type AdminCreateSeriesMutationVariables = {data: AdminSeriesRequest}

    /** @summary Crear una serie (nombre único, descripción obligatoria) */
export const useAdminCreateSeries = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCreateSeries>>, TError,AdminCreateSeriesMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminCreateSeries>>,
        TError,
        AdminCreateSeriesMutationVariables,
        TContext
      > => {
      return useMutation(getAdminCreateSeriesMutationOptions(options), queryClient);
    }
    export const getAdminDeleteSeriesUrl = (id: string,) => {




  return `/api/v1/admin/series/${id}`
}

/**
 * @summary Eliminar una serie que ningún producto usa
 */
export const adminDeleteSeries = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getAdminDeleteSeriesUrl(id),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getAdminDeleteSeriesMutationKey = () => ['adminDeleteSeries'] as const;

export const getAdminDeleteSeriesMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminDeleteSeries>>, TError,AdminDeleteSeriesMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminDeleteSeries>>, TError,AdminDeleteSeriesMutationVariables, TContext> => {

const mutationKey = getAdminDeleteSeriesMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminDeleteSeries>>, AdminDeleteSeriesMutationVariables> = (props) => {
          const {id} = props ?? {};

          return  adminDeleteSeries(id,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminDeleteSeriesMutationResult = NonNullable<Awaited<ReturnType<typeof adminDeleteSeries>>>

    export type AdminDeleteSeriesMutationError = ErrorType<ProblemDetail>
    export type AdminDeleteSeriesMutationVariables = {id: string}

    /** @summary Eliminar una serie que ningún producto usa */
export const useAdminDeleteSeries = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminDeleteSeries>>, TError,AdminDeleteSeriesMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminDeleteSeries>>,
        TError,
        AdminDeleteSeriesMutationVariables,
        TContext
      > => {
      return useMutation(getAdminDeleteSeriesMutationOptions(options), queryClient);
    }
    export const getAdminGetSeriesUrl = (id: string,) => {




  return `/api/v1/admin/series/${id}`
}

/**
 * @summary Detalle administrativo de una serie, aunque no tenga volúmenes publicados
 */
export const adminGetSeries = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<AdminSeriesResponse> => {

  return httpClient<AdminSeriesResponse>(getAdminGetSeriesUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminGetSeriesQueryKey = (id: string,) => {
    return [
    `/api/v1/admin/series/${id}`
    ] as const;
    }


export const getAdminGetSeriesQueryOptions = <TData = Awaited<ReturnType<typeof adminGetSeries>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminGetSeriesQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminGetSeries>>> = ({ signal }) => adminGetSeries(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminGetSeries>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminGetSeriesQueryResult = NonNullable<Awaited<ReturnType<typeof adminGetSeries>>>
export type AdminGetSeriesQueryError = ErrorType<ProblemDetail>


/** @summary Detalle administrativo de una serie, aunque no tenga volúmenes publicados */
export function useAdminGetSeries<TData = Awaited<ReturnType<typeof adminGetSeries>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetSeries>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetSeries>>,
          TError,
          Awaited<ReturnType<typeof adminGetSeries>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle administrativo de una serie, aunque no tenga volúmenes publicados */
export function useAdminGetSeries<TData = Awaited<ReturnType<typeof adminGetSeries>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetSeries>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetSeries>>,
          TError,
          Awaited<ReturnType<typeof adminGetSeries>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle administrativo de una serie, aunque no tenga volúmenes publicados */
export function useAdminGetSeries<TData = Awaited<ReturnType<typeof adminGetSeries>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle administrativo de una serie, aunque no tenga volúmenes publicados */
export function useAdminGetSeries<TData = Awaited<ReturnType<typeof adminGetSeries>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetSeries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminGetSeriesQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminUpdateSeriesUrl = (id: string,) => {




  return `/api/v1/admin/series/${id}`
}

/**
 * @summary Cambiar nombre y descripción de una serie
 */
export const adminUpdateSeries = async (id: string,
    adminSeriesRequest: AdminSeriesRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminSeriesResponse> => {

  return httpClient<AdminSeriesResponse>(getAdminUpdateSeriesUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminSeriesRequest)
  }
);}





export const getAdminUpdateSeriesMutationKey = () => ['adminUpdateSeries'] as const;

export const getAdminUpdateSeriesMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminUpdateSeries>>, TError,AdminUpdateSeriesMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminUpdateSeries>>, TError,AdminUpdateSeriesMutationVariables, TContext> => {

const mutationKey = getAdminUpdateSeriesMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminUpdateSeries>>, AdminUpdateSeriesMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  adminUpdateSeries(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminUpdateSeriesMutationResult = NonNullable<Awaited<ReturnType<typeof adminUpdateSeries>>>
    export type AdminUpdateSeriesMutationBody = AdminSeriesRequest
    export type AdminUpdateSeriesMutationError = ErrorType<ProblemDetail>
    export type AdminUpdateSeriesMutationVariables = {id: string;data: AdminSeriesRequest}

    /** @summary Cambiar nombre y descripción de una serie */
export const useAdminUpdateSeries = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminUpdateSeries>>, TError,AdminUpdateSeriesMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminUpdateSeries>>,
        TError,
        AdminUpdateSeriesMutationVariables,
        TContext
      > => {
      return useMutation(getAdminUpdateSeriesMutationOptions(options), queryClient);
    }

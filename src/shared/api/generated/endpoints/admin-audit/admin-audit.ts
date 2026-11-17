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
  AdminListAuditEntriesParams,
  PageResponseAdminAuditEntryResponse,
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

export const getAdminListAuditEntriesUrl = (params?: AdminListAuditEntriesParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/audit-entries?${stringifiedParams}` : `/api/v1/admin/audit-entries`
}

/**
 * Filtros opcionales y combinables (todos deben cumplirse). Orden fijo: `occurredAt` descendente y, a igual instante, `id` descendente. Un filtro sin coincidencias devuelve una página vacía.
 * @summary Listar y filtrar entradas de auditoría
 */
export const adminListAuditEntries = async (params?: AdminListAuditEntriesParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseAdminAuditEntryResponse> => {

  return httpClient<PageResponseAdminAuditEntryResponse>(getAdminListAuditEntriesUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminListAuditEntriesQueryKey = (params?: AdminListAuditEntriesParams,) => {
    return [
    `/api/v1/admin/audit-entries`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminListAuditEntriesQueryOptions = <TData = Awaited<ReturnType<typeof adminListAuditEntries>>, TError = ErrorType<ProblemDetail>>(params?: AdminListAuditEntriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListAuditEntries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminListAuditEntriesQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminListAuditEntries>>> = ({ signal }) => adminListAuditEntries(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminListAuditEntries>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminListAuditEntriesQueryResult = NonNullable<Awaited<ReturnType<typeof adminListAuditEntries>>>
export type AdminListAuditEntriesQueryError = ErrorType<ProblemDetail>


/**
 * Filtros opcionales y combinables (todos deben cumplirse). Orden fijo: `occurredAt` descendente y, a igual instante, `id` descendente. Un filtro sin coincidencias devuelve una página vacía.
 * @summary Listar y filtrar entradas de auditoría
 */
export function useAdminListAuditEntries<TData = Awaited<ReturnType<typeof adminListAuditEntries>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  AdminListAuditEntriesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListAuditEntries>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListAuditEntries>>,
          TError,
          Awaited<ReturnType<typeof adminListAuditEntries>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros opcionales y combinables (todos deben cumplirse). Orden fijo: `occurredAt` descendente y, a igual instante, `id` descendente. Un filtro sin coincidencias devuelve una página vacía.
 * @summary Listar y filtrar entradas de auditoría
 */
export function useAdminListAuditEntries<TData = Awaited<ReturnType<typeof adminListAuditEntries>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListAuditEntriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListAuditEntries>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListAuditEntries>>,
          TError,
          Awaited<ReturnType<typeof adminListAuditEntries>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros opcionales y combinables (todos deben cumplirse). Orden fijo: `occurredAt` descendente y, a igual instante, `id` descendente. Un filtro sin coincidencias devuelve una página vacía.
 * @summary Listar y filtrar entradas de auditoría
 */
export function useAdminListAuditEntries<TData = Awaited<ReturnType<typeof adminListAuditEntries>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListAuditEntriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListAuditEntries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros opcionales y combinables (todos deben cumplirse). Orden fijo: `occurredAt` descendente y, a igual instante, `id` descendente. Un filtro sin coincidencias devuelve una página vacía.
 * @summary Listar y filtrar entradas de auditoría
 */
export function useAdminListAuditEntries<TData = Awaited<ReturnType<typeof adminListAuditEntries>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListAuditEntriesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListAuditEntries>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminListAuditEntriesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







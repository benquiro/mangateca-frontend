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
  ContactMessageResponse,
  ContactMessageStatusRequest,
  ListContactMessagesParams,
  PageResponseContactMessageSummaryResponse,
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

export const getListContactMessagesUrl = (params?: ListContactMessagesParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/contact-messages?${stringifiedParams}` : `/api/v1/admin/contact-messages`
}

/**
 * Del más reciente al más antiguo (`createdAt` descendente y `id`), sin el cuerpo del mensaje. `status` (`PENDING` o `HANDLED`) y `subject` (`ORDER`, `SHIPPING`, `RETURN`, `PRODUCT`, `ACCOUNT`, `OTHER`) filtran el listado. `size` máximo 100; fuera de rango responde 400.
 * @summary Listar los mensajes de contacto (US10)
 */
export const listContactMessages = async (params?: ListContactMessagesParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseContactMessageSummaryResponse> => {

  return httpClient<PageResponseContactMessageSummaryResponse>(getListContactMessagesUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListContactMessagesQueryKey = (params?: ListContactMessagesParams,) => {
    return [
    `/api/v1/admin/contact-messages`, ...(params ? [params] : [])
    ] as const;
    }


export const getListContactMessagesQueryOptions = <TData = Awaited<ReturnType<typeof listContactMessages>>, TError = ErrorType<ProblemDetail>>(params?: ListContactMessagesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listContactMessages>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListContactMessagesQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listContactMessages>>> = ({ signal }) => listContactMessages(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listContactMessages>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListContactMessagesQueryResult = NonNullable<Awaited<ReturnType<typeof listContactMessages>>>
export type ListContactMessagesQueryError = ErrorType<ProblemDetail>


/**
 * Del más reciente al más antiguo (`createdAt` descendente y `id`), sin el cuerpo del mensaje. `status` (`PENDING` o `HANDLED`) y `subject` (`ORDER`, `SHIPPING`, `RETURN`, `PRODUCT`, `ACCOUNT`, `OTHER`) filtran el listado. `size` máximo 100; fuera de rango responde 400.
 * @summary Listar los mensajes de contacto (US10)
 */
export function useListContactMessages<TData = Awaited<ReturnType<typeof listContactMessages>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListContactMessagesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listContactMessages>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listContactMessages>>,
          TError,
          Awaited<ReturnType<typeof listContactMessages>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Del más reciente al más antiguo (`createdAt` descendente y `id`), sin el cuerpo del mensaje. `status` (`PENDING` o `HANDLED`) y `subject` (`ORDER`, `SHIPPING`, `RETURN`, `PRODUCT`, `ACCOUNT`, `OTHER`) filtran el listado. `size` máximo 100; fuera de rango responde 400.
 * @summary Listar los mensajes de contacto (US10)
 */
export function useListContactMessages<TData = Awaited<ReturnType<typeof listContactMessages>>, TError = ErrorType<ProblemDetail>>(
 params?: ListContactMessagesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listContactMessages>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listContactMessages>>,
          TError,
          Awaited<ReturnType<typeof listContactMessages>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Del más reciente al más antiguo (`createdAt` descendente y `id`), sin el cuerpo del mensaje. `status` (`PENDING` o `HANDLED`) y `subject` (`ORDER`, `SHIPPING`, `RETURN`, `PRODUCT`, `ACCOUNT`, `OTHER`) filtran el listado. `size` máximo 100; fuera de rango responde 400.
 * @summary Listar los mensajes de contacto (US10)
 */
export function useListContactMessages<TData = Awaited<ReturnType<typeof listContactMessages>>, TError = ErrorType<ProblemDetail>>(
 params?: ListContactMessagesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listContactMessages>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Del más reciente al más antiguo (`createdAt` descendente y `id`), sin el cuerpo del mensaje. `status` (`PENDING` o `HANDLED`) y `subject` (`ORDER`, `SHIPPING`, `RETURN`, `PRODUCT`, `ACCOUNT`, `OTHER`) filtran el listado. `size` máximo 100; fuera de rango responde 400.
 * @summary Listar los mensajes de contacto (US10)
 */
export function useListContactMessages<TData = Awaited<ReturnType<typeof listContactMessages>>, TError = ErrorType<ProblemDetail>>(
 params?: ListContactMessagesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listContactMessages>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListContactMessagesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getGetContactMessageUrl = (id: string,) => {




  return `/api/v1/admin/contact-messages/${id}`
}

/**
 * @summary Leer un mensaje de contacto completo (US10)
 */
export const getContactMessage = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<ContactMessageResponse> => {

  return httpClient<ContactMessageResponse>(getGetContactMessageUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetContactMessageQueryKey = (id: string,) => {
    return [
    `/api/v1/admin/contact-messages/${id}`
    ] as const;
    }


export const getGetContactMessageQueryOptions = <TData = Awaited<ReturnType<typeof getContactMessage>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContactMessage>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetContactMessageQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getContactMessage>>> = ({ signal }) => getContactMessage(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getContactMessage>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetContactMessageQueryResult = NonNullable<Awaited<ReturnType<typeof getContactMessage>>>
export type GetContactMessageQueryError = ErrorType<ProblemDetail>


/** @summary Leer un mensaje de contacto completo (US10) */
export function useGetContactMessage<TData = Awaited<ReturnType<typeof getContactMessage>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContactMessage>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContactMessage>>,
          TError,
          Awaited<ReturnType<typeof getContactMessage>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Leer un mensaje de contacto completo (US10) */
export function useGetContactMessage<TData = Awaited<ReturnType<typeof getContactMessage>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContactMessage>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getContactMessage>>,
          TError,
          Awaited<ReturnType<typeof getContactMessage>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Leer un mensaje de contacto completo (US10) */
export function useGetContactMessage<TData = Awaited<ReturnType<typeof getContactMessage>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContactMessage>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Leer un mensaje de contacto completo (US10) */
export function useGetContactMessage<TData = Awaited<ReturnType<typeof getContactMessage>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getContactMessage>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetContactMessageQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getUpdateContactMessageStatusUrl = (id: string,) => {




  return `/api/v1/admin/contact-messages/${id}/status`
}

/**
 * `HANDLED` atiende un mensaje pendiente y es idempotente: marcar un mensaje ya atendido responde 200 y conserva su `handledAt`. `PENDING` reabre un mensaje atendido y borra su `handledAt`; reabrir uno pendiente responde 200 sin cambios.
 * @summary Marcar un mensaje como atendido o reabrirlo (US10)
 */
export const updateContactMessageStatus = async (id: string,
    contactMessageStatusRequest: ContactMessageStatusRequest, options?: Parameters<typeof httpClient>[1]): Promise<ContactMessageResponse> => {

  return httpClient<ContactMessageResponse>(getUpdateContactMessageStatusUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(contactMessageStatusRequest)
  }
);}





export const getUpdateContactMessageStatusMutationKey = () => ['updateContactMessageStatus'] as const;

export const getUpdateContactMessageStatusMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateContactMessageStatus>>, TError,UpdateContactMessageStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof updateContactMessageStatus>>, TError,UpdateContactMessageStatusMutationVariables, TContext> => {

const mutationKey = getUpdateContactMessageStatusMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateContactMessageStatus>>, UpdateContactMessageStatusMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  updateContactMessageStatus(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UpdateContactMessageStatusMutationResult = NonNullable<Awaited<ReturnType<typeof updateContactMessageStatus>>>
    export type UpdateContactMessageStatusMutationBody = ContactMessageStatusRequest
    export type UpdateContactMessageStatusMutationError = ErrorType<ProblemDetail>
    export type UpdateContactMessageStatusMutationVariables = {id: string;data: ContactMessageStatusRequest}

    /**
 * `HANDLED` atiende un mensaje pendiente y es idempotente: marcar un mensaje ya atendido responde 200 y conserva su `handledAt`. `PENDING` reabre un mensaje atendido y borra su `handledAt`; reabrir uno pendiente responde 200 sin cambios.
 * @summary Marcar un mensaje como atendido o reabrirlo (US10)
 */
export const useUpdateContactMessageStatus = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateContactMessageStatus>>, TError,UpdateContactMessageStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateContactMessageStatus>>,
        TError,
        UpdateContactMessageStatusMutationVariables,
        TContext
      > => {
      return useMutation(getUpdateContactMessageStatusMutationOptions(options), queryClient);
    }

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
  DecideReturnRequestRequest,
  ListReturnRequestsParams,
  PageResponseReturnRequestResponse,
  ProblemDetail,
  ReturnRequestResponse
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

export const getListReturnRequestsUrl = (params?: ListReturnRequestsParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/return-requests?${stringifiedParams}` : `/api/v1/admin/return-requests`
}

/**
 * De la más reciente a la más antigua, con un filtro opcional por `status`. Solo lectura.
 * @summary Listar las solicitudes de devolución (US11)
 */
export const listReturnRequests = async (params?: ListReturnRequestsParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseReturnRequestResponse> => {

  return httpClient<PageResponseReturnRequestResponse>(getListReturnRequestsUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListReturnRequestsQueryKey = (params?: ListReturnRequestsParams,) => {
    return [
    `/api/v1/admin/return-requests`, ...(params ? [params] : [])
    ] as const;
    }


export const getListReturnRequestsQueryOptions = <TData = Awaited<ReturnType<typeof listReturnRequests>>, TError = ErrorType<ProblemDetail>>(params?: ListReturnRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listReturnRequests>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListReturnRequestsQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listReturnRequests>>> = ({ signal }) => listReturnRequests(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listReturnRequests>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListReturnRequestsQueryResult = NonNullable<Awaited<ReturnType<typeof listReturnRequests>>>
export type ListReturnRequestsQueryError = ErrorType<ProblemDetail>


/**
 * De la más reciente a la más antigua, con un filtro opcional por `status`. Solo lectura.
 * @summary Listar las solicitudes de devolución (US11)
 */
export function useListReturnRequests<TData = Awaited<ReturnType<typeof listReturnRequests>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListReturnRequestsParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listReturnRequests>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listReturnRequests>>,
          TError,
          Awaited<ReturnType<typeof listReturnRequests>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * De la más reciente a la más antigua, con un filtro opcional por `status`. Solo lectura.
 * @summary Listar las solicitudes de devolución (US11)
 */
export function useListReturnRequests<TData = Awaited<ReturnType<typeof listReturnRequests>>, TError = ErrorType<ProblemDetail>>(
 params?: ListReturnRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listReturnRequests>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listReturnRequests>>,
          TError,
          Awaited<ReturnType<typeof listReturnRequests>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * De la más reciente a la más antigua, con un filtro opcional por `status`. Solo lectura.
 * @summary Listar las solicitudes de devolución (US11)
 */
export function useListReturnRequests<TData = Awaited<ReturnType<typeof listReturnRequests>>, TError = ErrorType<ProblemDetail>>(
 params?: ListReturnRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listReturnRequests>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * De la más reciente a la más antigua, con un filtro opcional por `status`. Solo lectura.
 * @summary Listar las solicitudes de devolución (US11)
 */
export function useListReturnRequests<TData = Awaited<ReturnType<typeof listReturnRequests>>, TError = ErrorType<ProblemDetail>>(
 params?: ListReturnRequestsParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listReturnRequests>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListReturnRequestsQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getGetReturnRequestUrl = (id: string,) => {




  return `/api/v1/admin/return-requests/${id}`
}

/**
 * @summary Detalle de una solicitud de devolución (US11)
 */
export const getReturnRequest = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<ReturnRequestResponse> => {

  return httpClient<ReturnRequestResponse>(getGetReturnRequestUrl(id),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetReturnRequestQueryKey = (id: string,) => {
    return [
    `/api/v1/admin/return-requests/${id}`
    ] as const;
    }


export const getGetReturnRequestQueryOptions = <TData = Awaited<ReturnType<typeof getReturnRequest>>, TError = ErrorType<ProblemDetail>>(id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getReturnRequest>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetReturnRequestQueryKey(id);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getReturnRequest>>> = ({ signal }) => getReturnRequest(id, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: id !== null && id !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getReturnRequest>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetReturnRequestQueryResult = NonNullable<Awaited<ReturnType<typeof getReturnRequest>>>
export type GetReturnRequestQueryError = ErrorType<ProblemDetail>


/** @summary Detalle de una solicitud de devolución (US11) */
export function useGetReturnRequest<TData = Awaited<ReturnType<typeof getReturnRequest>>, TError = ErrorType<ProblemDetail>>(
 id: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getReturnRequest>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getReturnRequest>>,
          TError,
          Awaited<ReturnType<typeof getReturnRequest>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de una solicitud de devolución (US11) */
export function useGetReturnRequest<TData = Awaited<ReturnType<typeof getReturnRequest>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getReturnRequest>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getReturnRequest>>,
          TError,
          Awaited<ReturnType<typeof getReturnRequest>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de una solicitud de devolución (US11) */
export function useGetReturnRequest<TData = Awaited<ReturnType<typeof getReturnRequest>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getReturnRequest>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de una solicitud de devolución (US11) */
export function useGetReturnRequest<TData = Awaited<ReturnType<typeof getReturnRequest>>, TError = ErrorType<ProblemDetail>>(
 id: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getReturnRequest>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetReturnRequestQueryOptions(id,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getConfirmReturnReceiptUrl = (id: string,) => {




  return `/api/v1/admin/return-requests/${id}/receipt`
}

/**
 * Desde `ACCEPTED` o `REFUND_FAILED` reembolsa por la pasarela el importe de las líneas con una clave estable por solicitud y, solo si responde, marca `REFUNDED` y repone el stock con un movimiento `RETURN` con el id del pedido. Repetirla sobre una solicitud `REFUNDED` responde 200 sin reembolsar ni reponer otra vez. Si la pasarela falla (502 `refund-failed`) la solicitud queda `REFUND_FAILED` sin tocar el stock y se reintenta con la misma llamada. Al reembolsar por primera vez, el cliente recibe el correo `RETURN_REFUNDED` tras confirmar (repetirla no lo reenvía).
 * @summary Confirmar la recepción: reembolsa y repone el stock (idempotente, US11)
 */
export const confirmReturnReceipt = async (id: string, options?: Parameters<typeof httpClient>[1]): Promise<ReturnRequestResponse> => {

  return httpClient<ReturnRequestResponse>(getConfirmReturnReceiptUrl(id),
  {
    ...options,
    method: 'PUT'


  }
);}





export const getConfirmReturnReceiptMutationKey = () => ['confirmReturnReceipt'] as const;

export const getConfirmReturnReceiptMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmReturnReceipt>>, TError,ConfirmReturnReceiptMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof confirmReturnReceipt>>, TError,ConfirmReturnReceiptMutationVariables, TContext> => {

const mutationKey = getConfirmReturnReceiptMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof confirmReturnReceipt>>, ConfirmReturnReceiptMutationVariables> = (props) => {
          const {id} = props ?? {};

          return  confirmReturnReceipt(id,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ConfirmReturnReceiptMutationResult = NonNullable<Awaited<ReturnType<typeof confirmReturnReceipt>>>

    export type ConfirmReturnReceiptMutationError = ErrorType<ProblemDetail>
    export type ConfirmReturnReceiptMutationVariables = {id: string}

    /**
 * Desde `ACCEPTED` o `REFUND_FAILED` reembolsa por la pasarela el importe de las líneas con una clave estable por solicitud y, solo si responde, marca `REFUNDED` y repone el stock con un movimiento `RETURN` con el id del pedido. Repetirla sobre una solicitud `REFUNDED` responde 200 sin reembolsar ni reponer otra vez. Si la pasarela falla (502 `refund-failed`) la solicitud queda `REFUND_FAILED` sin tocar el stock y se reintenta con la misma llamada. Al reembolsar por primera vez, el cliente recibe el correo `RETURN_REFUNDED` tras confirmar (repetirla no lo reenvía).
 * @summary Confirmar la recepción: reembolsa y repone el stock (idempotente, US11)
 */
export const useConfirmReturnReceipt = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof confirmReturnReceipt>>, TError,ConfirmReturnReceiptMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof confirmReturnReceipt>>,
        TError,
        ConfirmReturnReceiptMutationVariables,
        TContext
      > => {
      return useMutation(getConfirmReturnReceiptMutationOptions(options), queryClient);
    }
    export const getDecideReturnRequestUrl = (id: string,) => {




  return `/api/v1/admin/return-requests/${id}/status`
}

/**
 * Solo desde `PENDING` (409 `return-request-state` en otro caso). `ACCEPTED` deja la solicitud esperando la recepción del producto; `REJECTED` exige `comment` (400 sin él) y libera las unidades. Tras confirmar, el cliente recibe un correo (`RETURN_ACCEPTED` o `RETURN_REJECTED`, este con el comentario como motivo); un fallo de correo no cambia la respuesta.
 * @summary Aceptar o rechazar una solicitud pendiente (US11)
 */
export const decideReturnRequest = async (id: string,
    decideReturnRequestRequest: DecideReturnRequestRequest, options?: Parameters<typeof httpClient>[1]): Promise<ReturnRequestResponse> => {

  return httpClient<ReturnRequestResponse>(getDecideReturnRequestUrl(id),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(decideReturnRequestRequest)
  }
);}





export const getDecideReturnRequestMutationKey = () => ['decideReturnRequest'] as const;

export const getDecideReturnRequestMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof decideReturnRequest>>, TError,DecideReturnRequestMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof decideReturnRequest>>, TError,DecideReturnRequestMutationVariables, TContext> => {

const mutationKey = getDecideReturnRequestMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof decideReturnRequest>>, DecideReturnRequestMutationVariables> = (props) => {
          const {id,data} = props ?? {};

          return  decideReturnRequest(id,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DecideReturnRequestMutationResult = NonNullable<Awaited<ReturnType<typeof decideReturnRequest>>>
    export type DecideReturnRequestMutationBody = DecideReturnRequestRequest
    export type DecideReturnRequestMutationError = ErrorType<ProblemDetail>
    export type DecideReturnRequestMutationVariables = {id: string;data: DecideReturnRequestRequest}

    /**
 * Solo desde `PENDING` (409 `return-request-state` en otro caso). `ACCEPTED` deja la solicitud esperando la recepción del producto; `REJECTED` exige `comment` (400 sin él) y libera las unidades. Tras confirmar, el cliente recibe un correo (`RETURN_ACCEPTED` o `RETURN_REJECTED`, este con el comentario como motivo); un fallo de correo no cambia la respuesta.
 * @summary Aceptar o rechazar una solicitud pendiente (US11)
 */
export const useDecideReturnRequest = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof decideReturnRequest>>, TError,DecideReturnRequestMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof decideReturnRequest>>,
        TError,
        DecideReturnRequestMutationVariables,
        TContext
      > => {
      return useMutation(getDecideReturnRequestMutationOptions(options), queryClient);
    }

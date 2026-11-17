import {
  useMutation
} from '@tanstack/react-query';
import type {
  MutationFunction,
  QueryClient,
  UseMutationOptions,
  UseMutationResult
} from '@tanstack/react-query';

import type {
  CreateReturnRequestRequest,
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


export const getCreateReturnRequestUrl = (orderId: string,) => {




  return `/api/v1/orders/${orderId}/return-requests`
}

/**
 * Registra una solicitud `PENDING` por las unidades indicadas de las líneas de la orden (`orderLineId` es el `id` de cada línea del detalle de la orden). Orden de comprobación: cuerpo (400) -> orden propia (404) -> entregada (409 `order-not-delivered`) -> entregada hace 10 días o menos (409 `return-window-closed`) -> líneas de la orden y cantidad no mayor que la comprada (400) -> unidades no incluidas en una solicitud pendiente, aceptada, reembolsada o con reembolso fallido (409 `return-units-unavailable`). Una solicitud rechazada libera sus unidades.
 * @summary Solicitar la devolución de una orden entregada (US11)
 */
export const createReturnRequest = async (orderId: string,
    createReturnRequestRequest: CreateReturnRequestRequest, options?: Parameters<typeof httpClient>[1]): Promise<ReturnRequestResponse> => {

  return httpClient<ReturnRequestResponse>(getCreateReturnRequestUrl(orderId),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(createReturnRequestRequest)
  }
);}





export const getCreateReturnRequestMutationKey = () => ['createReturnRequest'] as const;

export const getCreateReturnRequestMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createReturnRequest>>, TError,CreateReturnRequestMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof createReturnRequest>>, TError,CreateReturnRequestMutationVariables, TContext> => {

const mutationKey = getCreateReturnRequestMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createReturnRequest>>, CreateReturnRequestMutationVariables> = (props) => {
          const {orderId,data} = props ?? {};

          return  createReturnRequest(orderId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CreateReturnRequestMutationResult = NonNullable<Awaited<ReturnType<typeof createReturnRequest>>>
    export type CreateReturnRequestMutationBody = CreateReturnRequestRequest
    export type CreateReturnRequestMutationError = ErrorType<ProblemDetail>
    export type CreateReturnRequestMutationVariables = {orderId: string;data: CreateReturnRequestRequest}

    /**
 * Registra una solicitud `PENDING` por las unidades indicadas de las líneas de la orden (`orderLineId` es el `id` de cada línea del detalle de la orden). Orden de comprobación: cuerpo (400) -> orden propia (404) -> entregada (409 `order-not-delivered`) -> entregada hace 10 días o menos (409 `return-window-closed`) -> líneas de la orden y cantidad no mayor que la comprada (400) -> unidades no incluidas en una solicitud pendiente, aceptada, reembolsada o con reembolso fallido (409 `return-units-unavailable`). Una solicitud rechazada libera sus unidades.
 * @summary Solicitar la devolución de una orden entregada (US11)
 */
export const useCreateReturnRequest = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createReturnRequest>>, TError,CreateReturnRequestMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createReturnRequest>>,
        TError,
        CreateReturnRequestMutationVariables,
        TContext
      > => {
      return useMutation(getCreateReturnRequestMutationOptions(options), queryClient);
    }

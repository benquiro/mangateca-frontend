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
  ContactMessageReceiptResponse,
  ProblemDetail,
  SendContactMessageRequest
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


export const getSendContactMessageUrl = () => {




  return `/api/v1/contact-messages`
}

/**
 * Registra el mensaje como `PENDING` y responde solo `id`, `status` y `createdAt`, sin reenviar los datos escritos. `subject` admite `ORDER`, `SHIPPING`, `RETURN`, `PRODUCT`, `ACCOUNT` u `OTHER`; `orderId` y `productId` son opcionales: con sesión, `orderId` debe pertenecer al usuario (400 si no); sin sesión se ignora; `productId` debe existir (400 si no). Si `website` viene relleno, el envío se descarta silenciosamente. Límite: 5 peticiones por hora desde la misma IP.
 * @summary Enviar un mensaje de contacto (US10)
 */
export const sendContactMessage = async (sendContactMessageRequest: SendContactMessageRequest, options?: Parameters<typeof httpClient>[1]): Promise<ContactMessageReceiptResponse> => {

  return httpClient<ContactMessageReceiptResponse>(getSendContactMessageUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(sendContactMessageRequest)
  }
);}





export const getSendContactMessageMutationKey = () => ['sendContactMessage'] as const;

export const getSendContactMessageMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof sendContactMessage>>, TError,SendContactMessageMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof sendContactMessage>>, TError,SendContactMessageMutationVariables, TContext> => {

const mutationKey = getSendContactMessageMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof sendContactMessage>>, SendContactMessageMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  sendContactMessage(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SendContactMessageMutationResult = NonNullable<Awaited<ReturnType<typeof sendContactMessage>>>
    export type SendContactMessageMutationBody = SendContactMessageRequest
    export type SendContactMessageMutationError = ErrorType<ProblemDetail>
    export type SendContactMessageMutationVariables = {data: SendContactMessageRequest}

    /**
 * Registra el mensaje como `PENDING` y responde solo `id`, `status` y `createdAt`, sin reenviar los datos escritos. `subject` admite `ORDER`, `SHIPPING`, `RETURN`, `PRODUCT`, `ACCOUNT` u `OTHER`; `orderId` y `productId` son opcionales: con sesión, `orderId` debe pertenecer al usuario (400 si no); sin sesión se ignora; `productId` debe existir (400 si no). Si `website` viene relleno, el envío se descarta silenciosamente. Límite: 5 peticiones por hora desde la misma IP.
 * @summary Enviar un mensaje de contacto (US10)
 */
export const useSendContactMessage = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof sendContactMessage>>, TError,SendContactMessageMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof sendContactMessage>>,
        TError,
        SendContactMessageMutationVariables,
        TContext
      > => {
      return useMutation(getSendContactMessageMutationOptions(options), queryClient);
    }

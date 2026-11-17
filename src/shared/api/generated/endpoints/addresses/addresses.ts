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
  AddressRequest,
  AddressResponse,
  DefaultAddressRequest,
  ListMyAddressesParams,
  PageResponseAddressResponse,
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

export const getListMyAddressesUrl = (params?: ListMyAddressesParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/users/me/addresses?${stringifiedParams}` : `/api/v1/users/me/addresses`
}

/**
 * Lista paginada de las direcciones de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). La predeterminada va primero; el resto, de la más reciente a la más antigua. Solo lectura.
 * @summary Listar direcciones propias
 */
export const listMyAddresses = async (params?: ListMyAddressesParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseAddressResponse> => {

  return httpClient<PageResponseAddressResponse>(getListMyAddressesUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListMyAddressesQueryKey = (params?: ListMyAddressesParams,) => {
    return [
    `/api/v1/users/me/addresses`, ...(params ? [params] : [])
    ] as const;
    }


export const getListMyAddressesQueryOptions = <TData = Awaited<ReturnType<typeof listMyAddresses>>, TError = ErrorType<ProblemDetail>>(params?: ListMyAddressesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listMyAddresses>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListMyAddressesQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listMyAddresses>>> = ({ signal }) => listMyAddresses(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listMyAddresses>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListMyAddressesQueryResult = NonNullable<Awaited<ReturnType<typeof listMyAddresses>>>
export type ListMyAddressesQueryError = ErrorType<ProblemDetail>


/**
 * Lista paginada de las direcciones de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). La predeterminada va primero; el resto, de la más reciente a la más antigua. Solo lectura.
 * @summary Listar direcciones propias
 */
export function useListMyAddresses<TData = Awaited<ReturnType<typeof listMyAddresses>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListMyAddressesParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listMyAddresses>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listMyAddresses>>,
          TError,
          Awaited<ReturnType<typeof listMyAddresses>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista paginada de las direcciones de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). La predeterminada va primero; el resto, de la más reciente a la más antigua. Solo lectura.
 * @summary Listar direcciones propias
 */
export function useListMyAddresses<TData = Awaited<ReturnType<typeof listMyAddresses>>, TError = ErrorType<ProblemDetail>>(
 params?: ListMyAddressesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listMyAddresses>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listMyAddresses>>,
          TError,
          Awaited<ReturnType<typeof listMyAddresses>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista paginada de las direcciones de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). La predeterminada va primero; el resto, de la más reciente a la más antigua. Solo lectura.
 * @summary Listar direcciones propias
 */
export function useListMyAddresses<TData = Awaited<ReturnType<typeof listMyAddresses>>, TError = ErrorType<ProblemDetail>>(
 params?: ListMyAddressesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listMyAddresses>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista paginada de las direcciones de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). La predeterminada va primero; el resto, de la más reciente a la más antigua. Solo lectura.
 * @summary Listar direcciones propias
 */
export function useListMyAddresses<TData = Awaited<ReturnType<typeof listMyAddresses>>, TError = ErrorType<ProblemDetail>>(
 params?: ListMyAddressesParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listMyAddresses>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListMyAddressesQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getCreateAddressUrl = () => {




  return `/api/v1/users/me/addresses`
}

/**
 * Agrega una dirección de envío a la cuenta autenticada (roles `CUSTOMER` y `ADMIN`), hasta un máximo de 10. La primera dirección queda predeterminada aunque `makeDefault` sea false; con `makeDefault: true` la nueva pasa a ser la predeterminada.
 * @summary Agregar una dirección
 */
export const createAddress = async (addressRequest: AddressRequest, options?: Parameters<typeof httpClient>[1]): Promise<AddressResponse> => {

  return httpClient<AddressResponse>(getCreateAddressUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(addressRequest)
  }
);}





export const getCreateAddressMutationKey = () => ['createAddress'] as const;

export const getCreateAddressMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createAddress>>, TError,CreateAddressMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof createAddress>>, TError,CreateAddressMutationVariables, TContext> => {

const mutationKey = getCreateAddressMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createAddress>>, CreateAddressMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  createAddress(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CreateAddressMutationResult = NonNullable<Awaited<ReturnType<typeof createAddress>>>
    export type CreateAddressMutationBody = AddressRequest
    export type CreateAddressMutationError = ErrorType<ProblemDetail>
    export type CreateAddressMutationVariables = {data: AddressRequest}

    /**
 * Agrega una dirección de envío a la cuenta autenticada (roles `CUSTOMER` y `ADMIN`), hasta un máximo de 10. La primera dirección queda predeterminada aunque `makeDefault` sea false; con `makeDefault: true` la nueva pasa a ser la predeterminada.
 * @summary Agregar una dirección
 */
export const useCreateAddress = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createAddress>>, TError,CreateAddressMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createAddress>>,
        TError,
        CreateAddressMutationVariables,
        TContext
      > => {
      return useMutation(getCreateAddressMutationOptions(options), queryClient);
    }
    export const getDeleteAddressUrl = (addressId: string,) => {




  return `/api/v1/users/me/addresses/${addressId}`
}

/**
 * Elimina una dirección propia de la libreta (roles `CUSTOMER` y `ADMIN`); no se puede deshacer. Si era la predeterminada, la más reciente de las restantes pasa a serlo.
 * @summary Eliminar una dirección propia
 */
export const deleteAddress = async (addressId: string, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getDeleteAddressUrl(addressId),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getDeleteAddressMutationKey = () => ['deleteAddress'] as const;

export const getDeleteAddressMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAddress>>, TError,DeleteAddressMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof deleteAddress>>, TError,DeleteAddressMutationVariables, TContext> => {

const mutationKey = getDeleteAddressMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteAddress>>, DeleteAddressMutationVariables> = (props) => {
          const {addressId} = props ?? {};

          return  deleteAddress(addressId,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type DeleteAddressMutationResult = NonNullable<Awaited<ReturnType<typeof deleteAddress>>>

    export type DeleteAddressMutationError = ErrorType<ProblemDetail>
    export type DeleteAddressMutationVariables = {addressId: string}

    /**
 * Elimina una dirección propia de la libreta (roles `CUSTOMER` y `ADMIN`); no se puede deshacer. Si era la predeterminada, la más reciente de las restantes pasa a serlo.
 * @summary Eliminar una dirección propia
 */
export const useDeleteAddress = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteAddress>>, TError,DeleteAddressMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteAddress>>,
        TError,
        DeleteAddressMutationVariables,
        TContext
      > => {
      return useMutation(getDeleteAddressMutationOptions(options), queryClient);
    }
    export const getGetAddressUrl = (addressId: string,) => {




  return `/api/v1/users/me/addresses/${addressId}`
}

/**
 * Devuelve una dirección de la libreta de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). Solo lectura. Si no existe o pertenece a otro usuario responde 404 en ambos casos.
 * @summary Consultar una dirección propia
 */
export const getAddress = async (addressId: string, options?: Parameters<typeof httpClient>[1]): Promise<AddressResponse> => {

  return httpClient<AddressResponse>(getGetAddressUrl(addressId),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetAddressQueryKey = (addressId: string,) => {
    return [
    `/api/v1/users/me/addresses/${addressId}`
    ] as const;
    }


export const getGetAddressQueryOptions = <TData = Awaited<ReturnType<typeof getAddress>>, TError = ErrorType<ProblemDetail>>(addressId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAddress>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetAddressQueryKey(addressId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getAddress>>> = ({ signal }) => getAddress(addressId, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: addressId !== null && addressId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getAddress>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetAddressQueryResult = NonNullable<Awaited<ReturnType<typeof getAddress>>>
export type GetAddressQueryError = ErrorType<ProblemDetail>


/**
 * Devuelve una dirección de la libreta de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). Solo lectura. Si no existe o pertenece a otro usuario responde 404 en ambos casos.
 * @summary Consultar una dirección propia
 */
export function useGetAddress<TData = Awaited<ReturnType<typeof getAddress>>, TError = ErrorType<ProblemDetail>>(
 addressId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAddress>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAddress>>,
          TError,
          Awaited<ReturnType<typeof getAddress>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve una dirección de la libreta de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). Solo lectura. Si no existe o pertenece a otro usuario responde 404 en ambos casos.
 * @summary Consultar una dirección propia
 */
export function useGetAddress<TData = Awaited<ReturnType<typeof getAddress>>, TError = ErrorType<ProblemDetail>>(
 addressId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAddress>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getAddress>>,
          TError,
          Awaited<ReturnType<typeof getAddress>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve una dirección de la libreta de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). Solo lectura. Si no existe o pertenece a otro usuario responde 404 en ambos casos.
 * @summary Consultar una dirección propia
 */
export function useGetAddress<TData = Awaited<ReturnType<typeof getAddress>>, TError = ErrorType<ProblemDetail>>(
 addressId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAddress>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve una dirección de la libreta de la cuenta autenticada (roles `CUSTOMER` y `ADMIN`). Solo lectura. Si no existe o pertenece a otro usuario responde 404 en ambos casos.
 * @summary Consultar una dirección propia
 */
export function useGetAddress<TData = Awaited<ReturnType<typeof getAddress>>, TError = ErrorType<ProblemDetail>>(
 addressId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getAddress>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetAddressQueryOptions(addressId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getUpdateAddressUrl = (addressId: string,) => {




  return `/api/v1/users/me/addresses/${addressId}`
}

/**
 * Reemplaza todos los datos de una dirección propia (roles `CUSTOMER` y `ADMIN`); los campos opcionales omitidos se borran. `makeDefault: true` la marca como predeterminada; false o ausente no desmarca la predeterminada actual.
 * @summary Editar una dirección propia (reemplazo completo)
 */
export const updateAddress = async (addressId: string,
    addressRequest: AddressRequest, options?: Parameters<typeof httpClient>[1]): Promise<AddressResponse> => {

  return httpClient<AddressResponse>(getUpdateAddressUrl(addressId),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(addressRequest)
  }
);}





export const getUpdateAddressMutationKey = () => ['updateAddress'] as const;

export const getUpdateAddressMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateAddress>>, TError,UpdateAddressMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof updateAddress>>, TError,UpdateAddressMutationVariables, TContext> => {

const mutationKey = getUpdateAddressMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateAddress>>, UpdateAddressMutationVariables> = (props) => {
          const {addressId,data} = props ?? {};

          return  updateAddress(addressId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UpdateAddressMutationResult = NonNullable<Awaited<ReturnType<typeof updateAddress>>>
    export type UpdateAddressMutationBody = AddressRequest
    export type UpdateAddressMutationError = ErrorType<ProblemDetail>
    export type UpdateAddressMutationVariables = {addressId: string;data: AddressRequest}

    /**
 * Reemplaza todos los datos de una dirección propia (roles `CUSTOMER` y `ADMIN`); los campos opcionales omitidos se borran. `makeDefault: true` la marca como predeterminada; false o ausente no desmarca la predeterminada actual.
 * @summary Editar una dirección propia (reemplazo completo)
 */
export const useUpdateAddress = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateAddress>>, TError,UpdateAddressMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateAddress>>,
        TError,
        UpdateAddressMutationVariables,
        TContext
      > => {
      return useMutation(getUpdateAddressMutationOptions(options), queryClient);
    }
    export const getSetDefaultAddressUrl = () => {




  return `/api/v1/users/me/default-address`
}

/**
 * Marca una dirección propia como la predeterminada de la cuenta (roles `CUSTOMER` y `ADMIN`) y desmarca la anterior, de modo que siempre hay una sola. Es idempotente: repetirla sobre la que ya lo es devuelve la misma dirección.
 * @summary Marcar la dirección predeterminada
 */
export const setDefaultAddress = async (defaultAddressRequest: DefaultAddressRequest, options?: Parameters<typeof httpClient>[1]): Promise<AddressResponse> => {

  return httpClient<AddressResponse>(getSetDefaultAddressUrl(),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(defaultAddressRequest)
  }
);}





export const getSetDefaultAddressMutationKey = () => ['setDefaultAddress'] as const;

export const getSetDefaultAddressMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof setDefaultAddress>>, TError,SetDefaultAddressMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof setDefaultAddress>>, TError,SetDefaultAddressMutationVariables, TContext> => {

const mutationKey = getSetDefaultAddressMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof setDefaultAddress>>, SetDefaultAddressMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  setDefaultAddress(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SetDefaultAddressMutationResult = NonNullable<Awaited<ReturnType<typeof setDefaultAddress>>>
    export type SetDefaultAddressMutationBody = DefaultAddressRequest
    export type SetDefaultAddressMutationError = ErrorType<ProblemDetail>
    export type SetDefaultAddressMutationVariables = {data: DefaultAddressRequest}

    /**
 * Marca una dirección propia como la predeterminada de la cuenta (roles `CUSTOMER` y `ADMIN`) y desmarca la anterior, de modo que siempre hay una sola. Es idempotente: repetirla sobre la que ya lo es devuelve la misma dirección.
 * @summary Marcar la dirección predeterminada
 */
export const useSetDefaultAddress = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof setDefaultAddress>>, TError,SetDefaultAddressMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof setDefaultAddress>>,
        TError,
        SetDefaultAddressMutationVariables,
        TContext
      > => {
      return useMutation(getSetDefaultAddressMutationOptions(options), queryClient);
    }

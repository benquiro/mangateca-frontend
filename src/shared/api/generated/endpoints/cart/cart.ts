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
  AddCartItemRequest,
  CartResponse,
  GuestCartCreatedResponse,
  MergeGuestCartRequest,
  MergeGuestCartResponse,
  ProblemDetail,
  SetCartItemQuantityRequest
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

export const getGetMyCartUrl = () => {




  return `/api/v1/carts/me`
}

/**
 * Devuelve el carrito del cliente autenticado (rol `CUSTOMER`) con el precio, la disponibilidad y el subtotal de cada línea vigentes, más `productsSubtotal` (solo líneas `AVAILABLE`), `shippingCost` (tarifa plana o `0` si alcanza el umbral de envío gratis o no hay líneas disponibles), `total` (`productsSubtotal + shippingCost`; desde `1.1.0` incluye el envío), `missingForFreeShipping` y `totalQuantity`. Si el cliente aún no tiene carrito responde un carrito vacío, sin crearlo. Ninguna respuesta revela cantidades de stock.
 * @summary Consultar el carrito con costo de envío (US1, US2)
 */
export const getMyCart = async ( options?: Parameters<typeof httpClient>[1]): Promise<CartResponse> => {

  return httpClient<CartResponse>(getGetMyCartUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetMyCartQueryKey = () => {
    return [
    `/api/v1/carts/me`
    ] as const;
    }


export const getGetMyCartQueryOptions = <TData = Awaited<ReturnType<typeof getMyCart>>, TError = ErrorType<ProblemDetail>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyCart>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetMyCartQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getMyCart>>> = ({ signal }) => getMyCart({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getMyCart>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetMyCartQueryResult = NonNullable<Awaited<ReturnType<typeof getMyCart>>>
export type GetMyCartQueryError = ErrorType<ProblemDetail>


/**
 * Devuelve el carrito del cliente autenticado (rol `CUSTOMER`) con el precio, la disponibilidad y el subtotal de cada línea vigentes, más `productsSubtotal` (solo líneas `AVAILABLE`), `shippingCost` (tarifa plana o `0` si alcanza el umbral de envío gratis o no hay líneas disponibles), `total` (`productsSubtotal + shippingCost`; desde `1.1.0` incluye el envío), `missingForFreeShipping` y `totalQuantity`. Si el cliente aún no tiene carrito responde un carrito vacío, sin crearlo. Ninguna respuesta revela cantidades de stock.
 * @summary Consultar el carrito con costo de envío (US1, US2)
 */
export function useGetMyCart<TData = Awaited<ReturnType<typeof getMyCart>>, TError = ErrorType<ProblemDetail>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyCart>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyCart>>,
          TError,
          Awaited<ReturnType<typeof getMyCart>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve el carrito del cliente autenticado (rol `CUSTOMER`) con el precio, la disponibilidad y el subtotal de cada línea vigentes, más `productsSubtotal` (solo líneas `AVAILABLE`), `shippingCost` (tarifa plana o `0` si alcanza el umbral de envío gratis o no hay líneas disponibles), `total` (`productsSubtotal + shippingCost`; desde `1.1.0` incluye el envío), `missingForFreeShipping` y `totalQuantity`. Si el cliente aún no tiene carrito responde un carrito vacío, sin crearlo. Ninguna respuesta revela cantidades de stock.
 * @summary Consultar el carrito con costo de envío (US1, US2)
 */
export function useGetMyCart<TData = Awaited<ReturnType<typeof getMyCart>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyCart>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyCart>>,
          TError,
          Awaited<ReturnType<typeof getMyCart>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve el carrito del cliente autenticado (rol `CUSTOMER`) con el precio, la disponibilidad y el subtotal de cada línea vigentes, más `productsSubtotal` (solo líneas `AVAILABLE`), `shippingCost` (tarifa plana o `0` si alcanza el umbral de envío gratis o no hay líneas disponibles), `total` (`productsSubtotal + shippingCost`; desde `1.1.0` incluye el envío), `missingForFreeShipping` y `totalQuantity`. Si el cliente aún no tiene carrito responde un carrito vacío, sin crearlo. Ninguna respuesta revela cantidades de stock.
 * @summary Consultar el carrito con costo de envío (US1, US2)
 */
export function useGetMyCart<TData = Awaited<ReturnType<typeof getMyCart>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyCart>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve el carrito del cliente autenticado (rol `CUSTOMER`) con el precio, la disponibilidad y el subtotal de cada línea vigentes, más `productsSubtotal` (solo líneas `AVAILABLE`), `shippingCost` (tarifa plana o `0` si alcanza el umbral de envío gratis o no hay líneas disponibles), `total` (`productsSubtotal + shippingCost`; desde `1.1.0` incluye el envío), `missingForFreeShipping` y `totalQuantity`. Si el cliente aún no tiene carrito responde un carrito vacío, sin crearlo. Ninguna respuesta revela cantidades de stock.
 * @summary Consultar el carrito con costo de envío (US1, US2)
 */
export function useGetMyCart<TData = Awaited<ReturnType<typeof getMyCart>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyCart>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetMyCartQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getClearCartUrl = () => {




  return `/api/v1/carts/me/items`
}

/**
 * Quita todas las líneas del carrito del cliente autenticado (rol `CUSTOMER`). Vaciar un carrito que ya está vacío o que no existe también responde 200, con un carrito vacío.
 * @summary Vaciar el carrito (US3)
 */
export const clearCart = async ( options?: Parameters<typeof httpClient>[1]): Promise<CartResponse> => {

  return httpClient<CartResponse>(getClearCartUrl(),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getClearCartMutationKey = () => ['clearCart'] as const;

export const getClearCartMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof clearCart>>, TError,void, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof clearCart>>, TError,void, TContext> => {

const mutationKey = getClearCartMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof clearCart>>, void> = () => {


          return  clearCart(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ClearCartMutationResult = NonNullable<Awaited<ReturnType<typeof clearCart>>>

    export type ClearCartMutationError = ErrorType<ProblemDetail>


    /**
 * Quita todas las líneas del carrito del cliente autenticado (rol `CUSTOMER`). Vaciar un carrito que ya está vacío o que no existe también responde 200, con un carrito vacío.
 * @summary Vaciar el carrito (US3)
 */
export const useClearCart = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof clearCart>>, TError,void, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof clearCart>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getClearCartMutationOptions(options), queryClient);
    }
    export const getAddCartItemUrl = () => {




  return `/api/v1/carts/me/items`
}

/**
 * Agrega un producto publicado al carrito del cliente autenticado (rol `CUSTOMER`); crea el carrito si aún no existe. Si el producto ya está en el carrito, suma la cantidad a su línea; si no, crea una línea al final. Orden de comprobación: cuerpo (400) -> producto inexistente, en borrador o despublicado (404) -> cantidad resultante > 10 (400, campo `quantity`) -> stock 0 (409 `product-out-of-stock`) -> cantidad resultante > stock (409 `cart-insufficient-stock`) -> línea nueva con 50 líneas (409 `cart-full`). Un rechazo no cambia el carrito. No reserva stock.
 * @summary Agregar un producto (US1)
 */
export const addCartItem = async (addCartItemRequest: AddCartItemRequest, options?: Parameters<typeof httpClient>[1]): Promise<CartResponse> => {

  return httpClient<CartResponse>(getAddCartItemUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(addCartItemRequest)
  }
);}





export const getAddCartItemMutationKey = () => ['addCartItem'] as const;

export const getAddCartItemMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addCartItem>>, TError,AddCartItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof addCartItem>>, TError,AddCartItemMutationVariables, TContext> => {

const mutationKey = getAddCartItemMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof addCartItem>>, AddCartItemMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  addCartItem(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AddCartItemMutationResult = NonNullable<Awaited<ReturnType<typeof addCartItem>>>
    export type AddCartItemMutationBody = AddCartItemRequest
    export type AddCartItemMutationError = ErrorType<ProblemDetail>
    export type AddCartItemMutationVariables = {data: AddCartItemRequest}

    /**
 * Agrega un producto publicado al carrito del cliente autenticado (rol `CUSTOMER`); crea el carrito si aún no existe. Si el producto ya está en el carrito, suma la cantidad a su línea; si no, crea una línea al final. Orden de comprobación: cuerpo (400) -> producto inexistente, en borrador o despublicado (404) -> cantidad resultante > 10 (400, campo `quantity`) -> stock 0 (409 `product-out-of-stock`) -> cantidad resultante > stock (409 `cart-insufficient-stock`) -> línea nueva con 50 líneas (409 `cart-full`). Un rechazo no cambia el carrito. No reserva stock.
 * @summary Agregar un producto (US1)
 */
export const useAddCartItem = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addCartItem>>, TError,AddCartItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof addCartItem>>,
        TError,
        AddCartItemMutationVariables,
        TContext
      > => {
      return useMutation(getAddCartItemMutationOptions(options), queryClient);
    }
    export const getRemoveCartItemUrl = (productId: string,) => {




  return `/api/v1/carts/me/items/${productId}`
}

/**
 * Quita del carrito del cliente autenticado (rol `CUSTOMER`) la línea de un producto, sea cual sea el estado de la línea (disponible, agotada o no publicada), y devuelve el carrito resultante. Un producto que no está en el carrito responde 404.
 * @summary Quitar una línea (US3)
 */
export const removeCartItem = async (productId: string, options?: Parameters<typeof httpClient>[1]): Promise<CartResponse> => {

  return httpClient<CartResponse>(getRemoveCartItemUrl(productId),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getRemoveCartItemMutationKey = () => ['removeCartItem'] as const;

export const getRemoveCartItemMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof removeCartItem>>, TError,RemoveCartItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof removeCartItem>>, TError,RemoveCartItemMutationVariables, TContext> => {

const mutationKey = getRemoveCartItemMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof removeCartItem>>, RemoveCartItemMutationVariables> = (props) => {
          const {productId} = props ?? {};

          return  removeCartItem(productId,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type RemoveCartItemMutationResult = NonNullable<Awaited<ReturnType<typeof removeCartItem>>>

    export type RemoveCartItemMutationError = ErrorType<ProblemDetail>
    export type RemoveCartItemMutationVariables = {productId: string}

    /**
 * Quita del carrito del cliente autenticado (rol `CUSTOMER`) la línea de un producto, sea cual sea el estado de la línea (disponible, agotada o no publicada), y devuelve el carrito resultante. Un producto que no está en el carrito responde 404.
 * @summary Quitar una línea (US3)
 */
export const useRemoveCartItem = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof removeCartItem>>, TError,RemoveCartItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof removeCartItem>>,
        TError,
        RemoveCartItemMutationVariables,
        TContext
      > => {
      return useMutation(getRemoveCartItemMutationOptions(options), queryClient);
    }
    export const getSetCartItemQuantityUrl = (productId: string,) => {




  return `/api/v1/carts/me/items/${productId}`
}

/**
 * Fija la cantidad de una línea del carrito del cliente autenticado (rol `CUSTOMER`) a un valor absoluto entre 1 y 10, sin sumarla a la actual. Línea inexistente o producto no publicado (línea `UNAVAILABLE`) => 404. Reducir la cantidad siempre se acepta. Si la cantidad nueva es mayor o igual que la actual y mayor que el stock: 409 `product-out-of-stock` con stock 0, si no 409 `cart-insufficient-stock`. Un rechazo no cambia el carrito.
 * @summary Fijar la cantidad de una línea (US3)
 */
export const setCartItemQuantity = async (productId: string,
    setCartItemQuantityRequest: SetCartItemQuantityRequest, options?: Parameters<typeof httpClient>[1]): Promise<CartResponse> => {

  return httpClient<CartResponse>(getSetCartItemQuantityUrl(productId),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(setCartItemQuantityRequest)
  }
);}





export const getSetCartItemQuantityMutationKey = () => ['setCartItemQuantity'] as const;

export const getSetCartItemQuantityMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof setCartItemQuantity>>, TError,SetCartItemQuantityMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof setCartItemQuantity>>, TError,SetCartItemQuantityMutationVariables, TContext> => {

const mutationKey = getSetCartItemQuantityMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof setCartItemQuantity>>, SetCartItemQuantityMutationVariables> = (props) => {
          const {productId,data} = props ?? {};

          return  setCartItemQuantity(productId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type SetCartItemQuantityMutationResult = NonNullable<Awaited<ReturnType<typeof setCartItemQuantity>>>
    export type SetCartItemQuantityMutationBody = SetCartItemQuantityRequest
    export type SetCartItemQuantityMutationError = ErrorType<ProblemDetail>
    export type SetCartItemQuantityMutationVariables = {productId: string;data: SetCartItemQuantityRequest}

    /**
 * Fija la cantidad de una línea del carrito del cliente autenticado (rol `CUSTOMER`) a un valor absoluto entre 1 y 10, sin sumarla a la actual. Línea inexistente o producto no publicado (línea `UNAVAILABLE`) => 404. Reducir la cantidad siempre se acepta. Si la cantidad nueva es mayor o igual que la actual y mayor que el stock: 409 `product-out-of-stock` con stock 0, si no 409 `cart-insufficient-stock`. Un rechazo no cambia el carrito.
 * @summary Fijar la cantidad de una línea (US3)
 */
export const useSetCartItemQuantity = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof setCartItemQuantity>>, TError,SetCartItemQuantityMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof setCartItemQuantity>>,
        TError,
        SetCartItemQuantityMutationVariables,
        TContext
      > => {
      return useMutation(getSetCartItemQuantityMutationOptions(options), queryClient);
    }
    export const getMergeGuestCartUrl = () => {




  return `/api/v1/carts/me/merges`
}

/**
 * Para llamar justo después de iniciar sesión o registrarse (rol `CUSTOMER`). Suma las cantidades del carrito de invitado a las del cliente y recorta cada línea a 10 unidades, al stock vigente y a 50 líneas; las líneas recortadas u omitidas se informan en `adjustedLines`. El carrito de invitado se elimina: repetir la fusión con la misma credencial responde 404 y no cambia el carrito del cliente. Una credencial inventada, caducada o ya fusionada responde el mismo 404.
 * @summary Fusionar un carrito de invitado (US7)
 */
export const mergeGuestCart = async (mergeGuestCartRequest: MergeGuestCartRequest, options?: Parameters<typeof httpClient>[1]): Promise<MergeGuestCartResponse> => {

  return httpClient<MergeGuestCartResponse>(getMergeGuestCartUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(mergeGuestCartRequest)
  }
);}





export const getMergeGuestCartMutationKey = () => ['mergeGuestCart'] as const;

export const getMergeGuestCartMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof mergeGuestCart>>, TError,MergeGuestCartMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof mergeGuestCart>>, TError,MergeGuestCartMutationVariables, TContext> => {

const mutationKey = getMergeGuestCartMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof mergeGuestCart>>, MergeGuestCartMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  mergeGuestCart(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type MergeGuestCartMutationResult = NonNullable<Awaited<ReturnType<typeof mergeGuestCart>>>
    export type MergeGuestCartMutationBody = MergeGuestCartRequest
    export type MergeGuestCartMutationError = ErrorType<ProblemDetail>
    export type MergeGuestCartMutationVariables = {data: MergeGuestCartRequest}

    /**
 * Para llamar justo después de iniciar sesión o registrarse (rol `CUSTOMER`). Suma las cantidades del carrito de invitado a las del cliente y recorta cada línea a 10 unidades, al stock vigente y a 50 líneas; las líneas recortadas u omitidas se informan en `adjustedLines`. El carrito de invitado se elimina: repetir la fusión con la misma credencial responde 404 y no cambia el carrito del cliente. Una credencial inventada, caducada o ya fusionada responde el mismo 404.
 * @summary Fusionar un carrito de invitado (US7)
 */
export const useMergeGuestCart = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof mergeGuestCart>>, TError,MergeGuestCartMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof mergeGuestCart>>,
        TError,
        MergeGuestCartMutationVariables,
        TContext
      > => {
      return useMutation(getMergeGuestCartMutationOptions(options), queryClient);
    }
    export const getCreateGuestCartUrl = () => {




  return `/api/v1/guest-carts`
}

/**
 * Crea un carrito sin sesión, opcionalmente con una primera línea (mismo cuerpo que `addCartItem`), y devuelve la credencial opaca `guestCartToken`, que no se vuelve a mostrar. Las reglas de cantidad, stock y líneas son las del carrito del cliente; un rechazo de la primera línea no crea el carrito. Sin escrituras durante 30 días el carrito caduca. Límite: 20 creaciones por hora desde la misma IP.
 * @summary Crear un carrito de invitado (US7)
 */
export const createGuestCart = async (addCartItemRequest?: AddCartItemRequest, options?: Parameters<typeof httpClient>[1]): Promise<GuestCartCreatedResponse> => {

  return httpClient<GuestCartCreatedResponse>(getCreateGuestCartUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(addCartItemRequest)
  }
);}





export const getCreateGuestCartMutationKey = () => ['createGuestCart'] as const;

export const getCreateGuestCartMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createGuestCart>>, TError,CreateGuestCartMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof createGuestCart>>, TError,CreateGuestCartMutationVariables, TContext> => {

const mutationKey = getCreateGuestCartMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createGuestCart>>, CreateGuestCartMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  createGuestCart(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CreateGuestCartMutationResult = NonNullable<Awaited<ReturnType<typeof createGuestCart>>>
    export type CreateGuestCartMutationBody = AddCartItemRequest | undefined
    export type CreateGuestCartMutationError = ErrorType<ProblemDetail>
    export type CreateGuestCartMutationVariables = {data?: AddCartItemRequest}

    /**
 * Crea un carrito sin sesión, opcionalmente con una primera línea (mismo cuerpo que `addCartItem`), y devuelve la credencial opaca `guestCartToken`, que no se vuelve a mostrar. Las reglas de cantidad, stock y líneas son las del carrito del cliente; un rechazo de la primera línea no crea el carrito. Sin escrituras durante 30 días el carrito caduca. Límite: 20 creaciones por hora desde la misma IP.
 * @summary Crear un carrito de invitado (US7)
 */
export const useCreateGuestCart = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createGuestCart>>, TError,CreateGuestCartMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createGuestCart>>,
        TError,
        CreateGuestCartMutationVariables,
        TContext
      > => {
      return useMutation(getCreateGuestCartMutationOptions(options), queryClient);
    }
    export const getGetGuestCartUrl = () => {




  return `/api/v1/guest-carts/current`
}

/**
 * Devuelve el carrito de la credencial en `Guest-Cart-Token`, con la misma forma que `getMyCart`. No renueva el plazo de caducidad. Credencial inventada, caducada o ya fusionada: el mismo 404.
 * @summary Consultar el carrito de invitado (US7)
 */
export const getGuestCart = async ( options?: Parameters<typeof httpClient>[1]): Promise<CartResponse> => {

  return httpClient<CartResponse>(getGetGuestCartUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetGuestCartQueryKey = () => {
    return [
    `/api/v1/guest-carts/current`
    ] as const;
    }


export const getGetGuestCartQueryOptions = <TData = Awaited<ReturnType<typeof getGuestCart>>, TError = ErrorType<ProblemDetail>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getGuestCart>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetGuestCartQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getGuestCart>>> = ({ signal }) => getGuestCart({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getGuestCart>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetGuestCartQueryResult = NonNullable<Awaited<ReturnType<typeof getGuestCart>>>
export type GetGuestCartQueryError = ErrorType<ProblemDetail>


/**
 * Devuelve el carrito de la credencial en `Guest-Cart-Token`, con la misma forma que `getMyCart`. No renueva el plazo de caducidad. Credencial inventada, caducada o ya fusionada: el mismo 404.
 * @summary Consultar el carrito de invitado (US7)
 */
export function useGetGuestCart<TData = Awaited<ReturnType<typeof getGuestCart>>, TError = ErrorType<ProblemDetail>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getGuestCart>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getGuestCart>>,
          TError,
          Awaited<ReturnType<typeof getGuestCart>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve el carrito de la credencial en `Guest-Cart-Token`, con la misma forma que `getMyCart`. No renueva el plazo de caducidad. Credencial inventada, caducada o ya fusionada: el mismo 404.
 * @summary Consultar el carrito de invitado (US7)
 */
export function useGetGuestCart<TData = Awaited<ReturnType<typeof getGuestCart>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getGuestCart>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getGuestCart>>,
          TError,
          Awaited<ReturnType<typeof getGuestCart>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve el carrito de la credencial en `Guest-Cart-Token`, con la misma forma que `getMyCart`. No renueva el plazo de caducidad. Credencial inventada, caducada o ya fusionada: el mismo 404.
 * @summary Consultar el carrito de invitado (US7)
 */
export function useGetGuestCart<TData = Awaited<ReturnType<typeof getGuestCart>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getGuestCart>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve el carrito de la credencial en `Guest-Cart-Token`, con la misma forma que `getMyCart`. No renueva el plazo de caducidad. Credencial inventada, caducada o ya fusionada: el mismo 404.
 * @summary Consultar el carrito de invitado (US7)
 */
export function useGetGuestCart<TData = Awaited<ReturnType<typeof getGuestCart>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getGuestCart>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetGuestCartQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getClearGuestCartUrl = () => {




  return `/api/v1/guest-carts/current/items`
}

/**
 * Quita todas las líneas del carrito de la credencial; el carrito sigue existiendo. Renueva el plazo de caducidad si había líneas.
 * @summary Vaciar el carrito de invitado (US7)
 */
export const clearGuestCart = async ( options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getClearGuestCartUrl(),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getClearGuestCartMutationKey = () => ['clearGuestCart'] as const;

export const getClearGuestCartMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof clearGuestCart>>, TError,void, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof clearGuestCart>>, TError,void, TContext> => {

const mutationKey = getClearGuestCartMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof clearGuestCart>>, void> = () => {


          return  clearGuestCart(requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ClearGuestCartMutationResult = NonNullable<Awaited<ReturnType<typeof clearGuestCart>>>

    export type ClearGuestCartMutationError = ErrorType<ProblemDetail>


    /**
 * Quita todas las líneas del carrito de la credencial; el carrito sigue existiendo. Renueva el plazo de caducidad si había líneas.
 * @summary Vaciar el carrito de invitado (US7)
 */
export const useClearGuestCart = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof clearGuestCart>>, TError,void, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof clearGuestCart>>,
        TError,
        void,
        TContext
      > => {
      return useMutation(getClearGuestCartMutationOptions(options), queryClient);
    }
    export const getAddGuestCartItemUrl = () => {




  return `/api/v1/guest-carts/current/items`
}

/**
 * Mismas reglas y orden de comprobación que `addCartItem`: producto inexistente o no publicado (404), cantidad resultante mayor que 10 (400), stock 0 (409 `product-out-of-stock`), cantidad mayor que el stock (409 `cart-insufficient-stock`) y línea nueva con 50 líneas (409 `cart-full`). Renueva el plazo de caducidad.
 * @summary Agregar un producto al carrito de invitado (US7)
 */
export const addGuestCartItem = async (addCartItemRequest: AddCartItemRequest, options?: Parameters<typeof httpClient>[1]): Promise<CartResponse> => {

  return httpClient<CartResponse>(getAddGuestCartItemUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(addCartItemRequest)
  }
);}





export const getAddGuestCartItemMutationKey = () => ['addGuestCartItem'] as const;

export const getAddGuestCartItemMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addGuestCartItem>>, TError,AddGuestCartItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof addGuestCartItem>>, TError,AddGuestCartItemMutationVariables, TContext> => {

const mutationKey = getAddGuestCartItemMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof addGuestCartItem>>, AddGuestCartItemMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  addGuestCartItem(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AddGuestCartItemMutationResult = NonNullable<Awaited<ReturnType<typeof addGuestCartItem>>>
    export type AddGuestCartItemMutationBody = AddCartItemRequest
    export type AddGuestCartItemMutationError = ErrorType<ProblemDetail>
    export type AddGuestCartItemMutationVariables = {data: AddCartItemRequest}

    /**
 * Mismas reglas y orden de comprobación que `addCartItem`: producto inexistente o no publicado (404), cantidad resultante mayor que 10 (400), stock 0 (409 `product-out-of-stock`), cantidad mayor que el stock (409 `cart-insufficient-stock`) y línea nueva con 50 líneas (409 `cart-full`). Renueva el plazo de caducidad.
 * @summary Agregar un producto al carrito de invitado (US7)
 */
export const useAddGuestCartItem = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof addGuestCartItem>>, TError,AddGuestCartItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof addGuestCartItem>>,
        TError,
        AddGuestCartItemMutationVariables,
        TContext
      > => {
      return useMutation(getAddGuestCartItemMutationOptions(options), queryClient);
    }
    export const getRemoveGuestCartItemUrl = (productId: string,) => {




  return `/api/v1/guest-carts/current/items/${productId}`
}

/**
 * Quita la línea de un producto en cualquier estado; un producto que no está en el carrito responde 404.
 * @summary Quitar una línea del carrito de invitado (US7)
 */
export const removeGuestCartItem = async (productId: string, options?: Parameters<typeof httpClient>[1]): Promise<CartResponse> => {

  return httpClient<CartResponse>(getRemoveGuestCartItemUrl(productId),
  {
    ...options,
    method: 'DELETE'


  }
);}





export const getRemoveGuestCartItemMutationKey = () => ['removeGuestCartItem'] as const;

export const getRemoveGuestCartItemMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof removeGuestCartItem>>, TError,RemoveGuestCartItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof removeGuestCartItem>>, TError,RemoveGuestCartItemMutationVariables, TContext> => {

const mutationKey = getRemoveGuestCartItemMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof removeGuestCartItem>>, RemoveGuestCartItemMutationVariables> = (props) => {
          const {productId} = props ?? {};

          return  removeGuestCartItem(productId,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type RemoveGuestCartItemMutationResult = NonNullable<Awaited<ReturnType<typeof removeGuestCartItem>>>

    export type RemoveGuestCartItemMutationError = ErrorType<ProblemDetail>
    export type RemoveGuestCartItemMutationVariables = {productId: string}

    /**
 * Quita la línea de un producto en cualquier estado; un producto que no está en el carrito responde 404.
 * @summary Quitar una línea del carrito de invitado (US7)
 */
export const useRemoveGuestCartItem = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof removeGuestCartItem>>, TError,RemoveGuestCartItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof removeGuestCartItem>>,
        TError,
        RemoveGuestCartItemMutationVariables,
        TContext
      > => {
      return useMutation(getRemoveGuestCartItemMutationOptions(options), queryClient);
    }
    export const getUpdateGuestCartItemUrl = (productId: string,) => {




  return `/api/v1/guest-carts/current/items/${productId}`
}

/**
 * Misma regla que `setCartItemQuantity`: cantidad absoluta entre 1 y 10; línea inexistente o producto no publicado (404); reducir siempre se acepta; subirla por encima del stock (409 `product-out-of-stock` o `cart-insufficient-stock`).
 * @summary Fijar la cantidad de una línea del carrito de invitado (US7)
 */
export const updateGuestCartItem = async (productId: string,
    setCartItemQuantityRequest: SetCartItemQuantityRequest, options?: Parameters<typeof httpClient>[1]): Promise<CartResponse> => {

  return httpClient<CartResponse>(getUpdateGuestCartItemUrl(productId),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(setCartItemQuantityRequest)
  }
);}





export const getUpdateGuestCartItemMutationKey = () => ['updateGuestCartItem'] as const;

export const getUpdateGuestCartItemMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateGuestCartItem>>, TError,UpdateGuestCartItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof updateGuestCartItem>>, TError,UpdateGuestCartItemMutationVariables, TContext> => {

const mutationKey = getUpdateGuestCartItemMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateGuestCartItem>>, UpdateGuestCartItemMutationVariables> = (props) => {
          const {productId,data} = props ?? {};

          return  updateGuestCartItem(productId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type UpdateGuestCartItemMutationResult = NonNullable<Awaited<ReturnType<typeof updateGuestCartItem>>>
    export type UpdateGuestCartItemMutationBody = SetCartItemQuantityRequest
    export type UpdateGuestCartItemMutationError = ErrorType<ProblemDetail>
    export type UpdateGuestCartItemMutationVariables = {productId: string;data: SetCartItemQuantityRequest}

    /**
 * Misma regla que `setCartItemQuantity`: cantidad absoluta entre 1 y 10; línea inexistente o producto no publicado (404); reducir siempre se acepta; subirla por encima del stock (409 `product-out-of-stock` o `cart-insufficient-stock`).
 * @summary Fijar la cantidad de una línea del carrito de invitado (US7)
 */
export const useUpdateGuestCartItem = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateGuestCartItem>>, TError,UpdateGuestCartItemMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateGuestCartItem>>,
        TError,
        UpdateGuestCartItemMutationVariables,
        TContext
      > => {
      return useMutation(getUpdateGuestCartItemMutationOptions(options), queryClient);
    }

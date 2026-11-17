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
  CustomerOrderStatusRequest,
  ListMyOrdersParams,
  OrderDetailResponse,
  PageResponseOrderSummaryResponse,
  PayOrderRequest,
  PaymentNotification,
  PlaceOrderRequest,
  ProblemDetail,
  ReceivePaymentNotificationParams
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

export const getListMyOrdersUrl = (params?: ListMyOrdersParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/orders?${stringifiedParams}` : `/api/v1/orders`
}

/**
 * Lista, de forma paginada, las órdenes del cliente autenticado (rol `CUSTOMER`), de la más reciente a la más antigua, con un filtro opcional por estado (`PENDING_PAYMENT`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`). Cada elemento es un resumen; el detalle de una orden se obtiene con `getMyOrder`. Solo lectura.
 * @summary Listar mis órdenes (US3)
 */
export const listMyOrders = async (params?: ListMyOrdersParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseOrderSummaryResponse> => {

  return httpClient<PageResponseOrderSummaryResponse>(getListMyOrdersUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getListMyOrdersQueryKey = (params?: ListMyOrdersParams,) => {
    return [
    `/api/v1/orders`, ...(params ? [params] : [])
    ] as const;
    }


export const getListMyOrdersQueryOptions = <TData = Awaited<ReturnType<typeof listMyOrders>>, TError = ErrorType<ProblemDetail>>(params?: ListMyOrdersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listMyOrders>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListMyOrdersQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof listMyOrders>>> = ({ signal }) => listMyOrders(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listMyOrders>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListMyOrdersQueryResult = NonNullable<Awaited<ReturnType<typeof listMyOrders>>>
export type ListMyOrdersQueryError = ErrorType<ProblemDetail>


/**
 * Lista, de forma paginada, las órdenes del cliente autenticado (rol `CUSTOMER`), de la más reciente a la más antigua, con un filtro opcional por estado (`PENDING_PAYMENT`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`). Cada elemento es un resumen; el detalle de una orden se obtiene con `getMyOrder`. Solo lectura.
 * @summary Listar mis órdenes (US3)
 */
export function useListMyOrders<TData = Awaited<ReturnType<typeof listMyOrders>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  ListMyOrdersParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listMyOrders>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listMyOrders>>,
          TError,
          Awaited<ReturnType<typeof listMyOrders>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista, de forma paginada, las órdenes del cliente autenticado (rol `CUSTOMER`), de la más reciente a la más antigua, con un filtro opcional por estado (`PENDING_PAYMENT`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`). Cada elemento es un resumen; el detalle de una orden se obtiene con `getMyOrder`. Solo lectura.
 * @summary Listar mis órdenes (US3)
 */
export function useListMyOrders<TData = Awaited<ReturnType<typeof listMyOrders>>, TError = ErrorType<ProblemDetail>>(
 params?: ListMyOrdersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listMyOrders>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listMyOrders>>,
          TError,
          Awaited<ReturnType<typeof listMyOrders>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista, de forma paginada, las órdenes del cliente autenticado (rol `CUSTOMER`), de la más reciente a la más antigua, con un filtro opcional por estado (`PENDING_PAYMENT`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`). Cada elemento es un resumen; el detalle de una orden se obtiene con `getMyOrder`. Solo lectura.
 * @summary Listar mis órdenes (US3)
 */
export function useListMyOrders<TData = Awaited<ReturnType<typeof listMyOrders>>, TError = ErrorType<ProblemDetail>>(
 params?: ListMyOrdersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listMyOrders>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Lista, de forma paginada, las órdenes del cliente autenticado (rol `CUSTOMER`), de la más reciente a la más antigua, con un filtro opcional por estado (`PENDING_PAYMENT`, `PAID`, `SHIPPED`, `DELIVERED`, `CANCELLED`). Cada elemento es un resumen; el detalle de una orden se obtiene con `getMyOrder`. Solo lectura.
 * @summary Listar mis órdenes (US3)
 */
export function useListMyOrders<TData = Awaited<ReturnType<typeof listMyOrders>>, TError = ErrorType<ProblemDetail>>(
 params?: ListMyOrdersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listMyOrders>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListMyOrdersQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getPlaceOrderUrl = () => {




  return `/api/v1/orders`
}

/**
 * Crea una orden en `PENDING_PAYMENT` a partir del carrito del cliente autenticado (rol `CUSTOMER`), con los títulos, precios y política de envío vigentes (`productsSubtotal`, `shippingCost` y `total`) y la dirección de envío indicada. `expectedTotal` es el total a pagar que el cliente vio en el carrito (productos + envío). Al crearla se reserva el stock de todas las líneas, se vacía el carrito y comienza un plazo de 30 minutos para pagar (`paymentDeadline`); si vence, la orden expira y el stock vuelve. Orden de comprobación: cuerpo (400) -> carrito vacío (409 `cart-empty`) -> alguna línea no comprable (409 `cart-not-purchasable`, con todas las líneas afectadas) -> `expectedTotal` distinto del total vigente con precios, tarifa y umbral al confirmar (409 `order-total-changed`). Un rechazo no crea la orden ni cambia el carrito ni el stock.
 * @summary Crear la orden desde el carrito (US1)
 */
export const placeOrder = async (placeOrderRequest: PlaceOrderRequest, options?: Parameters<typeof httpClient>[1]): Promise<OrderDetailResponse> => {

  return httpClient<OrderDetailResponse>(getPlaceOrderUrl(),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(placeOrderRequest)
  }
);}





export const getPlaceOrderMutationKey = () => ['placeOrder'] as const;

export const getPlaceOrderMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof placeOrder>>, TError,PlaceOrderMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof placeOrder>>, TError,PlaceOrderMutationVariables, TContext> => {

const mutationKey = getPlaceOrderMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof placeOrder>>, PlaceOrderMutationVariables> = (props) => {
          const {data} = props ?? {};

          return  placeOrder(data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PlaceOrderMutationResult = NonNullable<Awaited<ReturnType<typeof placeOrder>>>
    export type PlaceOrderMutationBody = PlaceOrderRequest
    export type PlaceOrderMutationError = ErrorType<ProblemDetail>
    export type PlaceOrderMutationVariables = {data: PlaceOrderRequest}

    /**
 * Crea una orden en `PENDING_PAYMENT` a partir del carrito del cliente autenticado (rol `CUSTOMER`), con los títulos, precios y política de envío vigentes (`productsSubtotal`, `shippingCost` y `total`) y la dirección de envío indicada. `expectedTotal` es el total a pagar que el cliente vio en el carrito (productos + envío). Al crearla se reserva el stock de todas las líneas, se vacía el carrito y comienza un plazo de 30 minutos para pagar (`paymentDeadline`); si vence, la orden expira y el stock vuelve. Orden de comprobación: cuerpo (400) -> carrito vacío (409 `cart-empty`) -> alguna línea no comprable (409 `cart-not-purchasable`, con todas las líneas afectadas) -> `expectedTotal` distinto del total vigente con precios, tarifa y umbral al confirmar (409 `order-total-changed`). Un rechazo no crea la orden ni cambia el carrito ni el stock.
 * @summary Crear la orden desde el carrito (US1)
 */
export const usePlaceOrder = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof placeOrder>>, TError,PlaceOrderMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof placeOrder>>,
        TError,
        PlaceOrderMutationVariables,
        TContext
      > => {
      return useMutation(getPlaceOrderMutationOptions(options), queryClient);
    }
    export const getGetMyOrderUrl = (orderId: string,) => {




  return `/api/v1/orders/${orderId}`
}

/**
 * Devuelve el detalle de una orden del cliente autenticado (rol `CUSTOMER`): líneas con el título y el precio fijados al crearla, `productsSubtotal`, `shippingCost` (fijado al crearla; `0` en órdenes anteriores a `1.1.0`), `total` (`productsSubtotal + shippingCost`; desde `1.1.0` incluye el envío), dirección de envío, historial de estados, intentos de pago (sin datos del medio de pago), el reembolso si aplica y `shipment` (solo en órdenes `SHIPPED` o `DELIVERED` despachadas desde `1.1.0`, `null` en otro caso). Una orden inexistente o de otro cliente responde 404. Solo lectura.
 * @summary Detalle de una orden propia (US3)
 */
export const getMyOrder = async (orderId: string, options?: Parameters<typeof httpClient>[1]): Promise<OrderDetailResponse> => {

  return httpClient<OrderDetailResponse>(getGetMyOrderUrl(orderId),
  {
    ...options,
    method: 'GET'


  }
);}





export const getGetMyOrderQueryKey = (orderId: string,) => {
    return [
    `/api/v1/orders/${orderId}`
    ] as const;
    }


export const getGetMyOrderQueryOptions = <TData = Awaited<ReturnType<typeof getMyOrder>>, TError = ErrorType<ProblemDetail>>(orderId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyOrder>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetMyOrderQueryKey(orderId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof getMyOrder>>> = ({ signal }) => getMyOrder(orderId, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: orderId !== null && orderId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getMyOrder>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetMyOrderQueryResult = NonNullable<Awaited<ReturnType<typeof getMyOrder>>>
export type GetMyOrderQueryError = ErrorType<ProblemDetail>


/**
 * Devuelve el detalle de una orden del cliente autenticado (rol `CUSTOMER`): líneas con el título y el precio fijados al crearla, `productsSubtotal`, `shippingCost` (fijado al crearla; `0` en órdenes anteriores a `1.1.0`), `total` (`productsSubtotal + shippingCost`; desde `1.1.0` incluye el envío), dirección de envío, historial de estados, intentos de pago (sin datos del medio de pago), el reembolso si aplica y `shipment` (solo en órdenes `SHIPPED` o `DELIVERED` despachadas desde `1.1.0`, `null` en otro caso). Una orden inexistente o de otro cliente responde 404. Solo lectura.
 * @summary Detalle de una orden propia (US3)
 */
export function useGetMyOrder<TData = Awaited<ReturnType<typeof getMyOrder>>, TError = ErrorType<ProblemDetail>>(
 orderId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyOrder>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyOrder>>,
          TError,
          Awaited<ReturnType<typeof getMyOrder>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve el detalle de una orden del cliente autenticado (rol `CUSTOMER`): líneas con el título y el precio fijados al crearla, `productsSubtotal`, `shippingCost` (fijado al crearla; `0` en órdenes anteriores a `1.1.0`), `total` (`productsSubtotal + shippingCost`; desde `1.1.0` incluye el envío), dirección de envío, historial de estados, intentos de pago (sin datos del medio de pago), el reembolso si aplica y `shipment` (solo en órdenes `SHIPPED` o `DELIVERED` despachadas desde `1.1.0`, `null` en otro caso). Una orden inexistente o de otro cliente responde 404. Solo lectura.
 * @summary Detalle de una orden propia (US3)
 */
export function useGetMyOrder<TData = Awaited<ReturnType<typeof getMyOrder>>, TError = ErrorType<ProblemDetail>>(
 orderId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyOrder>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getMyOrder>>,
          TError,
          Awaited<ReturnType<typeof getMyOrder>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve el detalle de una orden del cliente autenticado (rol `CUSTOMER`): líneas con el título y el precio fijados al crearla, `productsSubtotal`, `shippingCost` (fijado al crearla; `0` en órdenes anteriores a `1.1.0`), `total` (`productsSubtotal + shippingCost`; desde `1.1.0` incluye el envío), dirección de envío, historial de estados, intentos de pago (sin datos del medio de pago), el reembolso si aplica y `shipment` (solo en órdenes `SHIPPED` o `DELIVERED` despachadas desde `1.1.0`, `null` en otro caso). Una orden inexistente o de otro cliente responde 404. Solo lectura.
 * @summary Detalle de una orden propia (US3)
 */
export function useGetMyOrder<TData = Awaited<ReturnType<typeof getMyOrder>>, TError = ErrorType<ProblemDetail>>(
 orderId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyOrder>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Devuelve el detalle de una orden del cliente autenticado (rol `CUSTOMER`): líneas con el título y el precio fijados al crearla, `productsSubtotal`, `shippingCost` (fijado al crearla; `0` en órdenes anteriores a `1.1.0`), `total` (`productsSubtotal + shippingCost`; desde `1.1.0` incluye el envío), dirección de envío, historial de estados, intentos de pago (sin datos del medio de pago), el reembolso si aplica y `shipment` (solo en órdenes `SHIPPED` o `DELIVERED` despachadas desde `1.1.0`, `null` en otro caso). Una orden inexistente o de otro cliente responde 404. Solo lectura.
 * @summary Detalle de una orden propia (US3)
 */
export function useGetMyOrder<TData = Awaited<ReturnType<typeof getMyOrder>>, TError = ErrorType<ProblemDetail>>(
 orderId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getMyOrder>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetMyOrderQueryOptions(orderId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getPayOrderUrl = (orderId: string,) => {




  return `/api/v1/orders/${orderId}/payments`
}

/**
 * Registra un intento `PENDING` y responde `202` sin esperar el resultado. El resultado final llega por notificación de la pasarela; el cliente consulta `GET /api/v1/orders/{orderId}` hasta ver la orden `PAID` o el intento `DECLINED`. Orden de comprobación: cabecera y cuerpo -> orden propia -> plazo vencido (la orden expira, 409 `order-status-conflict`) -> estado distinto de `PENDING_PAYMENT` (409 `order-status-conflict`) -> pago en curso (409 `payment-in-progress`) -> pasarela. Medios de pago de prueba: `tok_declined` (rechazo notificado), `tok_timeout` (503), `tok_pending` (nunca se notifica), `tok_duplicate_webhook` (aprobación notificada dos veces); cualquier otro se aprueba.
 * @summary Inicia el pago de una orden propia pendiente (US1)
 */
export const payOrder = async (orderId: string,
    payOrderRequest: PayOrderRequest, options?: Parameters<typeof httpClient>[1]): Promise<OrderDetailResponse> => {

  return httpClient<OrderDetailResponse>(getPayOrderUrl(orderId),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(payOrderRequest)
  }
);}





export const getPayOrderMutationKey = () => ['payOrder'] as const;

export const getPayOrderMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof payOrder>>, TError,PayOrderMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof payOrder>>, TError,PayOrderMutationVariables, TContext> => {

const mutationKey = getPayOrderMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof payOrder>>, PayOrderMutationVariables> = (props) => {
          const {orderId,data} = props ?? {};

          return  payOrder(orderId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type PayOrderMutationResult = NonNullable<Awaited<ReturnType<typeof payOrder>>>
    export type PayOrderMutationBody = PayOrderRequest
    export type PayOrderMutationError = ErrorType<ProblemDetail>
    export type PayOrderMutationVariables = {orderId: string;data: PayOrderRequest}

    /**
 * Registra un intento `PENDING` y responde `202` sin esperar el resultado. El resultado final llega por notificación de la pasarela; el cliente consulta `GET /api/v1/orders/{orderId}` hasta ver la orden `PAID` o el intento `DECLINED`. Orden de comprobación: cabecera y cuerpo -> orden propia -> plazo vencido (la orden expira, 409 `order-status-conflict`) -> estado distinto de `PENDING_PAYMENT` (409 `order-status-conflict`) -> pago en curso (409 `payment-in-progress`) -> pasarela. Medios de pago de prueba: `tok_declined` (rechazo notificado), `tok_timeout` (503), `tok_pending` (nunca se notifica), `tok_duplicate_webhook` (aprobación notificada dos veces); cualquier otro se aprueba.
 * @summary Inicia el pago de una orden propia pendiente (US1)
 */
export const usePayOrder = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof payOrder>>, TError,PayOrderMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof payOrder>>,
        TError,
        PayOrderMutationVariables,
        TContext
      > => {
      return useMutation(getPayOrderMutationOptions(options), queryClient);
    }
    export const getCancelMyOrderUrl = (orderId: string,) => {




  return `/api/v1/orders/${orderId}/status`
}

/**
 * Cancela una orden propia que sigue pendiente de pago (rol `CUSTOMER`); el único estado admitido en el cuerpo es `CANCELLED`. La orden pasa a `CANCELLED` con motivo `CUSTOMER` y el stock reservado vuelve al inventario. Orden de comprobación: cuerpo (400) -> orden propia (404) -> plazo vencido (expira la orden, 409 `order-status-conflict`) -> estado distinto de `PENDING_PAYMENT` (409 `order-status-conflict`): una orden pagada, enviada o ya cancelada no se puede cancelar por esta vía.
 * @summary Cancelar una orden propia pendiente (US4)
 */
export const cancelMyOrder = async (orderId: string,
    customerOrderStatusRequest: CustomerOrderStatusRequest, options?: Parameters<typeof httpClient>[1]): Promise<OrderDetailResponse> => {

  return httpClient<OrderDetailResponse>(getCancelMyOrderUrl(orderId),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(customerOrderStatusRequest)
  }
);}





export const getCancelMyOrderMutationKey = () => ['cancelMyOrder'] as const;

export const getCancelMyOrderMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelMyOrder>>, TError,CancelMyOrderMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof cancelMyOrder>>, TError,CancelMyOrderMutationVariables, TContext> => {

const mutationKey = getCancelMyOrderMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof cancelMyOrder>>, CancelMyOrderMutationVariables> = (props) => {
          const {orderId,data} = props ?? {};

          return  cancelMyOrder(orderId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type CancelMyOrderMutationResult = NonNullable<Awaited<ReturnType<typeof cancelMyOrder>>>
    export type CancelMyOrderMutationBody = CustomerOrderStatusRequest
    export type CancelMyOrderMutationError = ErrorType<ProblemDetail>
    export type CancelMyOrderMutationVariables = {orderId: string;data: CustomerOrderStatusRequest}

    /**
 * Cancela una orden propia que sigue pendiente de pago (rol `CUSTOMER`); el único estado admitido en el cuerpo es `CANCELLED`. La orden pasa a `CANCELLED` con motivo `CUSTOMER` y el stock reservado vuelve al inventario. Orden de comprobación: cuerpo (400) -> orden propia (404) -> plazo vencido (expira la orden, 409 `order-status-conflict`) -> estado distinto de `PENDING_PAYMENT` (409 `order-status-conflict`): una orden pagada, enviada o ya cancelada no se puede cancelar por esta vía.
 * @summary Cancelar una orden propia pendiente (US4)
 */
export const useCancelMyOrder = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof cancelMyOrder>>, TError,CancelMyOrderMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof cancelMyOrder>>,
        TError,
        CancelMyOrderMutationVariables,
        TContext
      > => {
      return useMutation(getCancelMyOrderMutationOptions(options), queryClient);
    }
    export const getReceivePaymentNotificationUrl = (params: ReceivePaymentNotificationParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/webhooks/payments?${stringifiedParams}` : `/api/v1/webhooks/payments`
}

/**
 * Sin token de usuario: se autentica solo con la firma de la pasarela. `x-signature` tiene el formato `ts=<epoch ms>,v1=<hex>`, donde `v1 = HMAC-SHA256(secreto, "id:<data.id>;request-id:<x-request-id>;ts:<ts>;")`. La notificación solo identifica el pago: la API consulta su estado a la pasarela. Procesar la misma notificación varias veces, o en cualquier orden, deja la orden igual.
 * @summary Recibe una notificación de la pasarela sobre un pago
 */
export const receivePaymentNotification = async (paymentNotification: PaymentNotification,
    params: ReceivePaymentNotificationParams, options?: Parameters<typeof httpClient>[1]): Promise<void> => {

  return httpClient<void>(getReceivePaymentNotificationUrl(params),
  {
    ...options,
    method: 'POST',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(paymentNotification)
  }
);}





export const getReceivePaymentNotificationMutationKey = () => ['receivePaymentNotification'] as const;

export const getReceivePaymentNotificationMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof receivePaymentNotification>>, TError,ReceivePaymentNotificationMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof receivePaymentNotification>>, TError,ReceivePaymentNotificationMutationVariables, TContext> => {

const mutationKey = getReceivePaymentNotificationMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof receivePaymentNotification>>, ReceivePaymentNotificationMutationVariables> = (props) => {
          const {data,params} = props ?? {};

          return  receivePaymentNotification(data,params,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type ReceivePaymentNotificationMutationResult = NonNullable<Awaited<ReturnType<typeof receivePaymentNotification>>>
    export type ReceivePaymentNotificationMutationBody = PaymentNotification
    export type ReceivePaymentNotificationMutationError = ErrorType<ProblemDetail>
    export type ReceivePaymentNotificationMutationVariables = {data: PaymentNotification;params: ReceivePaymentNotificationParams}

    /**
 * Sin token de usuario: se autentica solo con la firma de la pasarela. `x-signature` tiene el formato `ts=<epoch ms>,v1=<hex>`, donde `v1 = HMAC-SHA256(secreto, "id:<data.id>;request-id:<x-request-id>;ts:<ts>;")`. La notificación solo identifica el pago: la API consulta su estado a la pasarela. Procesar la misma notificación varias veces, o en cualquier orden, deja la orden igual.
 * @summary Recibe una notificación de la pasarela sobre un pago
 */
export const useReceivePaymentNotification = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof receivePaymentNotification>>, TError,ReceivePaymentNotificationMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof receivePaymentNotification>>,
        TError,
        ReceivePaymentNotificationMutationVariables,
        TContext
      > => {
      return useMutation(getReceivePaymentNotificationMutationOptions(options), queryClient);
    }

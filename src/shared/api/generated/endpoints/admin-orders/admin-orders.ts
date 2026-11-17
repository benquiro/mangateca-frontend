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
  AdminListOrdersParams,
  AdminOrderDetailResponse,
  AdminOrderStatusRequest,
  PageResponseAdminOrderSummaryResponse,
  ProblemDetail,
  ShipmentCorrectionRequest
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

export const getAdminListOrdersUrl = (params?: AdminListOrdersParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/orders?${stringifiedParams}` : `/api/v1/admin/orders`
}

/**
 * Filtros opcionales y combinables (todos deben cumplirse). Orden: de la más reciente a la más antigua. `page.totalElements` es el total de órdenes que cumplen los filtros. Valores vacíos de `status` se ignoran; repetidos cuentan una vez. Sin coincidencias => página vacía con total 0.
 * @summary Listar y filtrar todas las órdenes (US2)
 */
export const adminListOrders = async (params?: AdminListOrdersParams, options?: Parameters<typeof httpClient>[1]): Promise<PageResponseAdminOrderSummaryResponse> => {

  return httpClient<PageResponseAdminOrderSummaryResponse>(getAdminListOrdersUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminListOrdersQueryKey = (params?: AdminListOrdersParams,) => {
    return [
    `/api/v1/admin/orders`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminListOrdersQueryOptions = <TData = Awaited<ReturnType<typeof adminListOrders>>, TError = ErrorType<ProblemDetail>>(params?: AdminListOrdersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListOrders>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminListOrdersQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminListOrders>>> = ({ signal }) => adminListOrders(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminListOrders>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminListOrdersQueryResult = NonNullable<Awaited<ReturnType<typeof adminListOrders>>>
export type AdminListOrdersQueryError = ErrorType<ProblemDetail>


/**
 * Filtros opcionales y combinables (todos deben cumplirse). Orden: de la más reciente a la más antigua. `page.totalElements` es el total de órdenes que cumplen los filtros. Valores vacíos de `status` se ignoran; repetidos cuentan una vez. Sin coincidencias => página vacía con total 0.
 * @summary Listar y filtrar todas las órdenes (US2)
 */
export function useAdminListOrders<TData = Awaited<ReturnType<typeof adminListOrders>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  AdminListOrdersParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListOrders>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListOrders>>,
          TError,
          Awaited<ReturnType<typeof adminListOrders>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros opcionales y combinables (todos deben cumplirse). Orden: de la más reciente a la más antigua. `page.totalElements` es el total de órdenes que cumplen los filtros. Valores vacíos de `status` se ignoran; repetidos cuentan una vez. Sin coincidencias => página vacía con total 0.
 * @summary Listar y filtrar todas las órdenes (US2)
 */
export function useAdminListOrders<TData = Awaited<ReturnType<typeof adminListOrders>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListOrdersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListOrders>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminListOrders>>,
          TError,
          Awaited<ReturnType<typeof adminListOrders>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros opcionales y combinables (todos deben cumplirse). Orden: de la más reciente a la más antigua. `page.totalElements` es el total de órdenes que cumplen los filtros. Valores vacíos de `status` se ignoran; repetidos cuentan una vez. Sin coincidencias => página vacía con total 0.
 * @summary Listar y filtrar todas las órdenes (US2)
 */
export function useAdminListOrders<TData = Awaited<ReturnType<typeof adminListOrders>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListOrdersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListOrders>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Filtros opcionales y combinables (todos deben cumplirse). Orden: de la más reciente a la más antigua. `page.totalElements` es el total de órdenes que cumplen los filtros. Valores vacíos de `status` se ignoran; repetidos cuentan una vez. Sin coincidencias => página vacía con total 0.
 * @summary Listar y filtrar todas las órdenes (US2)
 */
export function useAdminListOrders<TData = Awaited<ReturnType<typeof adminListOrders>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminListOrdersParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminListOrders>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminListOrdersQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminGetOrderUrl = (orderId: string,) => {




  return `/api/v1/admin/orders/${orderId}`
}

/**
 * @summary Detalle de cualquier orden (US6)
 */
export const adminGetOrder = async (orderId: string, options?: Parameters<typeof httpClient>[1]): Promise<AdminOrderDetailResponse> => {

  return httpClient<AdminOrderDetailResponse>(getAdminGetOrderUrl(orderId),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminGetOrderQueryKey = (orderId: string,) => {
    return [
    `/api/v1/admin/orders/${orderId}`
    ] as const;
    }


export const getAdminGetOrderQueryOptions = <TData = Awaited<ReturnType<typeof adminGetOrder>>, TError = ErrorType<ProblemDetail>>(orderId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetOrder>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminGetOrderQueryKey(orderId);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminGetOrder>>> = ({ signal }) => adminGetOrder(orderId, { signal, ...requestOptions });





   return  { queryKey, queryFn, enabled: orderId !== null && orderId !== undefined, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminGetOrder>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminGetOrderQueryResult = NonNullable<Awaited<ReturnType<typeof adminGetOrder>>>
export type AdminGetOrderQueryError = ErrorType<ProblemDetail>


/** @summary Detalle de cualquier orden (US6) */
export function useAdminGetOrder<TData = Awaited<ReturnType<typeof adminGetOrder>>, TError = ErrorType<ProblemDetail>>(
 orderId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetOrder>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetOrder>>,
          TError,
          Awaited<ReturnType<typeof adminGetOrder>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de cualquier orden (US6) */
export function useAdminGetOrder<TData = Awaited<ReturnType<typeof adminGetOrder>>, TError = ErrorType<ProblemDetail>>(
 orderId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetOrder>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetOrder>>,
          TError,
          Awaited<ReturnType<typeof adminGetOrder>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de cualquier orden (US6) */
export function useAdminGetOrder<TData = Awaited<ReturnType<typeof adminGetOrder>>, TError = ErrorType<ProblemDetail>>(
 orderId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetOrder>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/** @summary Detalle de cualquier orden (US6) */
export function useAdminGetOrder<TData = Awaited<ReturnType<typeof adminGetOrder>>, TError = ErrorType<ProblemDetail>>(
 orderId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetOrder>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminGetOrderQueryOptions(orderId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminCorrectOrderShipmentUrl = (orderId: string,) => {




  return `/api/v1/admin/orders/${orderId}/shipment`
}

/**
 * Solo rol ADMIN. Orden de comprobación: cuerpo (400) -> orden (404) -> la orden no está SHIPPED (409 `order-status-conflict`, sin cambios) -> efecto. Valores iguales a los vigentes: 200 sin registro ni correo. Con cambio: guarda los datos, conserva shippedAt, registra la corrección y la auditoría, y envía un correo ORDER_SHIPPED con los datos nuevos tras confirmar.
 * @summary Corregir transportista y guía de una orden enviada (US5, FR-022–FR-025)
 */
export const adminCorrectOrderShipment = async (orderId: string,
    shipmentCorrectionRequest: ShipmentCorrectionRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminOrderDetailResponse> => {

  return httpClient<AdminOrderDetailResponse>(getAdminCorrectOrderShipmentUrl(orderId),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(shipmentCorrectionRequest)
  }
);}





export const getAdminCorrectOrderShipmentMutationKey = () => ['adminCorrectOrderShipment'] as const;

export const getAdminCorrectOrderShipmentMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCorrectOrderShipment>>, TError,AdminCorrectOrderShipmentMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminCorrectOrderShipment>>, TError,AdminCorrectOrderShipmentMutationVariables, TContext> => {

const mutationKey = getAdminCorrectOrderShipmentMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminCorrectOrderShipment>>, AdminCorrectOrderShipmentMutationVariables> = (props) => {
          const {orderId,data} = props ?? {};

          return  adminCorrectOrderShipment(orderId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminCorrectOrderShipmentMutationResult = NonNullable<Awaited<ReturnType<typeof adminCorrectOrderShipment>>>
    export type AdminCorrectOrderShipmentMutationBody = ShipmentCorrectionRequest
    export type AdminCorrectOrderShipmentMutationError = ErrorType<ProblemDetail>
    export type AdminCorrectOrderShipmentMutationVariables = {orderId: string;data: ShipmentCorrectionRequest}

    /**
 * Solo rol ADMIN. Orden de comprobación: cuerpo (400) -> orden (404) -> la orden no está SHIPPED (409 `order-status-conflict`, sin cambios) -> efecto. Valores iguales a los vigentes: 200 sin registro ni correo. Con cambio: guarda los datos, conserva shippedAt, registra la corrección y la auditoría, y envía un correo ORDER_SHIPPED con los datos nuevos tras confirmar.
 * @summary Corregir transportista y guía de una orden enviada (US5, FR-022–FR-025)
 */
export const useAdminCorrectOrderShipment = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminCorrectOrderShipment>>, TError,AdminCorrectOrderShipmentMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminCorrectOrderShipment>>,
        TError,
        AdminCorrectOrderShipmentMutationVariables,
        TContext
      > => {
      return useMutation(getAdminCorrectOrderShipmentMutationOptions(options), queryClient);
    }
    export const getAdminChangeOrderStatusUrl = (orderId: string,) => {




  return `/api/v1/admin/orders/${orderId}/status`
}

/**
 * Orden de comprobación: cuerpo (400) -> orden (404) -> plazo de pago vencido de una orden PENDING_PAYMENT (la orden expira con motivo EXPIRED y su stock vuelve; 409 `order-status-conflict`) -> transición no permitida desde el estado vigente o, al cancelar, `expectedStatus` distinto del vigente (409 `order-status-conflict`, sin cambios ni correo) -> efecto. `SHIPPED` (desde `PAID`): exige `carrier` y `trackingNumber`, `note` opcional; envía el correo `ORDER_SHIPPED` tras confirmar (un fallo de correo no cambia la respuesta). `DELIVERED` (desde `SHIPPED`): `note` opcional; enviar `carrier` o `trackingNumber` responde 400. `CANCELLED` (desde `PENDING_PAYMENT` o `PAID`): `note` y `expectedStatus` obligatorios, motivo ADMIN, enviar `carrier` o `trackingNumber` responde 400; desde `PAID` reembolsa el total y, si la pasarela falla, 503 `payment-gateway-unavailable` sin cambios.
 * @summary Avanzar el despacho o cancelar la orden (US1, US3)
 */
export const adminChangeOrderStatus = async (orderId: string,
    adminOrderStatusRequest: AdminOrderStatusRequest, options?: Parameters<typeof httpClient>[1]): Promise<AdminOrderDetailResponse> => {

  return httpClient<AdminOrderDetailResponse>(getAdminChangeOrderStatusUrl(orderId),
  {
    ...options,
    method: 'PUT',
    headers: getHeaders({ 'Content-Type': 'application/json' }, options?.headers),
    body: JSON.stringify(adminOrderStatusRequest)
  }
);}





export const getAdminChangeOrderStatusMutationKey = () => ['adminChangeOrderStatus'] as const;

export const getAdminChangeOrderStatusMutationOptions = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminChangeOrderStatus>>, TError,AdminChangeOrderStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
): UseMutationOptions<Awaited<ReturnType<typeof adminChangeOrderStatus>>, TError,AdminChangeOrderStatusMutationVariables, TContext> => {

const mutationKey = getAdminChangeOrderStatusMutationKey();
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};




      const mutationFn: MutationFunction<Awaited<ReturnType<typeof adminChangeOrderStatus>>, AdminChangeOrderStatusMutationVariables> = (props) => {
          const {orderId,data} = props ?? {};

          return  adminChangeOrderStatus(orderId,data,requestOptions)
        }






  return  { mutationFn, ...mutationOptions }}

    export type AdminChangeOrderStatusMutationResult = NonNullable<Awaited<ReturnType<typeof adminChangeOrderStatus>>>
    export type AdminChangeOrderStatusMutationBody = AdminOrderStatusRequest
    export type AdminChangeOrderStatusMutationError = ErrorType<ProblemDetail>
    export type AdminChangeOrderStatusMutationVariables = {orderId: string;data: AdminOrderStatusRequest}

    /**
 * Orden de comprobación: cuerpo (400) -> orden (404) -> plazo de pago vencido de una orden PENDING_PAYMENT (la orden expira con motivo EXPIRED y su stock vuelve; 409 `order-status-conflict`) -> transición no permitida desde el estado vigente o, al cancelar, `expectedStatus` distinto del vigente (409 `order-status-conflict`, sin cambios ni correo) -> efecto. `SHIPPED` (desde `PAID`): exige `carrier` y `trackingNumber`, `note` opcional; envía el correo `ORDER_SHIPPED` tras confirmar (un fallo de correo no cambia la respuesta). `DELIVERED` (desde `SHIPPED`): `note` opcional; enviar `carrier` o `trackingNumber` responde 400. `CANCELLED` (desde `PENDING_PAYMENT` o `PAID`): `note` y `expectedStatus` obligatorios, motivo ADMIN, enviar `carrier` o `trackingNumber` responde 400; desde `PAID` reembolsa el total y, si la pasarela falla, 503 `payment-gateway-unavailable` sin cambios.
 * @summary Avanzar el despacho o cancelar la orden (US1, US3)
 */
export const useAdminChangeOrderStatus = <TError = ErrorType<ProblemDetail>,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof adminChangeOrderStatus>>, TError,AdminChangeOrderStatusMutationVariables, TContext>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof adminChangeOrderStatus>>,
        TError,
        AdminChangeOrderStatusMutationVariables,
        TContext
      > => {
      return useMutation(getAdminChangeOrderStatusMutationOptions(options), queryClient);
    }

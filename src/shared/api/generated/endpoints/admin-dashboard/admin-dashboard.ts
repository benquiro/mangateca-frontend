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
  AdminGetBestSellersReportParams,
  AdminGetSalesReportParams,
  BestSellersReportResponse,
  LowStockReportResponse,
  PendingOrdersReportResponse,
  ProblemDetail,
  SalesReportResponse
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

export const getAdminGetBestSellersReportUrl = (params?: AdminGetBestSellersReportParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/reports/best-sellers?${stringifiedParams}` : `/api/v1/admin/reports/best-sellers`
}

/**
 * Solo cuentan las líneas de órdenes que cuentan como venta en el rango (mismas reglas que ventas). Orden: unidades desc, monto desc, productId asc (FR-011). Título actual del catálogo o, si el producto ya no existe, el último título congelado en una venta. Período sin ventas => `items` vacío.
 * @summary Productos más vendidos (US3)
 */
export const adminGetBestSellersReport = async (params?: AdminGetBestSellersReportParams, options?: Parameters<typeof httpClient>[1]): Promise<BestSellersReportResponse> => {

  return httpClient<BestSellersReportResponse>(getAdminGetBestSellersReportUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminGetBestSellersReportQueryKey = (params?: AdminGetBestSellersReportParams,) => {
    return [
    `/api/v1/admin/reports/best-sellers`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminGetBestSellersReportQueryOptions = <TData = Awaited<ReturnType<typeof adminGetBestSellersReport>>, TError = ErrorType<ProblemDetail>>(params?: AdminGetBestSellersReportParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetBestSellersReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminGetBestSellersReportQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminGetBestSellersReport>>> = ({ signal }) => adminGetBestSellersReport(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminGetBestSellersReport>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminGetBestSellersReportQueryResult = NonNullable<Awaited<ReturnType<typeof adminGetBestSellersReport>>>
export type AdminGetBestSellersReportQueryError = ErrorType<ProblemDetail>


/**
 * Solo cuentan las líneas de órdenes que cuentan como venta en el rango (mismas reglas que ventas). Orden: unidades desc, monto desc, productId asc (FR-011). Título actual del catálogo o, si el producto ya no existe, el último título congelado en una venta. Período sin ventas => `items` vacío.
 * @summary Productos más vendidos (US3)
 */
export function useAdminGetBestSellersReport<TData = Awaited<ReturnType<typeof adminGetBestSellersReport>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  AdminGetBestSellersReportParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetBestSellersReport>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetBestSellersReport>>,
          TError,
          Awaited<ReturnType<typeof adminGetBestSellersReport>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Solo cuentan las líneas de órdenes que cuentan como venta en el rango (mismas reglas que ventas). Orden: unidades desc, monto desc, productId asc (FR-011). Título actual del catálogo o, si el producto ya no existe, el último título congelado en una venta. Período sin ventas => `items` vacío.
 * @summary Productos más vendidos (US3)
 */
export function useAdminGetBestSellersReport<TData = Awaited<ReturnType<typeof adminGetBestSellersReport>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminGetBestSellersReportParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetBestSellersReport>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetBestSellersReport>>,
          TError,
          Awaited<ReturnType<typeof adminGetBestSellersReport>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Solo cuentan las líneas de órdenes que cuentan como venta en el rango (mismas reglas que ventas). Orden: unidades desc, monto desc, productId asc (FR-011). Título actual del catálogo o, si el producto ya no existe, el último título congelado en una venta. Período sin ventas => `items` vacío.
 * @summary Productos más vendidos (US3)
 */
export function useAdminGetBestSellersReport<TData = Awaited<ReturnType<typeof adminGetBestSellersReport>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminGetBestSellersReportParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetBestSellersReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Solo cuentan las líneas de órdenes que cuentan como venta en el rango (mismas reglas que ventas). Orden: unidades desc, monto desc, productId asc (FR-011). Título actual del catálogo o, si el producto ya no existe, el último título congelado en una venta. Período sin ventas => `items` vacío.
 * @summary Productos más vendidos (US3)
 */
export function useAdminGetBestSellersReport<TData = Awaited<ReturnType<typeof adminGetBestSellersReport>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminGetBestSellersReportParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetBestSellersReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminGetBestSellersReportQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminGetLowStockReportUrl = () => {




  return `/api/v1/admin/reports/low-stock-products`
}

/**
 * Solo productos PUBLISHED. Stock bajo = cantidad <= umbral global (`threshold`); agotado = cantidad 0 (FR-013). Lista los 10 de menor cantidad, por cantidad asc y productId asc (FR-014). `totalUnits` suma las unidades en stock de esos mismos productos publicados.
 * @summary Productos con stock bajo (US4)
 */
export const adminGetLowStockReport = async ( options?: Parameters<typeof httpClient>[1]): Promise<LowStockReportResponse> => {

  return httpClient<LowStockReportResponse>(getAdminGetLowStockReportUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminGetLowStockReportQueryKey = () => {
    return [
    `/api/v1/admin/reports/low-stock-products`
    ] as const;
    }


export const getAdminGetLowStockReportQueryOptions = <TData = Awaited<ReturnType<typeof adminGetLowStockReport>>, TError = ErrorType<ProblemDetail>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetLowStockReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminGetLowStockReportQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminGetLowStockReport>>> = ({ signal }) => adminGetLowStockReport({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminGetLowStockReport>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminGetLowStockReportQueryResult = NonNullable<Awaited<ReturnType<typeof adminGetLowStockReport>>>
export type AdminGetLowStockReportQueryError = ErrorType<ProblemDetail>


/**
 * Solo productos PUBLISHED. Stock bajo = cantidad <= umbral global (`threshold`); agotado = cantidad 0 (FR-013). Lista los 10 de menor cantidad, por cantidad asc y productId asc (FR-014). `totalUnits` suma las unidades en stock de esos mismos productos publicados.
 * @summary Productos con stock bajo (US4)
 */
export function useAdminGetLowStockReport<TData = Awaited<ReturnType<typeof adminGetLowStockReport>>, TError = ErrorType<ProblemDetail>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetLowStockReport>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetLowStockReport>>,
          TError,
          Awaited<ReturnType<typeof adminGetLowStockReport>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Solo productos PUBLISHED. Stock bajo = cantidad <= umbral global (`threshold`); agotado = cantidad 0 (FR-013). Lista los 10 de menor cantidad, por cantidad asc y productId asc (FR-014). `totalUnits` suma las unidades en stock de esos mismos productos publicados.
 * @summary Productos con stock bajo (US4)
 */
export function useAdminGetLowStockReport<TData = Awaited<ReturnType<typeof adminGetLowStockReport>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetLowStockReport>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetLowStockReport>>,
          TError,
          Awaited<ReturnType<typeof adminGetLowStockReport>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Solo productos PUBLISHED. Stock bajo = cantidad <= umbral global (`threshold`); agotado = cantidad 0 (FR-013). Lista los 10 de menor cantidad, por cantidad asc y productId asc (FR-014). `totalUnits` suma las unidades en stock de esos mismos productos publicados.
 * @summary Productos con stock bajo (US4)
 */
export function useAdminGetLowStockReport<TData = Awaited<ReturnType<typeof adminGetLowStockReport>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetLowStockReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Solo productos PUBLISHED. Stock bajo = cantidad <= umbral global (`threshold`); agotado = cantidad 0 (FR-013). Lista los 10 de menor cantidad, por cantidad asc y productId asc (FR-014). `totalUnits` suma las unidades en stock de esos mismos productos publicados.
 * @summary Productos con stock bajo (US4)
 */
export function useAdminGetLowStockReport<TData = Awaited<ReturnType<typeof adminGetLowStockReport>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetLowStockReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminGetLowStockReportQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminGetPendingOrdersReportUrl = () => {




  return `/api/v1/admin/reports/pending-orders`
}

/**
 * Pendientes = PAID (esperan el despacho) y PENDING_PAYMENT (esperan el pago) (FR-015). Lista las 10 que más esperan, de la más antigua a la más reciente y, a igual instante, por id; `waitingSince` es la creación para PENDING_PAYMENT y el pago para PAID (FR-016).
 * @summary Órdenes pendientes (US2)
 */
export const adminGetPendingOrdersReport = async ( options?: Parameters<typeof httpClient>[1]): Promise<PendingOrdersReportResponse> => {

  return httpClient<PendingOrdersReportResponse>(getAdminGetPendingOrdersReportUrl(),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminGetPendingOrdersReportQueryKey = () => {
    return [
    `/api/v1/admin/reports/pending-orders`
    ] as const;
    }


export const getAdminGetPendingOrdersReportQueryOptions = <TData = Awaited<ReturnType<typeof adminGetPendingOrdersReport>>, TError = ErrorType<ProblemDetail>>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetPendingOrdersReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminGetPendingOrdersReportQueryKey();



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminGetPendingOrdersReport>>> = ({ signal }) => adminGetPendingOrdersReport({ signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminGetPendingOrdersReport>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminGetPendingOrdersReportQueryResult = NonNullable<Awaited<ReturnType<typeof adminGetPendingOrdersReport>>>
export type AdminGetPendingOrdersReportQueryError = ErrorType<ProblemDetail>


/**
 * Pendientes = PAID (esperan el despacho) y PENDING_PAYMENT (esperan el pago) (FR-015). Lista las 10 que más esperan, de la más antigua a la más reciente y, a igual instante, por id; `waitingSince` es la creación para PENDING_PAYMENT y el pago para PAID (FR-016).
 * @summary Órdenes pendientes (US2)
 */
export function useAdminGetPendingOrdersReport<TData = Awaited<ReturnType<typeof adminGetPendingOrdersReport>>, TError = ErrorType<ProblemDetail>>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetPendingOrdersReport>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetPendingOrdersReport>>,
          TError,
          Awaited<ReturnType<typeof adminGetPendingOrdersReport>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Pendientes = PAID (esperan el despacho) y PENDING_PAYMENT (esperan el pago) (FR-015). Lista las 10 que más esperan, de la más antigua a la más reciente y, a igual instante, por id; `waitingSince` es la creación para PENDING_PAYMENT y el pago para PAID (FR-016).
 * @summary Órdenes pendientes (US2)
 */
export function useAdminGetPendingOrdersReport<TData = Awaited<ReturnType<typeof adminGetPendingOrdersReport>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetPendingOrdersReport>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetPendingOrdersReport>>,
          TError,
          Awaited<ReturnType<typeof adminGetPendingOrdersReport>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Pendientes = PAID (esperan el despacho) y PENDING_PAYMENT (esperan el pago) (FR-015). Lista las 10 que más esperan, de la más antigua a la más reciente y, a igual instante, por id; `waitingSince` es la creación para PENDING_PAYMENT y el pago para PAID (FR-016).
 * @summary Órdenes pendientes (US2)
 */
export function useAdminGetPendingOrdersReport<TData = Awaited<ReturnType<typeof adminGetPendingOrdersReport>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetPendingOrdersReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Pendientes = PAID (esperan el despacho) y PENDING_PAYMENT (esperan el pago) (FR-015). Lista las 10 que más esperan, de la más antigua a la más reciente y, a igual instante, por id; `waitingSince` es la creación para PENDING_PAYMENT y el pago para PAID (FR-016).
 * @summary Órdenes pendientes (US2)
 */
export function useAdminGetPendingOrdersReport<TData = Awaited<ReturnType<typeof adminGetPendingOrdersReport>>, TError = ErrorType<ProblemDetail>>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetPendingOrdersReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminGetPendingOrdersReportQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}






export const getAdminGetSalesReportUrl = (params?: AdminGetSalesReportParams,) => {
  const normalizedParams = new URLSearchParams();

  Object.entries(params || {}).forEach(([key, value]) => {

    if (value !== undefined) {
      normalizedParams.append(key, value === null ? 'null' : String(value))
    }
  });

  const stringifiedParams = normalizedParams.toString();

  return stringifiedParams.length > 0 ? `/api/v1/admin/reports/sales?${stringifiedParams}` : `/api/v1/admin/reports/sales`
}

/**
 * Cuenta como venta una orden PAID, SHIPPED o DELIVERED, en el día de su paso a PAID (FR-004). Las órdenes pagadas y luego canceladas con reembolso no cuentan (FR-005). Devuelve todos los intervalos del rango, con 0 los que no tienen ventas (FR-008). Semanas de lunes a domingo; la primera y la última semana o mes se recortan al rango. El monto (`amount`, totales y ticket promedio) suma solo los productos con los precios congelados en la orden: no incluye el costo de envío.
 * @summary Ventas por período (US1)
 */
export const adminGetSalesReport = async (params?: AdminGetSalesReportParams, options?: Parameters<typeof httpClient>[1]): Promise<SalesReportResponse> => {

  return httpClient<SalesReportResponse>(getAdminGetSalesReportUrl(params),
  {
    ...options,
    method: 'GET'


  }
);}





export const getAdminGetSalesReportQueryKey = (params?: AdminGetSalesReportParams,) => {
    return [
    `/api/v1/admin/reports/sales`, ...(params ? [params] : [])
    ] as const;
    }


export const getAdminGetSalesReportQueryOptions = <TData = Awaited<ReturnType<typeof adminGetSalesReport>>, TError = ErrorType<ProblemDetail>>(params?: AdminGetSalesReportParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetSalesReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getAdminGetSalesReportQueryKey(params);



    const queryFn: QueryFunction<Awaited<ReturnType<typeof adminGetSalesReport>>> = ({ signal }) => adminGetSalesReport(params, { signal, ...requestOptions });





   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof adminGetSalesReport>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type AdminGetSalesReportQueryResult = NonNullable<Awaited<ReturnType<typeof adminGetSalesReport>>>
export type AdminGetSalesReportQueryError = ErrorType<ProblemDetail>


/**
 * Cuenta como venta una orden PAID, SHIPPED o DELIVERED, en el día de su paso a PAID (FR-004). Las órdenes pagadas y luego canceladas con reembolso no cuentan (FR-005). Devuelve todos los intervalos del rango, con 0 los que no tienen ventas (FR-008). Semanas de lunes a domingo; la primera y la última semana o mes se recortan al rango. El monto (`amount`, totales y ticket promedio) suma solo los productos con los precios congelados en la orden: no incluye el costo de envío.
 * @summary Ventas por período (US1)
 */
export function useAdminGetSalesReport<TData = Awaited<ReturnType<typeof adminGetSalesReport>>, TError = ErrorType<ProblemDetail>>(
 params: undefined |  AdminGetSalesReportParams, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetSalesReport>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetSalesReport>>,
          TError,
          Awaited<ReturnType<typeof adminGetSalesReport>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Cuenta como venta una orden PAID, SHIPPED o DELIVERED, en el día de su paso a PAID (FR-004). Las órdenes pagadas y luego canceladas con reembolso no cuentan (FR-005). Devuelve todos los intervalos del rango, con 0 los que no tienen ventas (FR-008). Semanas de lunes a domingo; la primera y la última semana o mes se recortan al rango. El monto (`amount`, totales y ticket promedio) suma solo los productos con los precios congelados en la orden: no incluye el costo de envío.
 * @summary Ventas por período (US1)
 */
export function useAdminGetSalesReport<TData = Awaited<ReturnType<typeof adminGetSalesReport>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminGetSalesReportParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetSalesReport>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof adminGetSalesReport>>,
          TError,
          Awaited<ReturnType<typeof adminGetSalesReport>>
        > , 'initialData'
      >, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Cuenta como venta una orden PAID, SHIPPED o DELIVERED, en el día de su paso a PAID (FR-004). Las órdenes pagadas y luego canceladas con reembolso no cuentan (FR-005). Devuelve todos los intervalos del rango, con 0 los que no tienen ventas (FR-008). Semanas de lunes a domingo; la primera y la última semana o mes se recortan al rango. El monto (`amount`, totales y ticket promedio) suma solo los productos con los precios congelados en la orden: no incluye el costo de envío.
 * @summary Ventas por período (US1)
 */
export function useAdminGetSalesReport<TData = Awaited<ReturnType<typeof adminGetSalesReport>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminGetSalesReportParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetSalesReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
/**
 * Cuenta como venta una orden PAID, SHIPPED o DELIVERED, en el día de su paso a PAID (FR-004). Las órdenes pagadas y luego canceladas con reembolso no cuentan (FR-005). Devuelve todos los intervalos del rango, con 0 los que no tienen ventas (FR-008). Semanas de lunes a domingo; la primera y la última semana o mes se recortan al rango. El monto (`amount`, totales y ticket promedio) suma solo los productos con los precios congelados en la orden: no incluye el costo de envío.
 * @summary Ventas por período (US1)
 */
export function useAdminGetSalesReport<TData = Awaited<ReturnType<typeof adminGetSalesReport>>, TError = ErrorType<ProblemDetail>>(
 params?: AdminGetSalesReportParams, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof adminGetSalesReport>>, TError, TData>>, request?: SecondParameter<typeof httpClient>}
 , queryClient?: QueryClient
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getAdminGetSalesReportQueryOptions(params,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  return withQueryKey(query, queryOptions.queryKey);
}







import {
  faker
} from '@faker-js/faker';

import {
  HttpResponse,
  http
} from 'msw';
import type {
  HttpResponseResolver,
  RequestHandlerOptions
} from 'msw';

import type {
  AdminUserDetailResponse,
  AdminUserRoleRequest,
  AdminUserStatusRequest,
  AdminUserSummaryResponse,
  PageResponseAdminUserResponse
} from '../../model';


export const getAdminListUsersResponseMock = (overrideResponse: Partial<Extract<PageResponseAdminUserResponse, object>> = {}): PageResponseAdminUserResponse => ({content: faker.helpers.arrayElement([Array.from({ length: faker.number.int({min: 1, max: 10}) }, (_, i) => i + 1).map(() => ({createdAt: faker.date.past().toISOString().slice(0, 19) + 'Z', displayName: faker.string.alpha({length: {min: 10, max: 20}}), email: faker.internet.email(), id: faker.string.uuid(), role: faker.helpers.arrayElement(['CUSTOMER','ADMIN'] as const), status: faker.helpers.arrayElement(['ENABLED','BLOCKED'] as const), temporarilyLocked: faker.datatype.boolean()})), undefined]), page: faker.helpers.arrayElement([{number: faker.helpers.arrayElement([faker.number.int(), undefined]), size: faker.helpers.arrayElement([faker.number.int(), undefined]), totalElements: faker.helpers.arrayElement([faker.number.int(), undefined]), totalPages: faker.helpers.arrayElement([faker.number.int(), undefined])}, undefined]), ...overrideResponse})

export const getAdminUsersSummaryResponseMock = (overrideResponse: Partial<Extract<AdminUserSummaryResponse, object>> = {}): AdminUserSummaryResponse => ({adminCount: faker.number.int(), totalAccounts: faker.number.int(), ...overrideResponse})

export const getAdminGetUserResponseMock = (overrideResponse: Partial<Extract<AdminUserDetailResponse, object>> = {}): AdminUserDetailResponse => ({createdAt: faker.date.past().toISOString().slice(0, 19) + 'Z', displayName: faker.string.alpha({length: {min: 10, max: 20}}), email: faker.internet.email(), id: faker.string.uuid(), orderCount: faker.number.int(), reviewCount: faker.number.int(), role: faker.helpers.arrayElement(['CUSTOMER','ADMIN'] as const), status: faker.helpers.arrayElement(['ENABLED','BLOCKED'] as const), temporarilyLocked: faker.datatype.boolean(), updatedAt: faker.date.past().toISOString().slice(0, 19) + 'Z', ...overrideResponse})

export const getAdminChangeUserRoleResponseMock = (overrideResponse: Partial<Extract<AdminUserDetailResponse, object>> = {}): AdminUserDetailResponse => ({createdAt: faker.date.past().toISOString().slice(0, 19) + 'Z', displayName: faker.string.alpha({length: {min: 10, max: 20}}), email: faker.internet.email(), id: faker.string.uuid(), orderCount: faker.number.int(), reviewCount: faker.number.int(), role: faker.helpers.arrayElement(['CUSTOMER','ADMIN'] as const), status: faker.helpers.arrayElement(['ENABLED','BLOCKED'] as const), temporarilyLocked: faker.datatype.boolean(), updatedAt: faker.date.past().toISOString().slice(0, 19) + 'Z', ...overrideResponse})

export const getAdminChangeUserStatusResponseMock = (overrideResponse: Partial<Extract<AdminUserDetailResponse, object>> = {}): AdminUserDetailResponse => ({createdAt: faker.date.past().toISOString().slice(0, 19) + 'Z', displayName: faker.string.alpha({length: {min: 10, max: 20}}), email: faker.internet.email(), id: faker.string.uuid(), orderCount: faker.number.int(), reviewCount: faker.number.int(), role: faker.helpers.arrayElement(['CUSTOMER','ADMIN'] as const), status: faker.helpers.arrayElement(['ENABLED','BLOCKED'] as const), temporarilyLocked: faker.datatype.boolean(), updatedAt: faker.date.past().toISOString().slice(0, 19) + 'Z', ...overrideResponse})


export const getAdminListUsersMockHandler = (overrideResponse?: PageResponseAdminUserResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<PageResponseAdminUserResponse> | PageResponseAdminUserResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/users', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminListUsersResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminUsersSummaryMockHandler = (overrideResponse?: AdminUserSummaryResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<AdminUserSummaryResponse> | AdminUserSummaryResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/admin/users/summary', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminUsersSummaryResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminGetUserMockHandler = (overrideResponse?: AdminUserDetailResponse | ((info: Parameters<HttpResponseResolver<{ userId: string }>>[0]) => Promise<AdminUserDetailResponse> | AdminUserDetailResponse), options?: RequestHandlerOptions) => {
  return http.get<{ userId: string }>('*/api/v1/admin/users/:userId', async (info: Parameters<HttpResponseResolver<{ userId: string }>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminGetUserResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminChangeUserRoleMockHandler = (overrideResponse?: AdminUserDetailResponse | ((info: Parameters<HttpResponseResolver<{ userId: string }, AdminUserRoleRequest>>[0]) => Promise<AdminUserDetailResponse> | AdminUserDetailResponse), options?: RequestHandlerOptions) => {
  return http.put<{ userId: string }, AdminUserRoleRequest>('*/api/v1/admin/users/:userId/role', async (info: Parameters<HttpResponseResolver<{ userId: string }, AdminUserRoleRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminChangeUserRoleResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}

export const getAdminChangeUserStatusMockHandler = (overrideResponse?: AdminUserDetailResponse | ((info: Parameters<HttpResponseResolver<{ userId: string }, AdminUserStatusRequest>>[0]) => Promise<AdminUserDetailResponse> | AdminUserDetailResponse), options?: RequestHandlerOptions) => {
  return http.put<{ userId: string }, AdminUserStatusRequest>('*/api/v1/admin/users/:userId/status', async (info: Parameters<HttpResponseResolver<{ userId: string }, AdminUserStatusRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getAdminChangeUserStatusResponseMock(),
      { status: 200, headers: { 'Content-Type': 'application/problem+json' }
      })
  }, options)
}
export const getAdminUsersMock = () => [
  getAdminListUsersMockHandler(),
  getAdminUsersSummaryMockHandler(),
  getAdminGetUserMockHandler(),
  getAdminChangeUserRoleMockHandler(),
  getAdminChangeUserStatusMockHandler()
]

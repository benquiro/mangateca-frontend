import {
  faker
} from '@faker-js/faker';

import {
  HttpResponse,
  http
} from 'msw';
import type {
  HttpResponseResolver,
  PathParams,
  RequestHandlerOptions
} from 'msw';

import type {
  LoginRequest,
  PasswordRecoveryRequest,
  PasswordResetRequest,
  RegisterRequest,
  TokenResponse,
  UserResponse
} from '../../model';


export const getLoginResponseMock = (overrideResponse: Partial<Extract<TokenResponse, object>> = {}): TokenResponse => ({access_token: faker.string.alpha({length: {min: 10, max: 20}}), expires_in: faker.number.int(), token_type: faker.helpers.arrayElement(['Bearer'] as const), ...overrideResponse})

export const getMeResponseMock = (overrideResponse: Partial<Extract<UserResponse, object>> = {}): UserResponse => ({displayName: faker.string.alpha({length: {min: 10, max: 20}}), email: faker.internet.email(), id: faker.string.uuid(), role: faker.helpers.arrayElement(['CUSTOMER','ADMIN'] as const), ...overrideResponse})

export const getRefreshResponseMock = (overrideResponse: Partial<Extract<TokenResponse, object>> = {}): TokenResponse => ({access_token: faker.string.alpha({length: {min: 10, max: 20}}), expires_in: faker.number.int(), token_type: faker.helpers.arrayElement(['Bearer'] as const), ...overrideResponse})

export const getRegisterResponseMock = (overrideResponse: Partial<Extract<UserResponse, object>> = {}): UserResponse => ({displayName: faker.string.alpha({length: {min: 10, max: 20}}), email: faker.internet.email(), id: faker.string.uuid(), role: faker.helpers.arrayElement(['CUSTOMER','ADMIN'] as const), ...overrideResponse})


export const getLoginMockHandler = (overrideResponse?: TokenResponse | ((info: Parameters<HttpResponseResolver<PathParams, LoginRequest>>[0]) => Promise<TokenResponse> | TokenResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, LoginRequest>('*/api/v1/auth/login', async (info: Parameters<HttpResponseResolver<PathParams, LoginRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getLoginResponseMock(),
      { status: 200
      })
  }, options)
}

export const getLogoutMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.post('*/api/v1/auth/logout', async (info: Parameters<HttpResponseResolver>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getMeMockHandler = (overrideResponse?: UserResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<UserResponse> | UserResponse), options?: RequestHandlerOptions) => {
  return http.get('*/api/v1/auth/me', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getMeResponseMock(),
      { status: 200
      })
  }, options)
}

export const getRequestPasswordRecoveryMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<PathParams, PasswordRecoveryRequest>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.post<PathParams, PasswordRecoveryRequest>('*/api/v1/auth/password-recovery-requests', async (info: Parameters<HttpResponseResolver<PathParams, PasswordRecoveryRequest>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 202
      })
  }, options)
}

export const getResetPasswordMockHandler = (overrideResponse?: void | ((info: Parameters<HttpResponseResolver<PathParams, PasswordResetRequest>>[0]) => Promise<void> | void), options?: RequestHandlerOptions) => {
  return http.post<PathParams, PasswordResetRequest>('*/api/v1/auth/password-resets', async (info: Parameters<HttpResponseResolver<PathParams, PasswordResetRequest>>[0]) => {
  if (typeof overrideResponse === 'function') {await overrideResponse(info); }

    return new HttpResponse(null,
      { status: 204
      })
  }, options)
}

export const getRefreshMockHandler = (overrideResponse?: TokenResponse | ((info: Parameters<HttpResponseResolver>[0]) => Promise<TokenResponse> | TokenResponse), options?: RequestHandlerOptions) => {
  return http.post('*/api/v1/auth/refresh', async (info: Parameters<HttpResponseResolver>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getRefreshResponseMock(),
      { status: 200
      })
  }, options)
}

export const getRegisterMockHandler = (overrideResponse?: UserResponse | ((info: Parameters<HttpResponseResolver<PathParams, RegisterRequest>>[0]) => Promise<UserResponse> | UserResponse), options?: RequestHandlerOptions) => {
  return http.post<PathParams, RegisterRequest>('*/api/v1/auth/register', async (info: Parameters<HttpResponseResolver<PathParams, RegisterRequest>>[0]) => {


    return HttpResponse.json(overrideResponse !== undefined
    ? (typeof overrideResponse === "function" ? await overrideResponse(info) : overrideResponse)
    : getRegisterResponseMock(),
      { status: 201
      })
  }, options)
}
export const getAuthMock = () => [
  getLoginMockHandler(),
  getLogoutMockHandler(),
  getMeMockHandler(),
  getRequestPasswordRecoveryMockHandler(),
  getResetPasswordMockHandler(),
  getRefreshMockHandler(),
  getRegisterMockHandler()
]

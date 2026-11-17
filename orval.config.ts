import { defineConfig } from 'orval'

export default defineConfig({
  mangateca: {
    input: './api/openapi.json',
    output: {
      mode: 'tags-split',
      target: './src/shared/api/generated/endpoints',
      schemas: './src/shared/api/generated/model',
      client: 'react-query',
      httpClient: 'fetch',
      clean: true,
      mock: {
        indexMockFiles: true,
        generators: [{ type: 'msw', delay: false }],
      },
      override: {
        header: false,
        mutator: { path: './src/shared/api/http-client.ts', name: 'httpClient' },
        // Hooks return the response body; errors are thrown by the mutator as ApiError.
        fetch: { includeHttpResponseReturnType: false },
      },
    },
  },
})

# Mangateca frontend

Mangateca storefront and admin. Vite + React + TypeScript, Tailwind v4, shadcn/ui, TanStack Query.

Specification, design guide and delivery plan live in a local `docs/` folder that is not versioned.

## Requirements

- Node 26 (`.nvmrc`) and npm
- Local backend (`make up` in `mangateca-backend`) listening on `http://localhost:8080`

## Scripts

| Script                            | What it does                                                                     |
| --------------------------------- | -------------------------------------------------------------------------------- |
| `npm run dev`                     | Dev server at `http://localhost:5173`; `/api` is proxied to the backend          |
| `npm run build`                   | Type-check and build to `dist/`                                                  |
| `npm run test`                    | Vitest (jsdom, Testing Library, MSW)                                             |
| `npm run lint` / `npm run format` | ESLint / Prettier                                                                |
| `npm run api:generate`            | Regenerate the API client in `src/shared/api/generated/` from `api/openapi.json` |

## Deploy to AWS

`.github/workflows/deploy-aws.yml` builds the app and publishes it to the private S3 bucket behind the CloudFront distribution that also serves the API (same origin, so the refresh cookie works). It runs on `v*` tags or by hand (`gh workflow run deploy-aws.yml --ref main`) in the `aws-demo` environment, which only accepts `main` and `v*` tags and holds the variable `AWS_DEPLOY_ROLE_ARN`. The role, bucket and distribution are created by `mangateca-backend/infra/terraform`; see `infra/README.md` there.

Rules the app must keep: no `VITE_API_BASE_URL` (relative `/api/...` calls), no CORS, no custom CloudFront error pages, and any new public file extension has to be added to the SPA rewrite function in `infra/terraform/stacks/platform/edge.tf` of the backend.

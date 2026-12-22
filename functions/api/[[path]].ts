import worker, { type Env } from '../../worker/index'

// Cloudflare Pages Function catch-all: every /api/* request on the site's own
// origin is handled by the edge worker, so no CORS or custom domain is needed.
export const onRequest: PagesFunction<Env> = (context) =>
  worker.fetch(context.request, context.env, context as unknown as ExecutionContext)

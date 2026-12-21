/**
 * Shared fetch helper for edge (/api/*) tools.
 *
 * The worker always answers JSON — either the payload or `{ error: string }`.
 * This wrapper turns both success and failure into one predictable flow:
 *   - `requestJson<T>` resolves with the parsed payload
 *   - failures throw `ApiError` with a user-presentable message
 */

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

const FRIENDLY_STATUS: Record<number, string> = {
  400: 'Bad request — check the input.',
  404: 'Endpoint not found.',
  405: 'Method not allowed.',
  413: 'Payload too large.',
  429: 'Too many requests — slow down and retry.',
  500: 'Edge error — please try again.',
  502: 'Upstream service unavailable.',
  508: 'Redirect loop detected.',
}

export async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(url, { cache: 'no-store', ...init })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, 'Network error — check your connection and try again.')
  }

  let payload: unknown = null
  try {
    payload = await response.json()
  } catch {
    // fall through: non-JSON body handled below
  }

  if (!response.ok) {
    const serverMessage =
      payload !== null && typeof payload === 'object' && !Array.isArray(payload) && 'error' in payload
        ? String((payload as { error: unknown }).error)
        : undefined
    throw new ApiError(response.status, serverMessage ?? FRIENDLY_STATUS[response.status] ?? response.statusText)
  }
  if (payload === null) throw new ApiError(response.status, 'The server returned an unreadable response.')
  return payload as T
}

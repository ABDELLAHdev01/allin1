/**
 * Shared <video> helpers for the client-side video tools. Blob-URL sources are
 * same-origin, so frames drawn from these elements are never canvas-tainted.
 */

/** Resolves once duration and dimensions are known; rejects on decode failure or stall. */
export function waitForVideoMetadata(video: HTMLVideoElement, timeoutMs = 20_000): Promise<void> {
  if (video.readyState >= HTMLMediaElement.HAVE_METADATA) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const finish = (error?: Error): void => {
      window.clearTimeout(timer)
      video.removeEventListener('loadedmetadata', onReady)
      video.removeEventListener('error', onError)
      if (error === undefined) resolve()
      else reject(error)
    }
    const onReady = (): void => finish()
    const onError = (): void => finish(new Error('video could not be decoded'))
    const timer = window.setTimeout(() => finish(new Error('video metadata timed out')), timeoutMs)
    video.addEventListener('loadedmetadata', onReady)
    video.addEventListener('error', onError)
  })
}

/**
 * Seeks to `time` in seconds and resolves once the target frame is ready to
 * draw. Seeking to the current position fires no `seeked` event, so that case
 * resolves immediately.
 */
export function seekVideo(video: HTMLVideoElement, time: number, timeoutMs = 15_000): Promise<void> {
  if (Math.abs(video.currentTime - time) < 0.001) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const finish = (error?: Error): void => {
      window.clearTimeout(timer)
      video.removeEventListener('seeked', onSeeked)
      video.removeEventListener('error', onError)
      if (error === undefined) resolve()
      else reject(error)
    }
    const onSeeked = (): void => finish()
    const onError = (): void => finish(new Error('video could not be decoded'))
    const timer = window.setTimeout(() => finish(new Error('video seek timed out')), timeoutMs)
    video.addEventListener('seeked', onSeeked)
    video.addEventListener('error', onError)
    video.currentTime = time
  })
}

/** Resolves after the next paint, giving the decoder a beat to present the seeked frame. */
export function waitForNextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve())
  })
}

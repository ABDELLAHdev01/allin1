/**
 * Shared MediaRecorder engine for the video tools (video-compressor,
 * mute-video, video-trimmer): loads the file into a muted <video> element,
 * draws it into an offscreen canvas, captures canvas + optional audio as a
 * MediaStream and re-encodes it with MediaRecorder to WebM — entirely
 * client-side.
 */

const WEBM_MIME = 'video/webm;codecs=vp8'
const WEBM_FALLBACK_MIME = 'video/webm'

export interface RecordJob {
  file: File
  /** Cap the canvas at this many pixels on its shorter side; undefined keeps the source size. */
  maxDimension?: number
  /** Target video bitrate in bits per second; undefined uses the browser default. */
  videoBitsPerSecond?: number
  /** Include the source audio track in the recording (never added when false). */
  keepAudio?: boolean
  /** Seconds to seek to before recording starts. */
  startAt?: number
  /** Seconds at which recording stops; undefined records until the video ends. */
  endAt?: number
  /** Called while recording with progress from 0 to 1 across the recorded span. */
  onProgress?: (fraction: number) => void
}

export interface RecordResult {
  blob: Blob
  mimeType: string
}

interface AttachedAudio {
  tracks: MediaStreamTrack[]
  dispose: () => void
}

function pickMimeType(): string | null {
  if (typeof MediaRecorder === 'undefined') return null
  if (MediaRecorder.isTypeSupported(WEBM_MIME)) return WEBM_MIME
  if (MediaRecorder.isTypeSupported(WEBM_FALLBACK_MIME)) return WEBM_FALLBACK_MIME
  return null
}

/** Resolves on `type`; rejects if the media `error` event fires first. */
function waitEvent(target: EventTarget, type: string): Promise<void> {
  return new Promise((resolve, reject) => {
    function cleanup(): void {
      target.removeEventListener(type, onSuccess)
      target.removeEventListener('error', onError)
    }
    function onSuccess(): void {
      cleanup()
      resolve()
    }
    function onError(): void {
      cleanup()
      reject(new Error('video-error'))
    }
    target.addEventListener(type, onSuccess, { once: true })
    target.addEventListener('error', onError, { once: true })
  })
}

/**
 * Taps the element's audio into an AudioContext routed only to a stream
 * destination, so the recording gets real audio while nothing reaches the
 * speakers. Returns null when audio cannot be captured.
 */
async function attachAudio(video: HTMLVideoElement): Promise<AttachedAudio | null> {
  try {
    const context = new AudioContext()
    try {
      if (context.state === 'suspended') await context.resume()
      const source = context.createMediaElementSource(video)
      const destination = context.createMediaStreamDestination()
      source.connect(destination)
      // The element's output is re-routed into the graph, so it can play unmuted silently.
      video.muted = false
      return {
        tracks: destination.stream.getAudioTracks(),
        dispose: () => {
          void context.close().catch(() => undefined)
        },
      }
    } catch {
      void context.close().catch(() => undefined)
      video.muted = true
      return null
    }
  } catch {
    video.muted = true
    return null
  }
}

function evenPixels(value: number): number {
  return Math.max(2, Math.round(value / 2) * 2)
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

/** Reads a video's duration in seconds; NaN when the browser cannot determine it. */
export async function readVideoDuration(file: File): Promise<number> {
  const url = URL.createObjectURL(file)
  const video = document.createElement('video')
  video.preload = 'metadata'
  video.muted = true
  video.src = url
  try {
    await waitEvent(video, 'loadedmetadata')
    return Number.isFinite(video.duration) ? video.duration : Number.NaN
  } finally {
    video.removeAttribute('src')
    URL.revokeObjectURL(url)
  }
}

/** Friendly copy for the failure codes the engine throws. */
export function describeVideoError(error: unknown): string {
  if (error instanceof Error) {
    switch (error.message) {
      case 'recorder-unsupported':
        return 'This browser cannot record WebM video — try Chrome, Edge or Firefox.'
      case 'no-video-track':
        return 'That file has no video track — drop a video file instead.'
      case 'canvas-unavailable':
        return 'Canvas capture is unavailable in this browser.'
      case 'video-error':
        return 'That video could not be decoded — try MP4, WebM or MOV.'
    }
  }
  return 'Recording failed — try a different video.'
}

/**
 * Re-encodes a video file to WebM by playing it through a canvas and recording
 * the canvas stream (plus the audio track when requested) with MediaRecorder.
 */
export async function recordVideoToWebm(job: RecordJob): Promise<RecordResult> {
  const mimeType = pickMimeType()
  if (mimeType === null) throw new Error('recorder-unsupported')

  const url = URL.createObjectURL(job.file)
  const video = document.createElement('video')
  video.preload = 'auto'
  video.muted = true
  video.playsInline = true
  video.src = url

  let frame = 0
  let stream: MediaStream | null = null
  let audio: AttachedAudio | null = null

  try {
    await waitEvent(video, 'loadeddata')
    const sourceWidth = video.videoWidth
    const sourceHeight = video.videoHeight
    if (sourceWidth === 0 || sourceHeight === 0) throw new Error('no-video-track')

    const duration = Number.isFinite(video.duration) ? video.duration : Number.POSITIVE_INFINITY
    let origin = job.startAt === undefined ? 0 : Math.max(0, job.startAt)
    if (Number.isFinite(duration) && origin > 0) origin = Math.min(origin, Math.max(0, duration - 0.05))
    if (origin > 0) {
      video.currentTime = origin
      await waitEvent(video, 'seeked')
    }
    const stopAt = job.endAt ?? duration
    const span = Math.max(0.01, stopAt - origin)

    const scale = job.maxDimension === undefined ? 1 : Math.min(1, job.maxDimension / Math.min(sourceWidth, sourceHeight))
    const canvas = document.createElement('canvas')
    canvas.width = evenPixels(sourceWidth * scale)
    canvas.height = evenPixels(sourceHeight * scale)
    const context = canvas.getContext('2d')
    if (context === null) throw new Error('canvas-unavailable')
    // Prime the stream with a real frame so it never starts on a blank canvas.
    context.drawImage(video, 0, 0, canvas.width, canvas.height)

    stream = canvas.captureStream(30)
    if (job.keepAudio === true) {
      audio = await attachAudio(video)
      if (audio !== null) for (const track of audio.tracks) stream.addTrack(track)
    }

    const options: MediaRecorderOptions = { mimeType }
    if (job.videoBitsPerSecond !== undefined) options.videoBitsPerSecond = job.videoBitsPerSecond
    const recorder = new MediaRecorder(stream, options)
    const chunks: Blob[] = []
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) chunks.push(event.data)
    }

    try {
      await video.play()
    } catch {
      // Playback with sound can be blocked: mute, drop the audio track and retry.
      video.muted = true
      if (audio !== null) for (const track of audio.tracks) stream.removeTrack(track)
      await video.play()
    }
    recorder.start(1000)

    const failure = decodeFailure(video)
    // Attach a handler so a late decode error can never surface as unhandled.
    void failure.catch(() => undefined)
    await Promise.race([
      new Promise<void>((resolve) => {
        const draw = (): void => {
          context.drawImage(video, 0, 0, canvas.width, canvas.height)
          job.onProgress?.(clamp01((video.currentTime - origin) / span))
          if (video.ended || video.currentTime >= stopAt) {
            resolve()
            return
          }
          frame = requestAnimationFrame(draw)
        }
        frame = requestAnimationFrame(draw)
      }),
      failure,
    ])

    video.pause()
    if (recorder.state !== 'inactive') {
      await new Promise<void>((resolve) => {
        recorder.addEventListener('stop', () => resolve(), { once: true })
        recorder.stop()
      })
    }
    const type = recorder.mimeType || mimeType
    return { blob: new Blob(chunks, { type }), mimeType: type }
  } finally {
    cancelAnimationFrame(frame)
    video.pause()
    audio?.dispose()
    stream?.getTracks().forEach((track) => track.stop())
    video.removeAttribute('src')
    URL.revokeObjectURL(url)
  }
}

/** Rejects once the video element raises a decode error mid-recording. */
function decodeFailure(video: HTMLVideoElement): Promise<never> {
  return new Promise((_, reject) => {
    video.addEventListener('error', () => reject(new Error('video-error')), { once: true })
  })
}

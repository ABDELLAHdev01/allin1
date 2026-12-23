import { Mp3Encoder } from '@breezystack/lamejs'

const WAV_MIME = 'audio/wav'
const MP3_MIME = 'audio/mpeg'
const WAV_HEADER_BYTES = 44
const MP3_BLOCK_FRAMES = 1152
/** Yield to the event loop every this many LAME blocks so long encodes keep the tab responsive. */
const MP3_YIELD_EVERY = 64

export const MP3_BITRATES = [128, 192, 320] as const
export type Mp3Bitrate = (typeof MP3_BITRATES)[number]

function writeAscii(view: DataView, offset: number, text: string): void {
  for (let index = 0; index < text.length; index += 1) view.setUint8(offset + index, text.charCodeAt(index))
}

function pcm16Sample(sample: number): number {
  const clamped = sample < -1 ? -1 : sample > 1 ? 1 : sample
  return Math.round(clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff)
}

function pcm16Block(data: Float32Array, start: number, end: number): Int16Array {
  const block = new Int16Array(end - start)
  for (let index = start; index < end; index += 1) block[index - start] = pcm16Sample(data[index])
  return block
}

/** 16-bit PCM RIFF/WAVE encoder. `startFrame`/`endFrame` are integer sample offsets (for trimming). */
export function encodeWav(buffer: AudioBuffer, startFrame = 0, endFrame = buffer.length): Blob {
  const channels = Math.max(1, buffer.numberOfChannels)
  const from = Math.min(Math.max(0, startFrame), buffer.length)
  const to = Math.min(Math.max(from, endFrame), buffer.length)
  const frames = to - from
  const blockAlign = channels * 2
  const dataBytes = frames * blockAlign
  const bytes = new ArrayBuffer(WAV_HEADER_BYTES + dataBytes)
  const view = new DataView(bytes)
  writeAscii(view, 0, 'RIFF')
  view.setUint32(4, WAV_HEADER_BYTES - 8 + dataBytes, true)
  writeAscii(view, 8, 'WAVE')
  writeAscii(view, 12, 'fmt ')
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, channels, true)
  view.setUint32(24, buffer.sampleRate, true)
  view.setUint32(28, buffer.sampleRate * blockAlign, true)
  view.setUint16(32, blockAlign, true)
  view.setUint16(34, 16, true)
  writeAscii(view, 36, 'data')
  view.setUint32(40, dataBytes, true)
  const samples = new Int16Array(bytes, WAV_HEADER_BYTES, frames * channels)
  let cursor = 0
  for (let frame = 0; frame < frames; frame += 1) {
    for (let channel = 0; channel < channels; channel += 1) {
      samples[cursor] = pcm16Sample(buffer.getChannelData(channel)[from + frame])
      cursor += 1
    }
  }
  return new Blob([bytes], { type: WAV_MIME })
}

/** MP3 encoder via lamejs; sources with more than two channels use the first two. */
export async function encodeMp3(buffer: AudioBuffer, kbps: Mp3Bitrate): Promise<Blob> {
  const channels = Math.min(2, buffer.numberOfChannels)
  const encoder = new Mp3Encoder(channels, buffer.sampleRate, kbps)
  const left = buffer.getChannelData(0)
  const right = channels === 2 ? buffer.getChannelData(1) : null
  const chunks: BlobPart[] = []
  let blocks = 0
  for (let start = 0; start < buffer.length; start += MP3_BLOCK_FRAMES) {
    const end = Math.min(buffer.length, start + MP3_BLOCK_FRAMES)
    const leftBlock = pcm16Block(left, start, end)
    const chunk = right === null ? encoder.encodeBuffer(leftBlock) : encoder.encodeBuffer(leftBlock, pcm16Block(right, start, end))
    if (chunk.length > 0) chunks.push(new Uint8Array(chunk))
    blocks += 1
    if (blocks % MP3_YIELD_EVERY === 0) await new Promise<void>((resolve) => { window.setTimeout(resolve, 0) })
  }
  const tail = encoder.flush()
  if (tail.length > 0) chunks.push(new Uint8Array(tail))
  return new Blob(chunks, { type: MP3_MIME })
}

/** Decode any browser-supported audio or video container. Call from a user-gesture handler; the context is closed afterwards. */
export async function decodeAudioFile(file: File): Promise<AudioBuffer> {
  if (typeof AudioContext === 'undefined') throw new Error('This browser does not support the Web Audio API.')
  const context = new AudioContext()
  try {
    await context.resume().catch(() => undefined)
    return await context.decodeAudioData(await file.arrayBuffer())
  } finally {
    await context.close().catch(() => undefined)
  }
}

/** 83.4567 → "1:23.5" (minutes:seconds.tenths). */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00.0'
  const whole = Math.floor(seconds)
  const tenths = Math.min(9, Math.floor((seconds - whole) * 10))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}.${tenths}`
}

/** "song.mp3" → "MP3"; falls back to the MIME subtype, then "AUDIO". */
export function sourceFormatLabel(file: File): string {
  const match = /\.([a-z0-9]{1,5})$/i.exec(file.name)
  if (match !== null) return match[1].toUpperCase()
  const subtype = file.type.split('/')[1] ?? ''
  return subtype !== '' ? subtype.toUpperCase() : 'AUDIO'
}

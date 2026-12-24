/** Minimal typing for the gifenc GIF encoder (ships untyped). */
declare module 'gifenc' {
  export interface GIFEncoderOptions {
    auto?: boolean
    initialCapacity?: number
  }
  export interface GIFQuantizeOptions {
    format?: 'rgb565' | 'rgb444' | 'rgba4444'
    oneBitAlpha?: boolean
    clearAlpha?: boolean
    clearColor?: number
  }
  export interface GIFWriteFrameOptions {
    palette?: number[] | Uint8Array
    delay?: number
    repeat?: number
    transparent?: boolean
    first?: boolean
    dispose?: number
  }
  export interface GifEncoder {
    writeFrame(index: Uint8Array, width: number, height: number, options?: GIFWriteFrameOptions): void
    finish(): void
    bytes(): Uint8Array<ArrayBuffer>
    bytesView(): Uint8Array
    reset(): void
  }
  export function GIFEncoder(options?: GIFEncoderOptions): GifEncoder
  export function quantize(
    rgba: Uint8Array | Uint8ClampedArray,
    maxColors: number,
    options?: GIFQuantizeOptions,
  ): number[]
  export function applyPalette(
    rgba: Uint8Array | Uint8ClampedArray,
    palette: number[] | Uint8Array,
    format?: string,
  ): Uint8Array
}

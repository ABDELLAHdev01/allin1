/**
 * Minimal ambient typing for the native BarcodeDetector API (Chrome/Edge; absent
 * from the TypeScript DOM lib and from Firefox/Safari). Guard every use with
 * `typeof BarcodeDetector !== 'undefined'` — the type says it exists, the runtime may not.
 */
interface BarcodeDetectorOptions {
  formats?: string[]
}

interface DetectedBarcode {
  readonly rawValue: string
  readonly format: string
}

declare class BarcodeDetector {
  constructor(options?: BarcodeDetectorOptions)
  /** Narrowed to the source kinds this repo passes (canvas-drawn images); the real API takes any ImageBitmapSource. */
  detect(source: HTMLCanvasElement | HTMLImageElement | ImageBitmap | ImageData | Blob): Promise<DetectedBarcode[]>
}

interface Window {
  BarcodeDetector?: typeof BarcodeDetector
}

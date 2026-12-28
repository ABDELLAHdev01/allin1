export const STARTER_CODE = [
  'total = sum(range(1, 101))',
  'print(f"Sum 1..100 = {total}")',
  'print("Python runs locally in your browser.")',
].join('\n')

const PYODIDE_VERSION = '0.26.4'
export const PYODIDE_BASE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`

/** Shown when blob/module Web Workers are unavailable. */
export const PY_SANDBOX_UNSUPPORTED =
  'This browser cannot host the Python sandbox — it needs support for blob URLs and module Web Workers. Try a current version of Chrome, Edge, Firefox or Safari.'

export type PyRuntimeEvent =
  | { type: 'ready' }
  | { type: 'log'; text: string }
  | { type: 'error'; message: string }
  | { type: 'done' }

export function isPyRuntimeEvent(data: unknown): data is PyRuntimeEvent {
  if (typeof data !== 'object' || data === null) return false
  const record = data as { type?: unknown; text?: unknown; message?: unknown }
  if (record.type === 'ready' || record.type === 'done') return true
  if (record.type === 'log') return typeof record.text === 'string'
  if (record.type === 'error') return typeof record.message === 'string'
  return false
}

/*
 * Module worker loaded from a blob URL so the Pyodide runtime never touches the
 * main thread. The first load imports the runtime from the CDN; every run after
 * that executes Python locally via WebAssembly. The outer worker payload is a
 * JS string, so identifiers inside are untyped by construction.
 */
export const PY_WORKER_SOURCE = `import(${JSON.stringify(`${PYODIDE_BASE_URL}pyodide.mjs`)}).then(async function (pyodideModule) {
  var py = await pyodideModule.loadPyodide({ indexURL: ${JSON.stringify(PYODIDE_BASE_URL)} })
  self.postMessage({ type: "ready" })
  self.onmessage = function (event) {
    var payload = event.data
    var code = payload && typeof payload === "object" && typeof payload.code === "string" ? payload.code : ""
    if (code === "") {
      self.postMessage({ type: "error", message: "Nothing to run — the snippet was empty." })
      self.postMessage({ type: "done" })
      return
    }
    var writeLine = function (text) { self.postMessage({ type: "log", text: String(text) }) }
    py.setStdout({ batched: writeLine })
    py.setStderr({ batched: writeLine })
    py.runPythonAsync(code).then(function (result) {
      if (result !== undefined && result !== null) writeLine(String(result))
      self.postMessage({ type: "done" })
    }).catch(function (runError) {
      self.postMessage({ type: "error", message: String((runError && runError.message) || runError) })
      self.postMessage({ type: "done" })
    })
  }
}).catch(function (loadError) {
  self.postMessage({ type: "error", message: "Could not load the Python runtime — check your connection. " + String((loadError && loadError.message) || loadError) })
})`

let runtimeWorker: Worker | null = null
let runtimeReady = false

export function isRuntimeReady(): boolean {
  return runtimeReady
}

export function noteRuntimeReady(): void {
  runtimeReady = true
}

export function acquireRuntimeWorker(): Worker | null {
  if (typeof Worker === 'undefined') return null
  if (runtimeWorker !== null) return runtimeWorker
  try {
    const blob = new Blob([PY_WORKER_SOURCE], { type: 'text/javascript' })
    const url = URL.createObjectURL(blob)
    const worker = new Worker(url, { type: 'module' })
    URL.revokeObjectURL(url)
    runtimeWorker = worker
    runtimeReady = false
    return worker
  } catch {
    return null
  }
}

export function releaseRuntimeWorker(): void {
  runtimeWorker?.terminate()
  runtimeWorker = null
  runtimeReady = false
}

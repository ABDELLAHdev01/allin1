export const STARTER_CODE = [
  'const greet = (name) => `Hello, ${name}!`',
  'for (const n of [1, 2, 3]) console.log(greet(`visitor ${n}`))',
].join('\n')

const STORAGE_KEY = 'allin1:js-playground:code'

/** Messages the sandbox worker posts back to the page. */
export type SandboxEvent =
  | { type: 'log'; level: 'log' | 'info' | 'warn' | 'error'; args: string[] }
  | { type: 'error'; message: string }
  | { type: 'done' }

export function isSandboxEvent(data: unknown): data is SandboxEvent {
  if (typeof data !== 'object' || data === null) return false
  const record = data as { type?: unknown; level?: unknown; args?: unknown; message?: unknown }
  if (record.type === 'done') return true
  if (record.type === 'error') return typeof record.message === 'string'
  if (record.type === 'log') {
    if (record.level !== 'log' && record.level !== 'info' && record.level !== 'warn' && record.level !== 'error') {
      return false
    }
    if (!Array.isArray(record.args)) return false
    const args = record.args as unknown[]
    return args.every((item): item is string => typeof item === 'string')
  }
  return false
}

export function readStoredCode(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return null
  }
}

export function storeCode(code: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, code)
  } catch {
    // Storage can be unavailable (private mode) — persistence is best-effort.
  }
}

/*
 * Worker source. Preamble first (console capture + error traps), then the user
 * code wrapped in an IIFE so top-level declarations cannot collide with the
 * preamble's globals. USER_LINE_OFFSET is baked in so self.onerror can map
 * blob line numbers back to user-code lines.
 */
const PREAMBLE_HEAD_LINES = [
  "'use strict'",
  'var formatValue = function (value) {',
  '  if (typeof value === "string") return value',
  '  if (value instanceof Error) return value.name + ": " + value.message',
  '  if (typeof value === "function") return "[Function " + (value.name || "anonymous") + "]"',
  '  if (value === null || typeof value !== "object") return String(value)',
  '  try {',
  '    return JSON.stringify(value, null, 2)',
  '  } catch (formatError) {',
  '    return String(value)',
  '  }',
  '}',
  'var sendLog = function (level, args) {',
  '  self.postMessage({ type: "log", level: level, args: Array.prototype.map.call(args, formatValue) })',
  '}',
  'console.log = function () { sendLog("log", arguments) }',
  'console.info = function () { sendLog("info", arguments) }',
  'console.warn = function () { sendLog("warn", arguments) }',
  'console.error = function () { sendLog("error", arguments) }',
  'self.addEventListener("unhandledrejection", function (event) {',
  '  var reason = event.reason',
  '  var detail = reason instanceof Error ? reason.name + ": " + reason.message : String(reason)',
  '  self.postMessage({ type: "error", message: "Unhandled rejection: " + detail })',
  '})',
]

const ONERROR_LINES = [
  'var USER_LINE_OFFSET = __USER_LINE_OFFSET__;',
  'self.onerror = function (message, source, lineno, colno, error) {',
  '  var text = error instanceof Error ? error.name + ": " + error.message : String(message)',
  '  if (typeof lineno === "number" && lineno > 0) {',
  '    text += " (line " + Math.max(1, lineno - USER_LINE_OFFSET) + ")";',
  '  }',
  '  self.postMessage({ type: "error", message: text });',
  '  return true;',
  '}',
]

// +2 = the `try {` and IIFE opener lines that precede the first user-code line.
const USER_LINE_OFFSET = PREAMBLE_HEAD_LINES.length + ONERROR_LINES.length + 2

const PREAMBLE =
  PREAMBLE_HEAD_LINES.join('\n') +
  '\n' +
  ONERROR_LINES.join('\n').replace('__USER_LINE_OFFSET__', String(USER_LINE_OFFSET))

export function buildWorkerSource(userCode: string): string {
  return [
    PREAMBLE,
    'try {',
    '(function () {',
    userCode,
    '})()',
    '} catch (err) {',
    '  self.postMessage({ type: "error", message: String((err && err.message) || err) });',
    '}',
    'self.postMessage({ type: "done" });',
  ].join('\n')
}

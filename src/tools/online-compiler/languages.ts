/**
 * Language catalog for the multi-language online compiler plus fail-safe
 * localStorage persistence (language choice + per-language source). Every
 * storage read/write is try/catch wrapped so private mode or quota errors
 * degrade to defaults instead of crashing.
 */

export const LANGUAGES = ['java', 'c++', 'c', 'go', 'rust', 'typescript', 'sql'] as const

export type CompilerLanguage = (typeof LANGUAGES)[number]

export interface LanguageDefinition {
  id: CompilerLanguage
  /** Compact picker label. */
  label: string
  /** Shown in the version chip when the worker exposes no runtime version (e.g. SQLite). */
  runtime?: string
  /** Runnable "Hello from <language>!" program loaded on first visit and after Reset. */
  starter: string
}

export const LANGUAGE_DEFINITIONS: readonly LanguageDefinition[] = [
  {
    id: 'java',
    label: 'Java',
    starter: 'public class Main {\n  public static void main(String[] args) {\n    System.out.println("Hello from Java!");\n  }\n}\n',
  },
  {
    id: 'c++',
    label: 'C++',
    starter: '#include <iostream>\n\nint main() {\n  std::cout << "Hello from C++!" << std::endl;\n  return 0;\n}\n',
  },
  {
    id: 'c',
    label: 'C',
    starter: '#include <stdio.h>\n\nint main(void) {\n  puts("Hello from C!");\n  return 0;\n}\n',
  },
  {
    id: 'go',
    label: 'Go',
    starter: 'package main\n\nimport "fmt"\n\nfunc main() {\n  fmt.Println("Hello from Go!")\n}\n',
  },
  {
    id: 'rust',
    label: 'Rust',
    starter: 'fn main() {\n  println!("Hello from Rust!");\n}\n',
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    starter: 'const msg: string = "Hello from TypeScript!";\n\nconsole.log(msg);\n',
  },
  {
    id: 'sql',
    label: 'SQL',
    runtime: 'SQLite',
    starter: 'SELECT 40 + 2 AS answer;\n',
  },
]

export function isCompilerLanguage(value: unknown): value is CompilerLanguage {
  return typeof value === 'string' && (LANGUAGES as readonly string[]).includes(value)
}

export function languageDefinition(id: CompilerLanguage): LanguageDefinition {
  const definition = LANGUAGE_DEFINITIONS.find((entry) => entry.id === id)
  if (definition === undefined) throw new Error(`No starter template registered for language "${id}"`)
  return definition
}

const STORAGE_PREFIX = 'allin1:online-compiler:'

function storageAvailable(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

export function loadStoredLanguage(): CompilerLanguage | null {
  if (!storageAvailable()) return null
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}language`)
    return isCompilerLanguage(raw) ? raw : null
  } catch {
    // Blocked storage (private mode, SSR) — degrade to the default language.
    return null
  }
}

export function loadStoredCode(): Partial<Record<CompilerLanguage, string>> {
  if (!storageAvailable()) return {}
  try {
    const raw = window.localStorage.getItem(`${STORAGE_PREFIX}code`)
    if (raw === null) return {}
    const parsed: unknown = JSON.parse(raw)
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {}
    const record = parsed as Record<string, unknown>
    const stored: Partial<Record<CompilerLanguage, string>> = {}
    for (const key of Object.keys(record)) {
      const value = record[key]
      if (isCompilerLanguage(key) && typeof value === 'string') stored[key] = value
    }
    return stored
  } catch {
    // Corrupt JSON or blocked storage — degrade to the starter templates.
    return {}
  }
}

export function persistLanguage(language: CompilerLanguage): void {
  if (!storageAvailable()) return
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}language`, language)
  } catch {
    // Quota exceeded or storage disabled — persistence is best-effort.
  }
}

export function persistCode(code: Readonly<Partial<Record<CompilerLanguage, string>>>): void {
  if (!storageAvailable()) return
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}code`, JSON.stringify(code))
  } catch {
    // Quota exceeded or storage disabled — persistence is best-effort.
  }
}

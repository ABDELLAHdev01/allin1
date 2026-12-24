import { useMemo, useState } from 'react'
import AdSlot from '../../components/AdSlot'
import SegmentedControl from '../../components/SegmentedControl'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'

type Separator = '-' | '_'

const SEPARATOR_OPTIONS: { value: Separator; label: string }[] = [
  { value: '-', label: 'Hyphen' },
  { value: '_', label: 'Underscore' },
]

function makeSlug(line: string, separator: Separator, lowercase: boolean): string {
  let slug = line.trim()
  if (lowercase) slug = slug.toLowerCase()
  slug = slug.replace(/[^a-zA-Z0-9]+/g, separator)
  return slug
    .split(separator)
    .filter((part) => part !== '')
    .join(separator)
}

export default function SlugGeneratorPage() {
  const [text, setText] = useState('')
  const [separator, setSeparator] = useState<Separator>('-')
  const [lowercase, setLowercase] = useState(true)

  const slugs = useMemo(
    () =>
      text
        .split('\n')
        .map((line) => makeSlug(line, separator, lowercase))
        .join('\n'),
    [text, separator, lowercase],
  )

  return (
    <ToolLayout slug="slug-generator" sidebar={<AdSlot variant="sidebar" />}>
      <div className={toolPanel}>
        <label className="block space-y-1.5">
          <span className="block text-sm font-semibold">Your text</span>
          <textarea
            aria-label="Your text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            rows={8}
            spellCheck={false}
            placeholder="One line per slug, e.g. “My First Blog Post!”"
            className="w-full resize-y rounded-[10px] border border-line bg-soft p-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/60 focus:border-accent"
          />
        </label>

        <div className="mt-4 max-w-md">
          <SegmentedControl label="Separator" value={separator} onChange={setSeparator} options={SEPARATOR_OPTIONS} />
        </div>

        <label className="mt-3 inline-flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium text-ink">
          <input
            type="checkbox"
            checked={lowercase}
            onChange={() => setLowercase((value) => !value)}
            className="size-4 accent-[#454bd6]"
          />
          Lowercase
        </label>

        <label className="mt-4 block space-y-1.5">
          <span className="block text-sm font-semibold">Slugs</span>
          <textarea
            readOnly
            data-text-output
            aria-label="Slugs"
            value={slugs}
            rows={6}
            spellCheck={false}
            className="w-full resize-y rounded-[12px] border border-line bg-surface p-3 font-mono text-sm leading-relaxed text-ink outline-none"
          />
        </label>

        <div data-result="" aria-live="polite" className="mt-3 rounded-[10px] border border-line bg-soft p-4">
          <p className="text-sm text-muted">Processed locally — nothing is uploaded.</p>
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}

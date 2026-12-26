import { useState } from 'react'
import { Copy, Download, Grid3x3, Printer } from 'lucide-react'
import AdSlot from '../../components/AdSlot'
import TextField from '../../components/TextField'
import ToolLayout, { toolPanel } from '../../components/ToolLayout'
import { primaryButton, secondaryButton } from '../../components/Layout'

const MAX_CARDS = 12
const COLUMN_LETTERS = ['B', 'I', 'N', 'G', 'O'] as const

type Card = string[][]

function columnNumbers(column: number): number[] {
  const start = column * 15 + 1
  const pool = Array.from({ length: 15 }, (_, index) => start + index)
  for (let index = pool.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    const temp = pool[index]
    pool[index] = pool[swap]
    pool[swap] = temp
  }
  return pool.slice(0, 5).sort((a, b) => a - b)
}

function makeCard(): Card {
  const grid: string[][] = Array.from({ length: 5 }, () => Array<string>(5).fill(''))
  for (let column = 0; column < COLUMN_LETTERS.length; column += 1) {
    const numbers = columnNumbers(column)
    for (let row = 0; row < 5; row += 1) grid[row][column] = String(numbers[row])
  }
  grid[2][2] = 'FREE'
  return grid
}

function cardsToText(cards: Card[], title: string): string {
  const heading = title.trim() === '' ? 'Bingo' : title.trim()
  return cards
    .map((card, index) =>
      [`${heading} — Card ${index + 1}`, COLUMN_LETTERS.join('\t'), ...card.map(row => row.join('\t'))].join('\n'),
    )
    .join('\n\n')
}

function cardsToCsv(cards: Card[]): string {
  const rows: string[][] = [['Card', ...COLUMN_LETTERS]]
  cards.forEach((card, index) => {
    card.forEach(row => rows.push([`Card ${index + 1}`, ...row]))
  })
  return rows.map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\r\n')
}

export default function BingoCardGeneratorPage() {
  const [count, setCount] = useState('6')
  const [title, setTitle] = useState('Bingo Night')
  const [cards, setCards] = useState<Card[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  function generate() {
    setError(null)
    setCopied(false)
    const parsed = Number(count)
    if (count.trim() === '' || !Number.isInteger(parsed) || parsed < 1 || parsed > MAX_CARDS) {
      setError(`Generate between 1 and ${MAX_CARDS} cards.`)
      return
    }
    setCards(Array.from({ length: parsed }, () => makeCard()))
  }

  async function copyAsText() {
    if (!cards) return
    try {
      await navigator.clipboard.writeText(cardsToText(cards, title))
      setCopied(true)
    } catch {
      setError('Copy failed — your browser blocked clipboard access.')
    }
  }

  function downloadCsv() {
    if (!cards) return
    try {
      const blob = new Blob([cardsToCsv(cards)], { type: 'text/csv;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'bingo-cards.csv'
      link.click()
      URL.revokeObjectURL(url)
    } catch {
      setError('Download failed — your browser blocked the file export.')
    }
  }

  return (
    <ToolLayout slug="bingo-card-generator">
      <div className={toolPanel}>
        <div className="flex flex-wrap items-end gap-3">
          <div className="w-28">
            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold">Cards</span>
              <input
                type="number"
                min={1}
                max={MAX_CARDS}
                value={count}
                onChange={(event) => setCount(event.target.value)}
                data-testid="bingo-card-generator-count"
                aria-label="Number of cards"
                className="min-h-11 w-full rounded-[10px] border border-line bg-soft px-3 text-sm outline-none transition-colors focus:border-accent"
              />
              <span className="mt-1 block text-xs text-muted">1–{MAX_CARDS}</span>
            </label>
          </div>
          <div className="w-52">
            <TextField label="Card title" value={title} onChange={setTitle} placeholder="Bingo Night" />
          </div>
          <button type="button" onClick={generate} className={primaryButton} data-testid="bingo-card-generator-generate">
            <Grid3x3 size={16} aria-hidden="true" /> Generate cards
          </button>
          <button type="button" onClick={() => window.print()} className={secondaryButton} data-testid="bingo-card-generator-print" disabled={cards === null}>
            <Printer size={15} aria-hidden="true" /> Print
          </button>
          <button type="button" onClick={copyAsText} className={secondaryButton} data-testid="bingo-card-generator-copy" disabled={cards === null}>
            <Copy size={15} aria-hidden="true" /> Copy as text
          </button>
          <button type="button" onClick={downloadCsv} className={secondaryButton} disabled={cards === null}>
            <Download size={15} aria-hidden="true" /> Download CSV
          </button>
        </div>

        {error !== null ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-danger">{error}</p>
        ) : null}
        {copied ? <p className="mt-3 text-sm font-semibold text-accent">Copied all cards to the clipboard.</p> : null}

        <div className="mt-5" data-testid="bingo-card-generator-cards" aria-live="polite">
          {cards === null ? (
            <div className="rounded-[10px] border border-line bg-soft p-4">
              <p className="text-sm text-muted">
                Pick how many cards you need and press generate — each card is a classic 5×5 US bingo grid with a FREE
                centre square. Print-friendly, generated locally, nothing leaves your browser.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {cards.map((card, cardIndex) => {
                const heading = title.trim() === '' ? 'Bingo' : title.trim()
                return (
                  <div key={cardIndex} className="rounded-[6px] bg-white p-3 text-black shadow-sm">
                    <p className="mb-2 text-center text-sm font-bold uppercase tracking-wide">
                      {heading} · Card {cardIndex + 1}
                    </p>
                    <table className="w-full table-fixed border-collapse border border-black text-center text-black">
                      <thead>
                        <tr>
                          {COLUMN_LETTERS.map(letter => (
                            <th key={letter} className="border border-black py-1 text-lg font-black">
                              {letter}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {card.map((row, rowIndex) => (
                          <tr key={rowIndex}>
                            {row.map((cell, columnIndex) => (
                              <td
                                key={rowIndex === 2 && columnIndex === 2 ? 'free' : `${cardIndex}-${rowIndex}-${columnIndex}`}
                                className={
                                  cell === 'FREE'
                                    ? 'h-10 border border-black bg-black px-0.5 text-xs font-bold text-white'
                                    : 'h-10 border border-black px-0.5 text-sm font-semibold'
                                }
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
      <div className="mt-10">
        <AdSlot />
      </div>
    </ToolLayout>
  )
}

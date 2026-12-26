/**
 * Pure playing-card logic shared by the card-game tools: deck building,
 * blackjack hand totals and a 5–7 card poker evaluator.
 * No DOM, no network, no inline scripts — local Math.random only (CSP-safe).
 */

export type Suit = 's' | 'h' | 'd' | 'c'
export type Rank = 'A' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10' | 'J' | 'Q' | 'K'

export interface Card {
  r: Rank
  s: Suit
}

export const SUITS: Array<{ key: Suit; symbol: '♠' | '♥' | '♦' | '♣'; red: boolean }> = [
  { key: 's', symbol: '♠', red: false },
  { key: 'h', symbol: '♥', red: true },
  { key: 'd', symbol: '♦', red: true },
  { key: 'c', symbol: '♣', red: false },
]

const RANKS: readonly Rank[] = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K']

const RANK_WORD: Record<Rank, string> = {
  A: 'Ace',
  K: 'King',
  Q: 'Queen',
  J: 'Jack',
  '10': 'Ten',
  '9': 'Nine',
  '8': 'Eight',
  '7': 'Seven',
  '6': 'Six',
  '5': 'Five',
  '4': 'Four',
  '3': 'Three',
  '2': 'Two',
}

const RANK_PLURAL: Record<Rank, string> = {
  A: 'Aces',
  K: 'Kings',
  Q: 'Queens',
  J: 'Jacks',
  '10': 'Tens',
  '9': 'Nines',
  '8': 'Eights',
  '7': 'Sevens',
  '6': 'Sixes',
  '5': 'Fives',
  '4': 'Fours',
  '3': 'Threes',
  '2': 'Twos',
}

/** High-card rank order: A=14 … K=13, Q=12, J=11, 10…2 face value. */
export function rankValue(r: Rank): number {
  if (r === 'A') return 14
  if (r === 'K') return 13
  if (r === 'Q') return 12
  if (r === 'J') return 11
  return Number.parseInt(r, 10)
}

/** Ordered fresh 52-card deck. */
export function freshDeck(): Card[] {
  const deck: Card[] = []
  for (const suit of SUITS) {
    for (const rank of RANKS) deck.push({ r: rank, s: suit.key })
  }
  return deck
}

/** Fisher–Yates shuffle of a fresh 52-card deck. */
export function shuffledDeck(): Card[] {
  const deck = freshDeck()
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    const held = deck[index]
    deck[index] = deck[swap]
    deck[swap] = held
  }
  return deck
}

/* ------------------------------------------------------------------ */
/* Blackjack                                                           */
/* ------------------------------------------------------------------ */

export interface BlackjackValue {
  total: number
  /** True when an ace is still counted as 11. */
  soft: boolean
}

/** Best blackjack total; aces start at 11 and downgrade to avoid busting. */
export function blackjackHandValue(cards: Card[]): BlackjackValue {
  let total = 0
  let acesAsEleven = 0
  for (const card of cards) {
    if (card.r === 'A') {
      acesAsEleven += 1
      total += 11
    } else if (card.r === 'K' || card.r === 'Q' || card.r === 'J' || card.r === '10') {
      total += 10
    } else {
      total += Number.parseInt(card.r, 10)
    }
  }
  let soft = acesAsEleven > 0
  while (total > 21 && acesAsEleven > 0) {
    total -= 10
    acesAsEleven -= 1
    soft = acesAsEleven > 0
  }
  return { total, soft }
}

/* ------------------------------------------------------------------ */
/* Poker evaluation (best 5 out of 5–7 cards)                          */
/* ------------------------------------------------------------------ */

export interface PokerEvaluation {
  /** 0 high card · 1 pair · 2 two pair · 3 trips · 4 straight · 5 flush · 6 full house · 7 quads · 8 straight flush · 9 royal flush */
  category: number
  name: string
  /**
   * Total order across ALL hands, not just within a category: category in the
   * high digits, then the five decisive ranks (primary group first, then
   * kickers) packed base-15, so comparing hands is one integer comparison.
   */
  kickerRank: number
  /** Rank of the decisive group (top pair/trip/quad or straight top card). */
  primaryRank: number
}

interface RankGroup {
  rank: Rank
  value: number
  count: number
}

function rankGroups(cards: Card[]): RankGroup[] {
  const counts = new Map<Rank, number>()
  for (const card of cards) counts.set(card.r, (counts.get(card.r) ?? 0) + 1)
  return [...counts.entries()]
    .map(([rank, count]) => ({ rank, value: rankValue(rank), count }))
    .sort((a, b) => b.count - a.count || b.value - a.value)
}

function kickerValues(groups: RankGroup[]): number[] {
  return groups.map((group) => group.value)
}

function keyForRank(value: number): Rank {
  return RANKS.find((rank) => rankValue(rank) === value) ?? '2'
}

function packRanks(category: number, ranks: number[]): number {
  let packed = category
  for (let index = 0; index < 5; index += 1) packed = packed * 15 + (ranks[index] ?? 0)
  return packed
}

/** Top rank of a 5-card straight, or 0. The wheel A-2-3-4-5 plays 5-high. */
function straightTop(cards: Card[]): number {
  const values = [...new Set(cards.map((card) => rankValue(card.r)))].sort((a, b) => b - a)
  if (values.length !== 5) return 0
  if (values[0] - values[4] === 4) return values[0]
  return values[0] === 14 && values[1] === 5 ? 5 : 0
}

function assemble(category: number, name: string, ranks: number[], primary: number): PokerEvaluation {
  return { category, name, kickerRank: packRanks(category, ranks), primaryRank: primary }
}

function evaluate5(cards: Card[]): PokerEvaluation {
  const groups = rankGroups(cards)
  const top = groups[0]
  const second = groups[1]
  const third = groups[2]
  const isFlush = cards.every((card) => card.s === cards[0].s)
  const straight = straightTop(cards)

  if (straight > 0 && isFlush) {
    return straight === 14
      ? assemble(9, 'Royal Flush', [14, 13, 12, 11, 10], 14)
      : assemble(
          8,
          `Straight Flush, ${RANK_WORD[keyForRank(straight)]} high`,
          [straight, straight - 1, straight - 2, straight - 3, straight - 4],
          straight,
        )
  }
  if (top.count === 4) {
    return assemble(7, `Four of a Kind, ${RANK_PLURAL[top.rank]}`, [top.value, second?.value ?? 0], top.value)
  }
  if (top.count === 3 && second && second.count >= 2) {
    return assemble(
      6,
      `Full House, ${RANK_PLURAL[top.rank]} full of ${RANK_PLURAL[second.rank]}`,
      [top.value, second.value],
      top.value,
    )
  }
  if (isFlush) {
    const ranks = [...new Set(cards.map((card) => rankValue(card.r)))].sort((a, b) => b - a)
    return assemble(5, `Flush, ${RANK_WORD[keyForRank(ranks[0] ?? 2)]} high`, ranks, ranks[0] ?? 2)
  }
  if (straight > 0) {
    const ranks = straight === 5 ? [5, 4, 3, 2, 1] : [straight, straight - 1, straight - 2, straight - 3, straight - 4]
    return assemble(4, `Straight, ${RANK_WORD[keyForRank(straight)]} high`, ranks, straight)
  }
  if (top.count === 3) {
    return assemble(3, `Three of a Kind, ${RANK_PLURAL[top.rank]}`, [top.value, ...kickerValues(groups.slice(1))], top.value)
  }
  if (top.count === 2 && second && second.count === 2) {
    return assemble(
      2,
      `Two Pair, ${RANK_PLURAL[top.rank]} and ${RANK_PLURAL[second.rank]}`,
      [top.value, second.value, third?.value ?? 0],
      top.value,
    )
  }
  if (top.count === 2) {
    return assemble(1, `Pair of ${RANK_PLURAL[top.rank]}`, [top.value, ...kickerValues(groups.slice(1))], top.value)
  }
  const ranks = kickerValues(groups)
  const high = ranks[0] ?? 2
  return assemble(0, `High Card ${RANK_WORD[keyForRank(high)]}`, ranks, high)
}

function partialEvaluation(cards: Card[]): PokerEvaluation {
  const groups = rankGroups(cards)
  const top = groups[0]
  const second = groups[1]
  const rest = kickerValues(groups.slice(1))
  if (top.count === 4) return assemble(7, `Four of a Kind, ${RANK_PLURAL[top.rank]}`, [top.value], top.value)
  if (top.count === 3) return assemble(3, `Three of a Kind, ${RANK_PLURAL[top.rank]}`, [top.value, ...rest], top.value)
  if (top.count === 2 && second && second.count === 2) {
    return assemble(2, `Two Pair, ${RANK_PLURAL[top.rank]} and ${RANK_PLURAL[second.rank]}`, [top.value, second.value, rest[0] ?? 0], top.value)
  }
  if (top.count === 2) return assemble(1, `Pair of ${RANK_PLURAL[top.rank]}`, [top.value, ...rest], top.value)
  const ranks = kickerValues(groups)
  const high = ranks[0] ?? 2
  return assemble(0, `High Card ${RANK_WORD[keyForRank(high)]}`, ranks, high)
}

/**
 * Best 5-card hand out of 5, 6 or 7 cards. With fewer than five cards the
 * best partial description (no flush/straight lines) is returned instead.
 */
export function bestPokerHand7(cards: Card[]): PokerEvaluation {
  if (cards.length < 5) return partialEvaluation(cards)
  if (cards.length === 5) return evaluate5(cards)
  let best: PokerEvaluation | null = null
  const total = cards.length
  for (let a = 0; a < total - 4; a += 1) {
    for (let b = a + 1; b < total - 3; b += 1) {
      for (let c = b + 1; c < total - 2; c += 1) {
        for (let d = c + 1; d < total - 1; d += 1) {
          for (let e = d + 1; e < total; e += 1) {
            const evaluation = evaluate5([cards[a], cards[b], cards[c], cards[d], cards[e]])
            if (best === null || evaluation.kickerRank > best.kickerRank) best = evaluation
          }
        }
      }
    }
  }
  return best as PokerEvaluation
}

/** Human-readable name of the best hand available in `cards`. */
export function describeHand(cards: Card[]): string {
  return bestPokerHand7(cards).name
}

/* ------------------------------------------------------------------ */
/* Chip bank (bankroll persistence for the card games, fail-soft)      */
/* ------------------------------------------------------------------ */

/** Read a stored bankroll; `fallback` when absent, invalid or storage unavailable. */
export function readChipBank(key: string, fallback: number): number {
  try {
    const raw = window.localStorage.getItem(key)
    if (raw === null) return fallback
    const value = Number.parseFloat(raw)
    return Number.isFinite(value) && value >= 0 ? value : fallback
  } catch {
    return fallback
  }
}

/** Persist a bankroll. Storage failures (quota, privacy mode) are ignored. */
export function writeChipBank(key: string, value: number): void {
  try {
    window.localStorage.setItem(key, String(value))
  } catch {
    // Storage unavailable — the bankroll just stays in memory this session.
  }
}

/**
 * Pure Klondike (draw-1) logic: dealing, legality checks, moves and stock
 * draws. No DOM, no network — the React component drives these functions.
 */

import { rankValue, shuffledDeck } from '../../lib/cards'
import type { Card } from '../../lib/cards'

export interface FaceCard extends Card {
  faceUp: boolean
}

export interface SolitaireState {
  tableau: FaceCard[][]
  foundations: FaceCard[][]
  stock: FaceCard[]
  waste: FaceCard[]
  moves: number
}

export type PileRef =
  | { zone: 'tableau'; index: number }
  | { zone: 'foundation'; index: number }
  | { zone: 'waste' }

/** A pick-up: the pile plus the index of the first card that would travel. */
export interface StackSelection {
  pile: PileRef
  cardIndex: number
}

export function dealSolitaire(): SolitaireState {
  const deck = shuffledDeck().map((card) => ({ ...card, faceUp: false }))
  const tableau: FaceCard[][] = []
  let cursor = 0
  for (let pile = 0; pile < 7; pile += 1) {
    const column: FaceCard[] = []
    for (let count = 0; count <= pile; count += 1) {
      column.push({ ...deck[cursor]!, faceUp: count === pile })
      cursor += 1
    }
    tableau.push(column)
  }
  return {
    tableau,
    foundations: [[], [], [], []],
    stock: deck.slice(cursor),
    waste: [],
    moves: 0,
  }
}

export function samePile(a: PileRef, b: PileRef): boolean {
  if (a.zone !== b.zone) return false
  if (a.zone === 'waste' || b.zone === 'waste') return true
  return a.index === b.index
}

export function isRedCard(card: Card): boolean {
  return card.s === 'h' || card.s === 'd'
}

/** A movable tableau run is face-up, descending by one, alternating colours. */
export function isMovableRun(cards: FaceCard[]): boolean {
  if (cards.length === 0) return false
  for (let index = 0; index < cards.length; index += 1) {
    const card = cards[index]
    if (!card || !card.faceUp) return false
    if (index > 0) {
      const above = cards[index - 1]
      if (above === undefined) return false
      if (isRedCard(above) === isRedCard(card)) return false
      if (rankValue(above.r) !== rankValue(card.r) + 1) return false
    }
  }
  return true
}

export function canDropOnTableau(stack: FaceCard[], column: FaceCard[]): boolean {
  const lead = stack[0]
  if (lead === undefined || !lead.faceUp) return false
  if (column.length === 0) return lead.r === 'K'
  const surface = column[column.length - 1]
  if (surface === undefined || !surface.faceUp) return false
  return isRedCard(surface) !== isRedCard(lead) && rankValue(surface.r) === rankValue(lead.r) + 1
}

export function canDropOnFoundation(card: FaceCard, foundation: FaceCard[]): boolean {
  if (foundation.length === 0) return card.r === 'A'
  const surface = foundation[foundation.length - 1]
  return surface !== undefined && card.s === surface.s && rankValue(card.r) === rankValue(surface.r) + 1
}

/** Cards that would travel for this selection, or null when it is not pickable. */
export function stackAt(state: SolitaireState, pile: PileRef, cardIndex: number): FaceCard[] | null {
  if (pile.zone === 'tableau') {
    const column = state.tableau[pile.index]
    if (column === undefined || cardIndex < 0 || cardIndex >= column.length) return null
    const stack = column.slice(cardIndex)
    return isMovableRun(stack) ? stack : null
  }
  if (pile.zone === 'waste') {
    if (state.waste.length === 0 || cardIndex !== state.waste.length - 1) return null
    return [state.waste[cardIndex]!]
  }
  if (pile.zone === 'foundation') {
    const foundation = state.foundations[pile.index]
    if (foundation.length === 0 || cardIndex !== foundation.length - 1) return null
    return [foundation[cardIndex]!]
  }
  return null
}

/** Attempt a move; returns the next state, or null when the move is illegal. */
export function tryMove(state: SolitaireState, from: StackSelection, to: PileRef): SolitaireState | null {
  if (to.zone === 'waste') return null
  const stack = stackAt(state, from.pile, from.cardIndex)
  if (stack === null) return null
  if (to.zone === 'foundation') {
    if (stack.length !== 1) return null
    if (!canDropOnFoundation(stack[0]!, state.foundations[to.index])) return null
  } else if (!canDropOnTableau(stack, state.tableau[to.index])) {
    return null
  }

  const next = cloneSolitaire(state)
  if (from.pile.zone === 'tableau') {
    const columnIndex = from.pile.index
    const column = next.tableau[columnIndex]
    const kept = column.slice(0, from.cardIndex)
    const exposed = kept[kept.length - 1]
    next.tableau[columnIndex] =
      exposed !== undefined && !exposed.faceUp
        ? [...kept.slice(0, -1), { ...exposed, faceUp: true }]
        : kept
  } else if (from.pile.zone === 'waste') {
    next.waste = []
  } else {
    next.foundations[from.pile.index] = next.foundations[from.pile.index].slice(0, -1)
  }
  if (to.zone === 'tableau') next.tableau[to.index] = [...next.tableau[to.index], ...stack]
  else next.foundations[to.index] = [...next.foundations[to.index], ...stack]
  next.moves = state.moves + 1
  return next
}

/** Draw one card (or recycle the waste when the stock is empty). */
export function drawFromStock(state: SolitaireState): SolitaireState {
  if (state.stock.length > 0) {
    const next = cloneSolitaire(state)
    const card = next.stock.pop()
    if (card !== undefined) next.waste = [...next.waste, { ...card, faceUp: true }]
    next.moves = state.moves + 1
    return next
  }
  if (state.waste.length > 0) {
    const next = cloneSolitaire(state)
    // Turning the waste over as a unit reverses the draw order for the next pass.
    next.stock = state.waste.map((card) => ({ ...card, faceUp: false }))
    next.waste = []
    next.moves = state.moves + 1
    return next
  }
  return state
}

export function isSolitaireWon(state: SolitaireState): boolean {
  return state.foundations.every((foundation) => foundation.length === 13)
}

function cloneSolitaire(state: SolitaireState): SolitaireState {
  return {
    tableau: state.tableau.map((column) => column.map((card) => ({ ...card }))),
    foundations: state.foundations.map((foundation) => foundation.map((card) => ({ ...card }))),
    stock: state.stock.map((card) => ({ ...card })),
    waste: state.waste.map((card) => ({ ...card })),
    moves: state.moves,
  }
}

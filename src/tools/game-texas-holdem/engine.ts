/**
 * Heads-up Texas Hold'em rules engine: blinds, streets, fixed-min-raise betting
 * and a heuristic AI opponent. Pure functions only — the React component owns
 * state and persistence.
 */

import { bestPokerHand7, rankValue, shuffledDeck } from '../../lib/cards'
import type { Card } from '../../lib/cards'

export const SMALL_BLIND = 10
export const BIG_BLIND = 20
export const RAISE_STEP = 20

export type Street = 'preflop' | 'flop' | 'turn' | 'river'

export interface Seat {
  bank: number
  bet: number
  folded: boolean
  allIn: boolean
  acted: boolean
}

export interface HoldemRound {
  deck: Card[]
  playerCards: Card[]
  aiCards: Card[]
  board: Card[]
  pot: number
  street: Street
  raises: number
  nextToAct: 'player' | 'ai'
  player: Seat
  ai: Seat
  result: string | null
}

function cloneSeat(seat: Seat): Seat {
  return { ...seat }
}

function cloneRound(round: HoldemRound): HoldemRound {
  return {
    deck: [...round.deck],
    playerCards: [...round.playerCards],
    aiCards: [...round.aiCards],
    board: [...round.board],
    pot: round.pot,
    street: round.street,
    raises: round.raises,
    nextToAct: round.nextToAct,
    player: cloneSeat(round.player),
    ai: cloneSeat(round.ai),
    result: round.result,
  }
}

/** Move chips from a seat into its current street bet, capped by its bank. */
function pay(seat: Seat, amount: number): number {
  const paid = Math.min(amount, seat.bank)
  seat.bank -= paid
  seat.bet += paid
  if (seat.bank === 0 && paid > 0) seat.allIn = true
  return paid
}

export function startHoldemRound(playerBank: number, aiBank: number): HoldemRound {
  const deck = shuffledDeck()
  const player: Seat = { bank: playerBank, bet: 0, folded: false, allIn: false, acted: false }
  const ai: Seat = { bank: aiBank, bet: 0, folded: false, allIn: false, acted: false }
  const round: HoldemRound = {
    deck: deck.slice(4),
    playerCards: [deck[0]!, deck[1]!],
    aiCards: [deck[2]!, deck[3]!],
    board: [],
    pot: 0,
    street: 'preflop',
    raises: 0,
    nextToAct: 'player',
    player,
    ai,
    result: null,
  }
  // The player is on the button and posts the small blind.
  round.pot = pay(player, SMALL_BLIND) + pay(ai, BIG_BLIND)
  return round
}

function bettingComplete(round: HoldemRound): boolean {
  if (round.player.folded || round.ai.folded) return true
  if (round.player.bet === round.ai.bet) return round.player.acted && round.ai.acted
  return (round.player.allIn || round.ai.allIn) && round.player.acted && round.ai.acted
}

/** Refund the uncalled part of a bet when the other seat is all-in short. */
function settleExcess(round: HoldemRound): void {
  const diff = round.player.bet - round.ai.bet
  if (diff > 0 && round.ai.allIn) {
    round.player.bank += diff
    round.player.bet -= diff
    round.pot -= diff
  } else if (diff < 0 && round.player.allIn) {
    round.ai.bank += -diff
    round.ai.bet -= -diff
    round.pot -= -diff
  }
}

function collectBets(round: HoldemRound): void {
  round.pot += round.player.bet + round.ai.bet
  round.player.bet = 0
  round.ai.bet = 0
  round.player.acted = false
  round.ai.acted = false
  round.raises = 0
}

function dealStreet(round: HoldemRound): void {
  if (round.street === 'preflop') {
    round.board = [...round.board, round.deck[0]!, round.deck[1]!, round.deck[2]!]
    round.deck = round.deck.slice(3)
    round.street = 'flop'
  } else if (round.street === 'flop' || round.street === 'turn') {
    round.board = [...round.board, round.deck[0]!]
    round.deck = round.deck.slice(1)
    round.street = round.street === 'flop' ? 'turn' : 'river'
  }
}

function showdown(round: HoldemRound): void {
  collectBets(round)
  const playerEval = bestPokerHand7([...round.playerCards, ...round.board])
  const aiEval = bestPokerHand7([...round.aiCards, ...round.board])
  if (playerEval.kickerRank > aiEval.kickerRank) {
    round.player.bank += round.pot
    round.result = `You win ${round.pot} — ${playerEval.name} beats ${aiEval.name}.`
  } else if (playerEval.kickerRank < aiEval.kickerRank) {
    round.ai.bank += round.pot
    round.result = `AI wins ${round.pot} — ${aiEval.name} beats ${playerEval.name}.`
  } else {
    const playerShare = Math.floor(round.pot / 2)
    round.player.bank += playerShare
    round.ai.bank += round.pot - playerShare
    round.result = `Split pot of ${round.pot} — both hold ${playerEval.name}.`
  }
  round.pot = 0
}

function advanceStreet(round: HoldemRound): void {
  settleExcess(round)
  collectBets(round)
  if (round.street === 'river') {
    showdown(round)
    return
  }
  dealStreet(round)
  round.nextToAct = 'ai'
  if (round.player.allIn || round.ai.allIn) {
    // No further betting is possible: run the board out to the river.
    while (round.board.length < 5) dealStreet(round)
    showdown(round)
  }
}

function markActedAndMaybeAdvance(round: HoldemRound, actor: 'player' | 'ai'): void {
  const seat = actor === 'player' ? round.player : round.ai
  seat.acted = true
  if (bettingComplete(round)) advanceStreet(round)
  else round.nextToAct = actor === 'player' ? 'ai' : 'player'
}

function finishByFold(round: HoldemRound, folder: 'player' | 'ai'): void {
  const folderSeat = folder === 'player' ? round.player : round.ai
  const opponent = folder === 'player' ? round.ai : round.player
  const excess = folderSeat.bet - opponent.bet
  if (excess > 0) {
    folderSeat.bank += excess
    folderSeat.bet -= excess
    round.pot -= excess
  }
  collectBets(round)
  const winner = folder === 'player' ? round.ai : round.player
  winner.bank += round.pot
  round.result =
    folder === 'player'
      ? `You fold — AI collects ${round.pot}.`
      : `AI folds — you collect ${round.pot}.`
  round.pot = 0
}

export function playerCheck(round: HoldemRound): HoldemRound {
  if (round.result !== null || round.player.bet !== round.ai.bet) return round
  const next = cloneRound(round)
  markActedAndMaybeAdvance(next, 'player')
  return next
}

export function playerCall(round: HoldemRound): HoldemRound {
  if (round.result !== null || round.player.bet >= round.ai.bet) return round
  const next = cloneRound(round)
  pay(next.player, next.ai.bet - next.player.bet)
  markActedAndMaybeAdvance(next, 'player')
  return next
}

/** Fixed minimum raise: call what is owed, then raise by RAISE_STEP. */
export function playerBet(round: HoldemRound): HoldemRound {
  if (round.result !== null || round.player.bank <= 0) return round
  const next = cloneRound(round)
  pay(next.player, Math.max(0, next.ai.bet - next.player.bet))
  if (pay(next.player, RAISE_STEP) > 0) next.raises += 1
  next.nextToAct = 'ai'
  return next
}

export function playerFold(round: HoldemRound): HoldemRound {
  if (round.result !== null) return round
  const next = cloneRound(round)
  finishByFold(next, 'player')
  return next
}

function aiStrength(round: HoldemRound): number {
  const noise = (Math.random() - 0.5) * 0.12
  if (round.board.length === 0) {
    const values = round.aiCards.map((card) => rankValue(card.r))
    const hi = Math.max(...values)
    const lo = Math.min(...values)
    if (hi === lo) return Math.min(0.9, 0.55 + hi / 40) + noise
    let base = (hi + lo) / 60
    if (round.aiCards[0]!.s === round.aiCards[1]!.s) base += 0.04
    if (hi - lo === 1) base += 0.04
    return Math.min(0.85, base) + noise
  }
  const evaluation = bestPokerHand7([...round.aiCards, ...round.board])
  const table: Record<number, number> = {
    9: 1,
    8: 0.97,
    7: 0.93,
    6: 0.88,
    5: 0.82,
    4: 0.74,
    3: 0.66,
    2: 0.55,
    1: 0.42,
    0: 0.24,
  }
  return Math.min(1, (table[evaluation.category] ?? 0.24) + noise)
}

function aiAction(round: HoldemRound): void {
  const strength = aiStrength(round)
  const toCall = round.player.bet - round.ai.bet
  const seat = round.ai
  if (toCall <= 0) {
    if (strength > 0.62 && seat.bank > 0 && round.raises < 2) {
      pay(seat, RAISE_STEP)
      round.raises += 1
      round.nextToAct = 'player'
      return
    }
    markActedAndMaybeAdvance(round, 'ai')
    return
  }
  const potPressure = Math.min(1, toCall / Math.max(1, round.pot))
  if (strength > 0.82 && seat.bank > toCall && round.raises < 2) {
    pay(seat, toCall)
    pay(seat, RAISE_STEP)
    round.raises += 1
    round.nextToAct = 'player'
    return
  }
  if (strength - potPressure * 0.3 > 0.3 || toCall <= BIG_BLIND) {
    pay(seat, toCall)
    markActedAndMaybeAdvance(round, 'ai')
    return
  }
  finishByFold(round, 'ai')
}

/** Run the AI while it is to act (checks/bets, responds, advances streets). */
export function aiTurn(round: HoldemRound): HoldemRound {
  if (round.result !== null) return round
  const next = cloneRound(round)
  let guard = 0
  while (next.result === null && next.nextToAct === 'ai' && guard < 40) {
    aiAction(next)
    guard += 1
  }
  return next
}

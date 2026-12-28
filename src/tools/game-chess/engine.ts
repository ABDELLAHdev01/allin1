/**
 * Chess rules engine for the game-chess tool: board representation, full legal
 * move generation (castling, en passant, pawn promotion with auto-queen),
 * check / checkmate / stalemate detection, SAN formatting and a small
 * alpha-beta AI with material + piece-square + mobility evaluation.
 * Pure functions only — the React component owns UI state and persistence.
 */

export type Color = 'w' | 'b'

/** FEN-style piece codes: uppercase = white, lowercase = black. */
export type Piece = 'P' | 'N' | 'B' | 'R' | 'Q' | 'K' | 'p' | 'n' | 'b' | 'r' | 'q' | 'k'

export type Square = Piece | null

export interface Castling {
  wk: boolean
  wq: boolean
  bk: boolean
  bq: boolean
}

export interface Position {
  /** 64 squares; index 0 = a8 (top-left from White's view), 63 = h1. */
  board: Square[]
  turn: Color
  castling: Castling
  /** En passant target square index, -1 when none. */
  ep: number
}

export interface Move {
  from: number
  to: number
  piece: Piece
  captured: Square
  /** Set when a pawn promotes (always to a queen in this build). */
  promotion: Piece | null
  castle: 'k' | 'q' | null
  epCapture: boolean
}

export interface Child {
  move: Move
  next: Position
}

export type GameStatus = 'playing' | 'check' | 'checkmate' | 'stalemate'

const VALUE: Record<Piece, number> = {
  P: 100, N: 320, B: 330, R: 500, Q: 900, K: 0,
  p: 100, n: 320, b: 330, r: 500, q: 900, k: 0,
}

export function colorOf(piece: Piece): Color {
  return piece === piece.toUpperCase() ? 'w' : 'b'
}

export function squareName(sq: number): string {
  return `${'abcdefgh'[sq % 8]}${8 - Math.floor(sq / 8)}`
}

export function initialPosition(): Position {
  const board: Square[] = new Array<Square>(64).fill(null)
  const back = 'RNBQKBNR'
  for (let f = 0; f < 8; f += 1) {
    board[f] = back[f].toLowerCase() as Piece
    board[8 + f] = 'p'
    board[48 + f] = 'P'
    board[56 + f] = back[f] as Piece
  }
  return { board, turn: 'w', castling: { wk: true, wq: true, bk: true, bq: true }, ep: -1 }
}

/* ------------------------------------------------------------------ */
/* Attack detection                                                    */
/* ------------------------------------------------------------------ */

const KNIGHT_DELTAS: readonly (readonly [number, number])[] = [
  [1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2],
]
const KING_DELTAS: readonly (readonly [number, number])[] = [
  [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1],
]
const ROOK_DIRS: readonly (readonly [number, number])[] = [[1, 0], [-1, 0], [0, 1], [0, -1]]
const BISHOP_DIRS: readonly (readonly [number, number])[] = [[1, 1], [-1, 1], [1, -1], [-1, -1]]
const QUEEN_DIRS = [...ROOK_DIRS, ...BISHOP_DIRS]

export function isAttacked(board: readonly Square[], sq: number, by: Color): boolean {
  const f = sq % 8
  const r = Math.floor(sq / 8)
  if (by === 'w') {
    if (r < 7 && f > 0 && board[sq + 7] === 'P') return true
    if (r < 7 && f < 7 && board[sq + 9] === 'P') return true
  } else {
    if (r > 0 && f > 0 && board[sq - 9] === 'p') return true
    if (r > 0 && f < 7 && board[sq - 7] === 'p') return true
  }
  const knight = by === 'w' ? 'N' : 'n'
  for (const [df, dr] of KNIGHT_DELTAS) {
    const nf = f + df
    const nr = r + dr
    if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue
    if (board[nr * 8 + nf] === knight) return true
  }
  const king = by === 'w' ? 'K' : 'k'
  for (const [df, dr] of KING_DELTAS) {
    const nf = f + df
    const nr = r + dr
    if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue
    if (board[nr * 8 + nf] === king) return true
  }
  const rook = by === 'w' ? 'R' : 'r'
  const bishop = by === 'w' ? 'B' : 'b'
  const queen = by === 'w' ? 'Q' : 'q'
  const slider = (dirs: readonly (readonly [number, number])[], straight: boolean): boolean => {
    for (const [df, dr] of dirs) {
      let nf = f + df
      let nr = r + dr
      while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
        const piece = board[nr * 8 + nf]
        if (piece !== null) {
          const hits = straight ? piece === rook || piece === queen : piece === bishop || piece === queen
          if (hits) return true
          break
        }
        nf += df
        nr += dr
      }
    }
    return false
  }
  if (slider(ROOK_DIRS, true)) return true
  if (slider(BISHOP_DIRS, false)) return true
  return false
}

function kingSquare(board: readonly Square[], color: Color): number {
  const target = color === 'w' ? 'K' : 'k'
  for (let i = 0; i < 64; i += 1) if (board[i] === target) return i
  return -1
}

export function isInCheck(pos: Position, color: Color): boolean {
  const ks = kingSquare(pos.board, color)
  return ks >= 0 && isAttacked(pos.board, ks, color === 'w' ? 'b' : 'w')
}

/* ------------------------------------------------------------------ */
/* Move generation                                                     */
/* ------------------------------------------------------------------ */

function pushPawnMove(moves: Move[], from: number, to: number, piece: Piece, captured: Square): void {
  const white = colorOf(piece) === 'w'
  const promoRank = white ? 0 : 7
  const promotion = Math.floor(to / 8) === promoRank ? (white ? 'Q' : 'q') : null
  moves.push({ from, to, piece, captured, promotion, castle: null, epCapture: false })
}

function slideMoves(moves: Move[], pos: Position, from: number, dirs: readonly (readonly [number, number])[], piece: Piece): void {
  const color = colorOf(piece)
  const f = from % 8
  const r = Math.floor(from / 8)
  for (const [df, dr] of dirs) {
    let nf = f + df
    let nr = r + dr
    while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
      const to = nr * 8 + nf
      const target = pos.board[to]
      if (target === null) {
        moves.push({ from, to, piece, captured: null, promotion: null, castle: null, epCapture: false })
      } else {
        if (colorOf(target) !== color) {
          moves.push({ from, to, piece, captured: target, promotion: null, castle: null, epCapture: false })
        }
        break
      }
      nf += df
      nr += dr
    }
  }
}

function pseudoMoves(pos: Position, color: Color): Move[] {
  const moves: Move[] = []
  const forward = color === 'w' ? -8 : 8
  const startRank = color === 'w' ? 6 : 1
  const rook = color === 'w' ? 'R' : 'r'
  const attacker: Color = color === 'w' ? 'b' : 'w'
  for (let sq = 0; sq < 64; sq += 1) {
    const piece = pos.board[sq]
    if (piece === null || colorOf(piece) !== color) continue
    const type = piece.toUpperCase()
    const f = sq % 8
    const r = Math.floor(sq / 8)
    if (type === 'P') {
      const one = sq + forward
      if (pos.board[one] === null) {
        pushPawnMove(moves, sq, one, piece, null)
        if (r === startRank && pos.board[sq + 2 * forward] === null) {
          moves.push({ from: sq, to: sq + 2 * forward, piece, captured: null, promotion: null, castle: null, epCapture: false })
        }
      }
      for (const df of [-1, 1]) {
        const nf = f + df
        if (nf < 0 || nf > 7) continue
        const to = sq + forward + df
        const target = pos.board[to]
        if (target !== null && colorOf(target) !== color) {
          pushPawnMove(moves, sq, to, piece, target)
        } else if (target === null && to === pos.ep) {
          moves.push({ from: sq, to, piece, captured: color === 'w' ? 'p' : 'P', promotion: null, castle: null, epCapture: true })
        }
      }
    } else if (type === 'N' || type === 'K') {
      const deltas = type === 'N' ? KNIGHT_DELTAS : KING_DELTAS
      for (const [df, dr] of deltas) {
        const nf = f + df
        const nr = r + dr
        if (nf < 0 || nf > 7 || nr < 0 || nr > 7) continue
        const to = nr * 8 + nf
        const target = pos.board[to]
        if (target === null || colorOf(target) !== color) {
          moves.push({ from: sq, to, piece, captured: target, promotion: null, castle: null, epCapture: false })
        }
      }
      if (type === 'K') {
        if (color === 'w' && sq === 60) {
          if (
            pos.castling.wk && pos.board[63] === rook && pos.board[61] === null && pos.board[62] === null &&
            !isAttacked(pos.board, 60, attacker) && !isAttacked(pos.board, 61, attacker) && !isAttacked(pos.board, 62, attacker)
          ) {
            moves.push({ from: 60, to: 62, piece, captured: null, promotion: null, castle: 'k', epCapture: false })
          }
          if (
            pos.castling.wq && pos.board[56] === rook && pos.board[59] === null && pos.board[58] === null && pos.board[57] === null &&
            !isAttacked(pos.board, 60, attacker) && !isAttacked(pos.board, 59, attacker) && !isAttacked(pos.board, 58, attacker)
          ) {
            moves.push({ from: 60, to: 58, piece, captured: null, promotion: null, castle: 'q', epCapture: false })
          }
        }
        if (color === 'b' && sq === 4) {
          if (
            pos.castling.bk && pos.board[7] === rook && pos.board[5] === null && pos.board[6] === null &&
            !isAttacked(pos.board, 4, attacker) && !isAttacked(pos.board, 5, attacker) && !isAttacked(pos.board, 6, attacker)
          ) {
            moves.push({ from: 4, to: 6, piece, captured: null, promotion: null, castle: 'k', epCapture: false })
          }
          if (
            pos.castling.bq && pos.board[0] === rook && pos.board[3] === null && pos.board[2] === null && pos.board[1] === null &&
            !isAttacked(pos.board, 4, attacker) && !isAttacked(pos.board, 3, attacker) && !isAttacked(pos.board, 2, attacker)
          ) {
            moves.push({ from: 4, to: 2, piece, captured: null, promotion: null, castle: 'q', epCapture: false })
          }
        }
      }
    } else if (type === 'R') {
      slideMoves(moves, pos, sq, ROOK_DIRS, piece)
    } else if (type === 'B') {
      slideMoves(moves, pos, sq, BISHOP_DIRS, piece)
    } else {
      slideMoves(moves, pos, sq, QUEEN_DIRS, piece)
    }
  }
  return moves
}

export function applyMove(pos: Position, move: Move): Position {
  const board = [...pos.board]
  const castling = { ...pos.castling }
  const mover = colorOf(move.piece)
  let ep = -1
  board[move.from] = null
  if (move.epCapture) {
    board[mover === 'w' ? move.to + 8 : move.to - 8] = null
  }
  board[move.to] = move.promotion ?? move.piece
  if (move.castle === 'k') {
    if (mover === 'w') {
      board[61] = 'R'
      board[63] = null
    } else {
      board[5] = 'r'
      board[7] = null
    }
  } else if (move.castle === 'q') {
    if (mover === 'w') {
      board[59] = 'R'
      board[56] = null
    } else {
      board[3] = 'r'
      board[0] = null
    }
  }
  if (move.piece === 'P' && move.to - move.from === -16) ep = move.from - 8
  if (move.piece === 'p' && move.to - move.from === 16) ep = move.from + 8
  if (move.piece === 'K') {
    castling.wk = false
    castling.wq = false
  }
  if (move.piece === 'k') {
    castling.bk = false
    castling.bq = false
  }
  if (move.from === 56 || move.to === 56) castling.wq = false
  if (move.from === 63 || move.to === 63) castling.wk = false
  if (move.from === 0 || move.to === 0) castling.bq = false
  if (move.from === 7 || move.to === 7) castling.bk = false
  return { board, turn: mover === 'w' ? 'b' : 'w', castling, ep }
}

export function children(pos: Position): Child[] {
  const result: Child[] = []
  for (const move of pseudoMoves(pos, pos.turn)) {
    const next = applyMove(pos, move)
    if (!isInCheck(next, pos.turn)) result.push({ move, next })
  }
  return result
}

export function legalMoves(pos: Position): Move[] {
  return children(pos).map((child) => child.move)
}

export function statusOf(pos: Position, moves?: readonly Move[]): GameStatus {
  const legal = moves ?? legalMoves(pos)
  if (legal.length === 0) return isInCheck(pos, pos.turn) ? 'checkmate' : 'stalemate'
  return isInCheck(pos, pos.turn) ? 'check' : 'playing'
}

/* ------------------------------------------------------------------ */
/* SAN                                                                 */
/* ------------------------------------------------------------------ */

export function moveToSan(pos: Position, move: Move): string {
  let san: string
  if (move.castle === 'k') {
    san = 'O-O'
  } else if (move.castle === 'q') {
    san = 'O-O-O'
  } else {
    const type = move.piece.toUpperCase()
    const dest = squareName(move.to)
    if (type === 'P') {
      san = move.captured !== null ? `${'abcdefgh'[move.from % 8]}x${dest}` : dest
      if (move.promotion !== null) san += `=${move.promotion.toUpperCase()}`
    } else {
      const rivals = legalMoves(pos).filter((m) => m.piece === move.piece && m.to === move.to && m.from !== move.from)
      let disambig = ''
      if (rivals.length > 0) {
        const sameFile = rivals.some((m) => m.from % 8 === move.from % 8)
        const sameRank = rivals.some((m) => Math.floor(m.from / 8) === Math.floor(move.from / 8))
        if (!sameFile) disambig = 'abcdefgh'[move.from % 8]
        else if (!sameRank) disambig = String(8 - Math.floor(move.from / 8))
        else disambig = squareName(move.from)
      }
      san = `${type}${disambig}${move.captured !== null ? 'x' : ''}${dest}`
    }
  }
  const nextStatus = statusOf(applyMove(pos, move))
  if (nextStatus === 'checkmate') san += '#'
  else if (nextStatus === 'check') san += '+'
  return san
}

/* ------------------------------------------------------------------ */
/* Evaluation                                                          */
/* ------------------------------------------------------------------ */

// Simplified piece-square tables (White's view, index 0 = a8).
const PST: Record<'P' | 'N' | 'B' | 'R' | 'Q' | 'K', readonly number[]> = {
  P: [
    0, 0, 0, 0, 0, 0, 0, 0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
    5, 5, 10, 25, 25, 10, 5, 5,
    0, 0, 0, 20, 20, 0, 0, 0,
    5, -5, -10, 0, 0, -10, -5, 5,
    5, 10, 10, -20, -20, 10, 10, 5,
    0, 0, 0, 0, 0, 0, 0, 0,
  ],
  N: [
    -50, -40, -30, -30, -30, -30, -40, -50,
    -40, -20, 0, 0, 0, 0, -20, -40,
    -30, 0, 10, 15, 15, 10, 0, -30,
    -30, 5, 15, 20, 20, 15, 5, -30,
    -30, 0, 15, 20, 20, 15, 0, -30,
    -30, 5, 10, 15, 15, 10, 5, -30,
    -40, -20, 0, 5, 5, 0, -20, -40,
    -50, -40, -30, -30, -30, -30, -40, -50,
  ],
  B: [
    -20, -10, -10, -10, -10, -10, -10, -20,
    -10, 0, 0, 0, 0, 0, 0, -10,
    -10, 0, 5, 10, 10, 5, 0, -10,
    -10, 5, 5, 10, 10, 5, 5, -10,
    -10, 0, 10, 10, 10, 10, 0, -10,
    -10, 10, 10, 10, 10, 10, 10, -10,
    -10, 5, 0, 0, 0, 0, 5, -10,
    -20, -10, -10, -10, -10, -10, -10, -20,
  ],
  R: [
    0, 0, 0, 0, 0, 0, 0, 0,
    5, 10, 10, 10, 10, 10, 10, 5,
    -5, 0, 0, 0, 0, 0, 0, 0,
    -5, 0, 0, 0, 0, 0, 0, 0,
    -5, 0, 0, 0, 0, 0, 0, 0,
    -5, 0, 0, 0, 0, 0, 0, 0,
    -5, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 5, 5, 0, 0, 0,
  ],
  Q: [
    -20, -10, -10, -5, -5, -10, -10, -20,
    -10, 0, 0, 0, 0, 0, 0, -10,
    -10, 0, 5, 5, 5, 5, 0, -10,
    -5, 0, 5, 5, 5, 5, 0, -5,
    0, 0, 5, 5, 5, 5, 0, -5,
    -10, 5, 5, 5, 5, 5, 0, -10,
    -10, 0, 5, 0, 0, 0, 0, -10,
    -20, -10, -10, -5, -5, -10, -10, -20,
  ],
  K: [
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -20, -30, -30, -40, -40, -30, -30, -20,
    -10, -20, -20, -20, -20, -20, -20, -10,
    20, 20, 0, 0, 0, 0, 20, 20,
    20, 30, 10, 0, 0, 10, 30, 20,
  ],
}

const MOBILITY_BONUS = 2

function attackCount(board: readonly Square[], sq: number, type: 'N' | 'B' | 'R' | 'Q'): number {
  const f = sq % 8
  const r = Math.floor(sq / 8)
  let count = 0
  if (type === 'N') {
    for (const [df, dr] of KNIGHT_DELTAS) {
      const nf = f + df
      const nr = r + dr
      if (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) count += 1
    }
    return count
  }
  const dirs = type === 'B' ? BISHOP_DIRS : type === 'R' ? ROOK_DIRS : QUEEN_DIRS
  for (const [df, dr] of dirs) {
    let nf = f + df
    let nr = r + dr
    while (nf >= 0 && nf < 8 && nr >= 0 && nr < 8) {
      count += 1
      if (board[nr * 8 + nf] !== null) break
      nf += df
      nr += dr
    }
  }
  return count
}

function evaluate(pos: Position): number {
  let score = 0
  for (let sq = 0; sq < 64; sq += 1) {
    const piece = pos.board[sq]
    if (piece === null) continue
    const white = colorOf(piece) === 'w'
    const type = piece.toUpperCase() as 'P' | 'N' | 'B' | 'R' | 'Q' | 'K'
    let value = VALUE[piece] + PST[type][white ? sq : sq ^ 56]
    if (type !== 'P' && type !== 'K') value += MOBILITY_BONUS * attackCount(pos.board, sq, type === 'N' ? 'N' : type === 'B' ? 'B' : type === 'R' ? 'R' : 'Q')
    score += white ? value : -value
  }
  return pos.turn === 'w' ? score : -score
}

/* ------------------------------------------------------------------ */
/* Alpha-beta search                                                   */
/* ------------------------------------------------------------------ */

const MATE = 100_000
const MAX_NODES = 12_000

function moveOrderScore(move: Move): number {
  if (move.captured === null) return 0
  return 10 * VALUE[move.captured] - VALUE[move.piece]
}

interface SearchCtx {
  nodes: number
}

function search(pos: Position, depth: number, alpha: number, beta: number, ctx: SearchCtx): number {
  ctx.nodes += 1
  if (depth <= 0 || ctx.nodes > MAX_NODES) return evaluate(pos)
  const kids = children(pos)
  if (kids.length === 0) return isInCheck(pos, pos.turn) ? -MATE + 1 : 0
  kids.sort((a, b) => moveOrderScore(b.move) - moveOrderScore(a.move))
  let best = -Infinity
  for (const kid of kids) {
    const score = -search(kid.next, depth - 1, -beta, -alpha, ctx)
    if (score > best) best = score
    if (best > alpha) alpha = best
    if (alpha >= beta) break
  }
  return best
}

/**
 * Best move for the side to move at the given search depth. Ties are broken
 * by an upfront shuffle, so equal-best moves vary lightly between calls.
 */
export function aiBestMove(pos: Position, depth: number): Move | null {
  const kids = children(pos)
  if (kids.length === 0) return null
  for (let i = kids.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[kids[i], kids[j]] = [kids[j], kids[i]]
  }
  kids.sort((a, b) => moveOrderScore(b.move) - moveOrderScore(a.move))
  const ctx: SearchCtx = { nodes: 0 }
  let best = kids[0]
  let alpha = -Infinity
  for (const kid of kids) {
    const score = -search(kid.next, depth - 1, -Infinity, -alpha, ctx)
    if (score > alpha) {
      alpha = score
      best = kid
    }
  }
  return best.move
}

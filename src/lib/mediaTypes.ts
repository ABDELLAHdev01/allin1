/**
 * Shared dataset contract for the random picker tools (movies, series,
 * anime, songs). Datasets are fully offline — the pool ships with the app,
 * so picking works with zero network access.
 */
export interface MediaPick {
  /** URL-safe slug used in ?pick=<id> share deep links. */
  id: string
  title: string
  /** Release year (movies/series/anime) or original release year (songs). */
  year: number
  /** One to three genre labels; the filter chips are derived from these. */
  genres: string[]
  /** Director, creator, studio or artist — label depends on the tool. */
  creator: string
  /** One or two factual sentences, 90–200 characters, spoiler-free. */
  description: string
}

/** Canonical genre vocabulary per picker — chips are derived from the data. */
export const MOVIE_GENRES = [
  'Action',
  'Adventure',
  'Animation',
  'Comedy',
  'Crime',
  'Drama',
  'Fantasy',
  'Horror',
  'Romance',
  'Sci-Fi',
  'Thriller',
  'Western',
] as const

export const SERIES_GENRES = [
  'Comedy',
  'Crime',
  'Drama',
  'Fantasy',
  'Historical',
  'Horror',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Teen',
  'Thriller',
] as const

export const ANIME_GENRES = [
  'Action',
  'Adventure',
  'Comedy',
  'Drama',
  'Fantasy',
  'Mecha',
  'Mystery',
  'Romance',
  'Sci-Fi',
  'Shonen',
  'Slice of Life',
  'Sports',
] as const

export const SONG_GENRES = [
  'Pop',
  'Rock',
  'Hip-Hop',
  'R&B',
  'Electronic',
  'Country',
  'Metal',
  'Indie',
  'Funk',
  'Soul',
  'Reggae',
  'Dance',
] as const

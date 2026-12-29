/**
 * Uniform random integer in [0, maxExclusive) drawn from the platform CSPRNG.
 *
 * Rejection sampling keeps every value equally likely — a plain
 * `getRandomValues() % max` would bias the low end of the range because
 * 2^32 is rarely an exact multiple of `maxExclusive`.
 */
export function secureRandomBelow(maxExclusive: number): number {
  if (!Number.isInteger(maxExclusive) || maxExclusive <= 0) {
    throw new RangeError(`maxExclusive must be a positive integer, got ${maxExclusive}`)
  }
  const draw = new Uint32Array(1)
  const limit = Math.floor(0x1_0000_0000 / maxExclusive) * maxExclusive
  for (;;) {
    globalThis.crypto.getRandomValues(draw)
    const value = draw[0]
    if (value < limit) return value % maxExclusive
  }
}

export function deriveSeed(seed, label) {
  let hash = 2166136261
  for (const letter of seed + ':' + label) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619)
  return hash >>> 0
}

export const createRng = seed => ({ state: seed >>> 0 })

// Mulberry32. Only the Weyl sequence is persistent.
export function nextFloat(rng) {
  rng.state = (rng.state + 0x6d2b79f5) >>> 0
  let v = Math.imul(rng.state | 1, rng.state ^ (rng.state >>> 15))
  v ^= v + Math.imul(61 | v, v ^ (v >>> 7))
  return ((v ^ (v >>> 14)) >>> 0) / 4294967296
}

export const nextInt = (rng, lo, hi) => Math.floor(nextFloat(rng) * (1 + hi - lo)) + lo
export const pick = (rng, items) => items[nextInt(rng,0,items.length-1)]

export function shuffleInPlace(rng, items) {
  for (let n = items.length; n > 1; n--) {
    const swap = nextInt(rng,0,n-1)
    const held = items[swap]
    items[swap] = items[n-1]
    items[n-1] = held
  }
  return items
}

import test from 'node:test'
import assert from 'node:assert/strict'
import { createRng, shuffleInPlace } from '../game/src/rng.js'

test('all four-card permutations occur with a plausible frequency', t => {
  const counts = new Map(), rng = createRng(71)
  for (let i = 0; i < 24000; i++) {
    const cards = [1,2,3,4]
    shuffleInPlace(rng, cards)
    const key = cards.join('')
    counts.set(key, 1 + (counts.get(key) ?? 0))
  }
  const chi = [...counts.values()].reduce((a,n) => a + (n-1000)**2 / 1000, 0)
  t.diagnostic('24000 shuffles, chi-square ' + chi.toFixed(3))
  assert.equal(counts.size, 24)
  assert.ok(chi < 41.6)
})

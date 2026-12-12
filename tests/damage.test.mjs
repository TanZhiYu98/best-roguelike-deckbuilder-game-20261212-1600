import test from 'node:test'
import assert from 'node:assert/strict'
import { computeAttackDamage, takeHit } from '../game/src/statuses.js'

test('Edge precedes Brittle and Soaked, each rounded down, then block', () => {
  const attacker = {statuses:{edge:2,brittle:1}}
  const victim = {statuses:{soaked:1},block:4,hp:10}
  assert.equal(computeAttackDamage(attacker,victim,6),9)
  assert.equal(computeAttackDamage(attacker,victim,5),7)
  assert.equal(takeHit(victim,9),5)
  assert.deepEqual([victim.block,victim.hp],[0,5])
})

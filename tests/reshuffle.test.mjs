import test from 'node:test'
import assert from 'node:assert/strict'
import { battle } from './battle.mjs'
import { checkZones, drawCards, moveCard } from '../game/src/deck-zones.js'
import { playCard, endPlayerTurn } from '../game/src/combat.js'

test('draw five with only three in discard, stop when both piles empty', () => {
  const c = battle('brace oarStrike gaffHook')
  for (const uid of [1,2,3]) moveCard(c,uid,'hand','discard')
  drawCards(c,5)
  assert.equal(c.zones.hand.length,3)
  assert.equal(c.zones.deck.length + c.zones.discard.length,0)
  const before = structuredClone(c)
  drawCards(c,2)
  assert.deepEqual(c,before)
  checkZones(c)
})

test('limbo keeps Cast the Net out of its own reshuffle', () => {
  const c = battle('castTheNet brace')
  moveCard(c,2,'hand','discard')
  assert.ok(playCard(c,1).ok)
  assert.deepEqual(c.zones.hand,[2])
  assert.deepEqual(c.zones.discard,[1])
  checkZones(c)
})

test('ten Moored cards stay, overflow washes into discard', () => {
  const c = battle(Array(15).fill('mooredGuard').join(' '))
  drawCards(c,5)
  endPlayerTurn(c)
  assert.equal(c.zones.hand.length,10)
  assert.equal(c.zones.discard.length,5)
  assert.ok(c.log.includes('washed overboard'))
  checkZones(c)
})

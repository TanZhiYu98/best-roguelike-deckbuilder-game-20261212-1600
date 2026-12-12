import test from 'node:test'
import assert from 'node:assert/strict'
import { battle } from './battle.mjs'
import { checkZones } from '../game/src/deck-zones.js'
import { playCard } from '../game/src/combat.js'
import { triggerEffects } from '../game/src/relics.js'

test('cyclic block and Tide chain stops at 64, cleans up limbo', t => {
  const c = battle('brace')
  const loop = (_,signal) => {
    if (signal === 'block') return [{op:'gainTide',n:1}]
    if (signal === 'tide') return [{op:'block',amount:1}]
    return []
  }
  const result = playCard(c,1,null,loop)
  assert.equal(result.resolved,64)
  assert.ok(c.log.includes('trigger cap reached'))
  t.diagnostic(c.log.at(-1)+' after '+result.resolved+' operations')
  checkZones(c)
})

test('relics then powers then enemies from left to right', () => {
  const c = battle('brace',['brineImpA','brineImpB'],['stormGlass','gullFeather'])
  c.tide = 5
  c.player.powers.push({id:'springTide',amount:1},{id:'springTide',amount:2})
  c.enemies.forEach((e,i) => e.triggers = {start:[{op:'block',amount:i+1}]})
  assert.deepEqual(triggerEffects(c,'start').map(e=>[e.op,e.n ?? e.amount]),
    [['draw',2],['gainEnergy',1],['gainTide',1],['gainTide',2],['block',1],['block',2]])
})

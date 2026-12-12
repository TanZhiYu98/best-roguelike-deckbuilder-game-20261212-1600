import test from 'node:test'
import assert from 'node:assert/strict'
import { CARD_DEFS, getCardDef, cardRulesText } from '../game/src/cards.js'
import { ENEMY_DEFS, ENCOUNTERS } from '../game/src/enemies.js'
import { RELIC_DEFS } from '../game/src/relics.js'

test('complete pool, readable upgrades and supported effects', () => {
  assert.equal(Object.keys(RELIC_DEFS).length, 7)
  assert.equal(Object.keys(CARD_DEFS).length, 28)
  const vocabulary = 'damage damageAll block apply draw gainEnergy gainTide ebb addCard sinkFromHand doubleStatus drawIfTargetHas gainPower'.split(' ')
  for (const id of Object.keys(CARD_DEFS)) {
    for (const plus of [false,true]) {
      const def = getCardDef(id,plus)
      assert.ok(cardRulesText(def).length)
      for (const effect of def.ops) assert.ok(vocabulary.includes(effect.op),id)
      if (plus && id !== 'brine') {
        const old = CARD_DEFS[id]
        assert.ok(old.cost > def.cost || cardRulesText(old) !== cardRulesText(def), id)
      }
    }
  }
})

test('six build paths span rarities', () => {
  for (const plan of [
    'gaffHook drowningPull saltTheWound', 'sharpenedOar harpoonVolley riptide',
    'undertowStrike kelpWrap springTide', 'stormSurge bilgePump floodTheHold',
    'highWater maelstromHeart bailOut', 'barnacleHide mooredGuard breakwater'
  ]) {
    const ids = plan.split(' ')
    assert.ok(new Set(ids).size >= 3)
    assert.ok(new Set(ids.map(id => CARD_DEFS[id].rarity)).size >= 2)
  }
})

test('encounter health budgets', () => {
  const bounds = {early:[[28,38],[36,44]], late:[[44,58],[62,70]], elite:[[78,90]], boss:[[160,160]]}
  for (const [tier, groups] of Object.entries(ENCOUNTERS)) {
    for (const group of groups) {
      const [min,max] = bounds[tier][group.length-1]
      const total = i => group.reduce((sum,id) => sum + ENEMY_DEFS[id].hp[i],0)
      assert.ok(total(0) >= min && total(1) <= max, group.join())
    }
  }
})

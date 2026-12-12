import test from 'node:test'
import assert from 'node:assert/strict'
import { createRun, dispatch, hashRunState } from '../game/src/run.js'
import { createRng } from '../game/src/rng.js'
import { randomLegalPolicy } from '../game/src/autoplay.js'
import { checkZones } from '../game/src/deck-zones.js'

test('10,000 complete player turns preserve every copy after every action', t => {
  let turns = 0, actions = 0, seed = 0
  const rng = createRng(8509)
  while (turns < 10000) {
    const r = createRun(++seed)
    let high = 0
    while (turns < 10000 && !['defeat','victory'].includes(r.screen)) {
      const a = randomLegalPolicy(r,rng)
      const before = r.screen === 'combat' ? r.combat : null
      const result = dispatch(r,a)
      assert.ok(result.ok,JSON.stringify({seed,a,reason:result.reason}))
      actions++
      if (a.type === 'endTurn' || (a.type === 'play' && before.outcome)) turns++
      if (before) checkZones(before)
      if (r.combat && r.combat !== before) checkZones(r.combat)
      const uids = r.deck.map(copy=>copy.uid)
      assert.equal(new Set(uids).size,uids.length)
      assert.ok(r.nextUid>=high && Math.max(...uids)<r.nextUid)
      high = r.nextUid
    }
  }
  t.diagnostic([seed+' seeds',turns+' turns',actions+' actions checked'].join(', '))
})

test('invalid dispatch leaves canonical state untouched', () => {
  const r = createRun(21)
  dispatch(r,{type:'start'})
  dispatch(r,{type:'travel',nodeId:r.chart.rows[0][0].id})
  for (const a of [{type:'play',uid:777},{type:'start'},{type:'pickCard',index:0}]) {
    const previous = hashRunState(r)
    assert.equal(dispatch(r,a).ok,false)
    assert.equal(hashRunState(r),previous)
  }
  r.combat.phase = 'enemy'
  assert.equal(dispatch(r,{type:'play',uid:r.combat.zones.hand[0]}).ok,false)
})

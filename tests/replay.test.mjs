import test from 'node:test'
import assert from 'node:assert/strict'
import { createRun, dispatch, hashRunState } from '../game/src/run.js'
import { greedyPolicy, autoplayUntil } from '../game/src/autoplay.js'

test('twenty recorded voyages replay to identical final hashes', t => {
  for (let seed=1; seed<=20; seed++) {
    const original = createRun(seed), replay = createRun(seed), actions = []
    autoplayUntil(original,r => {
      const action = greedyPolicy(r)
      actions.push(action)
      return action
    })
    assert.ok(['victory','defeat'].includes(original.screen))
    for (const a of actions) assert.ok(dispatch(replay,a).ok)
    assert.equal(hashRunState(original),hashRunState(replay))
    if (seed === 1) t.diagnostic('seed 1 • '+actions.length+' actions • '+hashRunState(original)+' = '+hashRunState(replay))
  }
})

import test from 'node:test'
import assert from 'node:assert/strict'
import { battle } from './battle.mjs'
import { playCard, endPlayerTurn, aliveEnemies } from '../game/src/combat.js'
import { intentPreview } from '../game/src/intents.js'

test('reject costs, Brine, missing cards, invalid targets and enemy phase atomically', () => {
  const c = battle('brine oarStrike brace lighthouseBeam',['brineImpA','brineImpB'])
  c.enemies[0].hp = 0
  c.energy = 1
  const [dead,live] = c.enemies.map(e => e.uid)
  assert.deepEqual(aliveEnemies(c).map(e => e.uid),[live])
  for (const [id,target] of [[1],[4,live],[2,dead],[2],[2,100],[99],[3,live],[3,'enemy']]) {
    const saved = structuredClone(c)
    assert.equal(playCard(c,id,target).ok,false)
    assert.deepEqual(c,saved)
  }
  c.phase = 'enemy'
  assert.equal(playCard(c,2,live).ok,false)
})

test('volley stops on first lethal hit, reward cannot re-trigger', () => {
  const c = battle('harpoonVolley')
  c.enemies[0].hp = 3
  playCard(c,1,c.enemies[0].uid)
  assert.equal(c.events.filter(e=>e.kind === 'damage').length,1)
  assert.equal(c.outcome,'won')
  assert.equal(endPlayerTurn(c).ok,false)
})

test('only keyword Sink activates the Heart, including Brine via Bail Out', () => {
  const c = battle('maelstromHeart bailOut brine readTheSwell')
  c.energy = 4
  c.enemies[0].hp = 9
  playCard(c,1)
  assert.equal(c.player.block,0)
  playCard(c,2)
  assert.equal(c.player.block,9)
  playCard(c,4)
  assert.equal(c.outcome,'won')
  assert.deepEqual(c.zones.sunk,[1,3,4])
})

test('intent includes status expiry, block reduces actual injury', () => {
  for (const soaked of [0,1,2]) {
    const c = battle('brace')
    c.player.statuses.soaked = soaked
    c.enemies[0].statuses.brittle = 1
    playCard(c,1)
    const {value} = intentPreview(c.enemies[0],c)
    endPlayerTurn(c)
    assert.equal(70-c.player.hp,Number(value)-5)
  }
})

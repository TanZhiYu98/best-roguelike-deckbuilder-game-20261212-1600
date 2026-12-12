import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { stageShot } from '../game/src/shots.js'
import { dispatch, legalActions, hashRunState, createRun } from '../game/src/run.js'
import { greedyPolicy, autoplayUntil } from '../game/src/autoplay.js'
import { definition, upgradeCard } from '../game/src/cards.js'
import { checkZones } from '../game/src/deck-zones.js'
import { playCard, endPlayerTurn } from '../game/src/combat.js'
import { battle } from './battle.mjs'

test('Swell keeps Tide and Ebb consumes the whole gauge', () => {
  const c=battle('stormSurge undertowStrike readTheSwell highWater')
  c.energy=4
  for (const id of [3,4]) assert.ok(playCard(c,id).ok)
  assert.equal(c.tide,4)
  const enemy=c.enemies[0]
  playCard(c,2,enemy.uid)
  assert.equal(c.tide,4)
  assert.equal(enemy.maxHp-enemy.hp,9)
  playCard(c,1,enemy.uid)
  assert.equal(c.tide,0)
  assert.equal(enemy.maxHp-enemy.hp,25)
  checkZones(c)
})

test('Flood the Hold+ is free and draws exactly one card per Tide spent', () => {
  for (let tide=0; tide<=5; tide++) {
    const c=battle(Array(15).fill('floodTheHold').join(' '))
    const uid=c.zones.hand[0]
    upgradeCard(c.cards[uid])
    c.tide=tide
    c.energy=0
    const remaining=c.zones.deck.length
    assert.ok(playCard(c,uid).ok)
    assert.equal(remaining-c.zones.deck.length,tide)
    assert.equal(c.energy,Math.floor(tide/2))
    assert.equal(c.tide,0)
    checkZones(c)
  }
})

test('Salt Jar adds duration once, Edge benefits every hit of the volley', () => {
  const c=battle('gaffHook sharpenedOar harpoonVolley',['chorister'],['saltJar'])
  c.energy=4
  const foe=c.enemies[0]
  playCard(c,1,foe.uid)
  assert.equal(foe.statuses.soaked,2)
  playCard(c,2)
  playCard(c,3,foe.uid)
  assert.equal(foe.maxHp-foe.hp,5+3*9)
  endPlayerTurn(c)
  assert.equal(foe.statuses.soaked,1)
  assert.equal(c.created,2)
  checkZones(c)
})

test('boss inserts Brine and enrages exactly once, then resumes the interrupted cycle', () => {
  const c=battle('brace',['undertow'])
  const boss=c.enemies[0]
  boss.hp=80
  endPlayerTurn(c)
  assert.equal(boss.intent.label,'Rage Maw')
  assert.equal(c.zones.hand.filter(id=>c.cards[id].defId==='brine').length,2)
  endPlayerTurn(c)
  assert.equal(boss.intent.label,'Crushing Fathom')
  endPlayerTurn(c)
  assert.equal(boss.intent.label,'Recede')
  checkZones(c)
})

test('room purchases and upgrades affect only the chosen copy and cannot repeat', () => {
  const r=createRun(2)
  autoplayUntil(r,greedyPolicy,r=>r.screen==='shop')
  const sale=legalActions(r).find(a=>a.type==='buy')
  const {price,defId}=r.shop.stock[sale.slot]
  const start=r.pearls, next=r.nextUid
  assert.ok(dispatch(r,sale).ok)
  assert.equal(r.pearls,start-price)
  assert.deepEqual(r.deck.at(-1),{uid:next,defId,upgraded:false})
  assert.equal(dispatch(r,sale).ok,false)
  const nextRun=createRun(2)
  autoplayUntil(nextRun,greedyPolicy,r=>r.screen==='lighthouse')
  const upgrade=greedyPolicy(nextRun)
  assert.equal(upgrade.choice,'upgrade')
  assert.ok(dispatch(nextRun,upgrade).ok)
  assert.ok(nextRun.deck.find(c=>c.uid===upgrade.uid).upgraded)
  assert.equal(dispatch(nextRun,upgrade).ok,false)
})

test('reward is single-use, skip preserves deck and invalid index is atomic', () => {
  const r=createRun(45)
  autoplayUntil(r,greedyPolicy,r=>r.screen==='reward')
  const hash=hashRunState(r)
  assert.equal(dispatch(r,{type:'pickCard',index:3}).ok,false)
  assert.equal(hashRunState(r),hash)
  assert.ok(dispatch(r,{type:'skipReward'}).ok)
  assert.equal(r.deck.length,10)
  assert.equal(dispatch(r,{type:'pickCard',index:0}).ok,false)
})

test('all four screenshots are reproducible decisions in ongoing voyages', () => {
  const manifest=JSON.parse(readFileSync(new URL('../shots.json',import.meta.url)))
  const runs=manifest.map(({query})=>{
    const p=new URLSearchParams(query)
    const bookmark=()=>stageShot(p.get('shot'),Number(p.get('seed')))
    const run=bookmark()
    assert.equal(hashRunState(run),hashRunState(bookmark()))
    assert.ok(legalActions(run).length>1)
    return run
  })
  assert.deepEqual(runs.map(r=>r.screen),['combat','map','reward','combat'])
  const [cover,map,reward,boss]=runs
  const c=cover.combat
  const strike=c.zones.hand.find(id=>definition(c.cards[id]).id==='undertowStrike')
  assert.equal(c.enemies[1].hp,14)
  assert.ok(dispatch(cover,{type:'play',uid:strike,targetUid:c.enemies[1].uid}).ok)
  assert.equal(c.enemies[1].hp,0)
  assert.equal(c.energy,0)
  checkZones(c)
  assert.equal(map.visited.length,3)
  assert.equal(new Set(reward.reward.cards).size,3)
  assert.equal(boss.combat.enemies[0].intent.dmg,22)
  assert.equal(boss.floor,8)
  const fight=boss.combat, target=fight.enemies[0].uid
  assert.ok(fight.events.some(e=>e.kind==='damage' && e.targetUid===target && e.amount>0))
  assert.ok(fight.zones.hand.every(uid=>fight.cards[uid].defId!=='brine'))
  assert.ok(legalActions(boss).some(a=>a.targetUid===target && fight.cards[a.uid].defId==='stormSurge'))
})

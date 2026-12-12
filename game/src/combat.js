import { createRng, shuffleInPlace } from './rng.js'
import { definition } from './cards.js'
import { chooseNextIntent } from './intents.js'
import { spawnEnemy, ENCOUNTERS } from './enemies.js'
import { applyStatus, tickStatuses } from './statuses.js'
import { addCard, drawCards, moveCard } from './deck-zones.js'
import { resolveOps, strike } from './effects.js'

export const aliveEnemies = c => c.enemies.filter(e => e.hp > 0)
const signal = name => ({op:'signal',name})
const reject = reason => ({ok:false,reason})

export function createCombat(run,encounterIds,seed) {
  const rng = createRng(seed)
  const c = {
    turn:0,energy:0,maxEnergy:3,tide:+run.relics.includes('brassCompass'),relics:run.relics.slice(),
    player:{uid:0,hp:run.hp,maxHp:run.maxHp,block:0,statuses:{},powers:[]},
    enemies:encounterIds.map((id,i) => spawnEnemy(rng,id,-i-1)),
    cards:Object.fromEntries(run.deck.map(copy => [copy.uid,{...copy}])),
    zones:{deck:shuffleInPlace(rng,run.deck.map(copy => copy.uid)),hand:[],discard:[],sunk:[],limbo:[]},
    nextUid:run.nextUid,initialSize:run.deck.length,created:0,rng,
    log:[],events:[],outcome:null,resolved:0
  }
  if (c.relics.includes('whetstone')) c.player.statuses.edge = 1
  const tier = Object.keys(ENCOUNTERS).find(k=>ENCOUNTERS[k].some(ids=>ids[0]===encounterIds[0]))
  c.light = c.relics.includes('brassCompass') ? ({late:1,elite:2,boss:5}[tier] || 0) : 0
  if (c.light) applyStatus(c.player,'edge',c.light)
  for (const e of c.enemies) chooseNextIntent(e,c)
  startPlayerTurn(c)
  return c
}

export function startPlayerTurn(c) {
  c.phase = 'player'
  c.turn++
  c.cardsPlayedThisTurn = 0
  c.player.block = c.light * 2
  c.energy = c.maxEnergy
  c.tide = Math.min(5,c.tide+1)
  drawCards(c,5)
  resolveOps(c,[signal('start')])
}

export function canPlayCard(c,uid,targetUid) {
  if (c.outcome || c.phase !== 'player') return reject('Wait for your turn')
  if (!c.zones.hand.includes(uid)) return reject('Card is not in hand')
  const def = definition(c.cards[uid])
  if (def.cost == null) return reject('Brine cannot be played')
  if (def.cost > c.energy) return reject('Need more energy')
  if (def.target === 'enemy') {
    if (!c.enemies.some(e => e.uid === targetUid && e.hp > 0)) return reject('Select a living foe')
  } else if (targetUid != null) return reject('This card needs no target')
  return {ok:true}
}

export function playCard(c,uid,targetUid,hooks) {
  const valid = canPlayCard(c,uid,targetUid)
  if (!valid.ok) return valid
  const copy = c.cards[uid], def = definition(copy)
  c.resolved = 0
  c.events = [{kind:'cardPlayed',uid,targetUid}]
  moveCard(c,uid,'hand','limbo')
  c.energy -= def.cost
  c.cardsPlayedThisTurn++
  const ctx = {sourceUid:uid,targetUid,isUpgraded:copy.upgraded}
  resolveOps(c,[...def.ops,signal('play')],ctx,hooks)
  moveCard(c,uid,'limbo',def.sink || def.type === 'power' ? 'sunk' : 'discard')
  if (def.sink && c.resolved < 64) resolveOps(c,[signal('sink')],ctx,hooks)
  if (!aliveEnemies(c).length) c.outcome = 'won'
  return {ok:true,resolved:c.resolved}
}

export function endPlayerTurn(c) {
  if (c.outcome || c.phase !== 'player') return reject('Turn already ended')
  c.phase = 'enemy'
  c.events = []
  c.resolved = 0
  for (const id of [...c.zones.hand]) {
    if (!definition(c.cards[id]).moored) moveCard(c,id,'hand','discard')
  }
  resolveOps(c,[signal('end')])
  tickStatuses(c.player)
  runEnemyTurn(c)
  if (!c.outcome) startPlayerTurn(c)
  return {ok:true}
}

export function runEnemyTurn(c) {
  for (const enemy of aliveEnemies(c)) {
    enemy.block = 0
    const m = enemy.intent
    c.events.push({kind:'intent',sourceUid:enemy.uid,text:m.label})
    if (m.dmg) strike(c,enemy,c.player,m.dmg,m.hits)
    if (!c.player.hp) {
      c.outcome = 'lost'
      return
    }
    if (m.block) enemy.block = m.block
    if (m.edge) applyStatus(enemy,'edge',m.edge)
    for (const effect of ['brittle','soaked']) {
      if (m[effect]) applyStatus(c.player,effect,m[effect])
    }
    for (let i=0; i<m.brine; i++) addCard(c,'brine',m.zone)
    if (m.summon) c.enemies.push(spawnEnemy(c.rng,m.summon,-1-c.enemies.length))
    tickStatuses(enemy)
  }
  for (const enemy of aliveEnemies(c)) chooseNextIntent(enemy,c)
}

import { createRng, deriveSeed, pick } from './rng.js'
import { generateSeaChart, reachableNodes, nodeAt } from './sea-chart.js'
import { createCombat, canPlayCard, playCard, endPlayerTurn, aliveEnemies } from './combat.js'
import { ENCOUNTERS } from './enemies.js'
import { definition } from './cards.js'
import { rollCardReward, rollPearls, rollRelic, addToDeck } from './rewards.js'
import { createShop, buyShopItem, removeCardForPearls, lighthouseHeal, lighthouseUpgrade, shrineChoice } from './rooms.js'

export function createRun(seed) {
  seed >>>= 0
  const rngs = {}
  for (const label of ['map','reward','shop','event','encounter']) rngs[label] = createRng(deriveSeed(seed,label))
  const r = {
    seed,rngs,screen:'title',hp:70,maxHp:70,pearls:40,deck:[],nextUid:1,relics:['brassCompass'],
    chart:generateSeaChart(rngs.map),position:null,visited:[],floor:-1,previous:'',
    combat:null,reward:null,shop:null,stats:{cleared:0,battles:0,turns:0}
  }
  for (const id of ['oarStrike','brace']) for (let i=0;i<4;i++) addToDeck(r,id)
  addToDeck(r,'gaffHook')
  addToDeck(r,'readTheSwell')
  return r
}

export function legalActions(r) {
  const out = []
  switch (r.screen) {
    case 'title': return [{type:'start'}]
    case 'map': return reachableNodes(r.chart,r.position).map(nodeId=>({type:'travel',nodeId}))
    case 'combat': {
      const c = r.combat
      if (c.phase !== 'player' || c.outcome) return []
      for (const uid of c.zones.hand) {
        const d = definition(c.cards[uid])
        if (d.target === 'enemy') {
          for (const foe of aliveEnemies(c)) {
            if (canPlayCard(c,uid,foe.uid).ok) out.push({type:'play',uid,targetUid:foe.uid})
          }
        } else if (canPlayCard(c,uid).ok) out.push({type:'play',uid})
      }
      return [...out,{type:'endTurn'}]
    }
    case 'reward': return [...r.reward.cards.map((_,index)=>({type:'pickCard',index})),{type:'skipReward'}]
    case 'shop':
      r.shop.stock.forEach((item,slot)=>{
        if (!item.sold && item.price<=r.pearls) out.push({type:'buy',slot})
      })
      if (!r.shop.removed && r.pearls>=60 && r.deck.length>1)
        for (const {uid} of r.deck) out.push({type:'removeCard',uid})
      return [...out,{type:'leave'}]
    case 'lighthouse':
      for (const copy of r.deck) if (!copy.upgraded) out.push({type:'rest',choice:'upgrade',uid:copy.uid})
      return [...out,{type:'rest',choice:'heal'}]
    case 'shrine':
      if (r.deck.some(copy=>!copy.upgraded)) out.push({type:'shrine',choice:'carve'})
      if (r.hp>6 && r.deck.length>1) for (const {uid} of r.deck) out.push({type:'shrine',choice:'cut',uid})
      return [...out,{type:'shrine',choice:'row'}]
    case 'victory': case 'defeat': return [{type:'newVoyage'}]
  }
}

function travel(r,nodeId) {
  const node = nodeAt(r.chart,nodeId)
  r.position = nodeId
  r.floor = node.row
  r.visited.push(nodeId)
  r.screen = node.type
  if (node.type === 'shop') r.shop = createShop(r.rngs.shop,r.relics)
  if (['fight','elite','boss'].includes(node.type)) {
    const tier = node.type === 'fight' ? (r.floor<3 ? 'early' : 'late') : node.type
    const pool = ENCOUNTERS[tier]
    const enemies = pick(r.rngs.encounter,pool.filter(ids=>pool.length===1 || ids[0]!==r.previous))
    r.previous = enemies[0]
    r.combat = createCombat(r,enemies,deriveSeed(r.seed,'combat:'+r.floor))
    r.screen = 'combat'
  }
}

function finishCombat(r,c) {
  r.stats.turns += c.turn
  r.combat = null
  if (c.outcome === 'lost') {
    r.screen = 'defeat'
    return
  }
  r.stats.battles++
  if (r.relics.includes('coralIdol')) r.hp = Math.min(r.hp+4,r.maxHp)
  const tier = nodeAt(r.chart,r.position).type
  if (tier === 'boss') {
    r.screen = 'victory'
    r.stats.cleared++
    return
  }
  const rng = r.rngs.reward
  const pearls = rollPearls(rng,tier)
  const relic = tier === 'elite' ? rollRelic(rng,r.relics) : null
  if (relic) r.relics.push(relic)
  r.pearls += pearls
  r.reward = {pearls,relic,cards:rollCardReward(rng,tier)}
  r.screen = 'reward'
}

export function dispatch(r,a) {
  if (r.screen === 'combat') {
    const c = r.combat
    const result = a.type === 'play' ? playCard(c,a.uid,a.targetUid)
      : a.type === 'endTurn' ? endPlayerTurn(c) : {ok:false,reason:'In battle'}
    if (!result.ok) return {...result,events:[]}
    r.hp = c.player.hp
    r.nextUid = c.nextUid
    if (c.outcome) finishCombat(r,c)
    return {ok:true,events:c.events}
  }
  const match = legalActions(r).some(option=>Object.keys(option).every(k=>a[k]===option[k]))
  if (!match) return {ok:false,reason:'Unavailable action',events:[]}
  switch (a.type) {
    case 'newVoyage': Object.assign(r,createRun(r.seed+1)); r.screen='map'; break
    case 'start': r.screen='map'; break
    case 'travel': travel(r,a.nodeId); break
    case 'buy': buyShopItem(r,a.slot); break
    case 'removeCard': removeCardForPearls(r,a.uid); break
    default:
      if (a.type === 'pickCard') addToDeck(r,r.reward.cards[a.index])
      if (a.type === 'rest') a.choice==='heal' ? lighthouseHeal(r) : lighthouseUpgrade(r,a.uid)
      if (a.type === 'shrine') shrineChoice(r,a.choice,a.uid)
      r.screen='map'
      r.stats.cleared++
      r.reward = r.shop = null
  }
  return {ok:true,events:r.combat?.events ?? []}
}

export function hashRunState(run) {
  const state = JSON.stringify(run,(key,value)=>{
    if (key==='log' || key==='events') return undefined
    if (!value || typeof value!=='object' || Array.isArray(value)) return value
    return Object.fromEntries(Object.keys(value).sort().map(k=>[k,value[k]]))
  })
  let result = 0x811c9dc5
  for (const byte of new TextEncoder().encode(state)) result = Math.imul(result^byte,0x1000193)
  return (result>>>0).toString(16).padStart(8,'0')
}

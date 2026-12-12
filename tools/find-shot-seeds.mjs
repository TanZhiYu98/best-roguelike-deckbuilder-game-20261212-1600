import { stageShot, SHOT_NAMES } from '../game/src/shots.js'
import { CARD_DEFS } from '../game/src/cards.js'
import { nodeAt, reachableNodes } from '../game/src/sea-chart.js'

const qualifies={
  combat:r=>{
    const c=r.combat
    if (!c || c.turn!==2 || !c.enemies[1].statuses.soaked || c.energy<1 || c.tide<2 || !c.zones.deck.length) return false
    const ids=c.zones.hand.map(key=>c.cards[key].defId)
    return ids.length===5 && new Set(ids).size===5 && ids.includes('undertowStrike') && ids.includes('saltTheWound')
  },
  map:r=>{
    if (r.screen!=='map') return false
    const type=id=>nodeAt(r.chart,id).type
    const choices=reachableNodes(r.chart,r.position).map(type)
    return r.visited.some(id=>type(id)!=='fight') && new Set(choices).size>=2 &&
      r.chart.rows.flat().length>=27 && new Set(r.chart.rows.slice(4).flat().map(n=>n.type)).size===6
  },
  reward:r=>{
    if (!r.reward || r.reward.relic || r.deck.length!==12) return false
    const options=r.reward.cards.map(id=>CARD_DEFS[id])
    return new Set(options.map(o=>o.type)).size===3 && new Set(options.map(o=>o.rarity)).size===3 &&
      options.some(d=>d.rarity==='rare') && options.some(d=>d.id==='lighthouseBeam' || d.id==='maelstromHeart')
  },
  boss:r=>{
    if (!r.combat || r.hp<30 || r.combat.enemies[0].intent.label!=='Crushing Fathom') return false
    const hand=r.combat.zones.hand.map(uid=>r.combat.cards[uid].defId)
    return hand.length===5 && hand.includes('brine') && new Set(hand).size===4 &&
      hand.some(id=>CARD_DEFS[id].rarity==='rare') && r.relics.length>=2
  }
}
for (const name of SHOT_NAMES) {
  let found=false
  for (let seed=1;seed<=2000;seed++) {
    const r=stageShot(name,seed)
    if (!qualifies[name](r)) continue
    console.log(name,seed,'HP',r.hp,'rooms',r.visited,'cards',r.combat?.zones.hand.map(id=>r.combat.cards[id].defId) ?? r.reward?.cards ?? r.chart.rows[3].map(n=>n.type))
    found=true
    break
  }
  if (!found) {console.log('No match for '+name); process.exitCode=1}
}

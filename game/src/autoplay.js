import { dispatch, legalActions } from './run.js'
import { CARD_DEFS, definition, effectAmount } from './cards.js'
import { computeAttackDamage } from './statuses.js'
import { intentPreview } from './intents.js'
import { nodeAt } from './sea-chart.js'
import { aliveEnemies } from './combat.js'
import { pick } from './rng.js'

export const randomLegalPolicy = (r,rng) => pick(rng,legalActions(r))

function best(actions,score) {
  let high = -Infinity, choice
  for (const a of actions) {
    const points = score(a)
    if (points>high) {
      high = points
      choice = a
    }
  }
  return choice
}

function choosePlay(c,actions,policy) {
  const foes = aliveEnemies(c)
  const threat = new Map(foes.map(e=>[e.uid,intentPreview(e,c).total]))
  const incoming = Math.max(0,[...threat.values()].reduce((a,b)=>a+b,0)-c.player.block)
  return best(actions,a=>{
    if (a.type === 'endTurn') return 0
    const d = definition(c.cards[a.uid])
    let score = d.type==='power' ? (c.turn<=2 ? 8 : 2) : 0
    for (const e of d.ops) {
      if (e.op==='ebb' && c.tide<(policy.ebb ?? 3)) return -1
      const amount = effectAmount(e,c.tide)
      switch (e.kind ?? e.op) {
        case 'damage': case 'damageAll':
          for (const enemy of foes) {
            if (d.target !== 'all' && enemy.uid!==a.targetUid) continue
            const dmg = Math.max(0,computeAttackDamage(c.player,enemy,amount)*(e.hits ?? 1)-enemy.block)
            score += Math.min(enemy.hp,dmg)
            if (dmg>=enemy.hp) score += 1.3*threat.get(enemy.uid)
          }
          break
        case 'block': if (!policy.aggressive) score += 1.3*Math.min(amount,incoming); break
        case 'draw': score += e.op==='ebb' ? amount*3+5*Math.floor(amount/2) : 3*e.n; break
        case 'gainEnergy': score += 5*e.n; break
      }
    }
    return score>0 ? score/Math.max(.5,d.cost) : -1
  })
}

export function greedyPolicy(r,policy={}) {
  const actions = legalActions(r)
  const copy = a => r.deck.find(c=>c.uid===a.uid)
  const remove = a => a.uid && copy(a).defId==='oarStrike'
  switch (r.screen) {
    case 'map': {
      const order = r.hp>.7*r.maxHp ? ['elite','fight','shrine','shop'] : ['fight','shrine','shop','elite']
      if (r.hp<.5*r.maxHp) order.unshift('lighthouse')
      else order.push('lighthouse')
      return best(actions,a=>-order.indexOf(nodeAt(r.chart,a.nodeId).type))
    }
    case 'combat': return choosePlay(r.combat,actions,policy)
    case 'reward': {
      const score = a => CARD_DEFS[r.reward.cards[a.index]].aiScore
      const pick = best(actions.slice(0,3),score)
      return r.deck.length>=15 && score(pick)<6 ? actions.at(-1) : pick
    }
    case 'lighthouse': return r.hp < (policy.heal ?? .6)*r.maxHp ? actions.at(-1)
      : best(actions,a=>a.uid ? definition(copy(a)).aiScore : 0)
    case 'shrine': return (r.hp>30 && actions.find(remove)) || actions.at(-1)
    case 'shop': {
      const buy = best(actions.filter(a=>a.type==='buy' && r.shop.stock[a.slot].defId),
        a=>CARD_DEFS[r.shop.stock[a.slot].defId].aiScore)
      return (policy.buyFirst && buy) || actions.find(remove) || buy || actions.at(-1)
    }
    default: return actions[0]
  }
}

export function autoplayUntil(r,policy=greedyPolicy,stop=()=>false,maxSteps=20000) {
  for (let step=0;step<maxSteps;step++) {
    if (stop(r) || r.screen==='victory' || r.screen==='defeat') return r
    const a = policy(r)
    if (!dispatch(r,a).ok) throw new Error('Illegal play '+JSON.stringify(a))
  }
  throw new Error('Voyage exceeded action limit on seed '+r.seed)
}

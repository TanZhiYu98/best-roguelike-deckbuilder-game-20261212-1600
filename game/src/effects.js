import { addCard, drawCards, moveCard } from './deck-zones.js'
import { computeAttackDamage, takeHit, applyStatus } from './statuses.js'
import { effectAmount } from './cards.js'
import { triggerEffects } from './relics.js'

export function strike(c,from,to,base,hits=1) {
  for (let i=0; i<hits && to.hp>0; i++) {
    const raw = computeAttackDamage(from,to,base)
    const amount = takeHit(to,raw)
    c.events.push({kind:'damage',targetUid:to.uid,sourceUid:from.uid,amount,raw,hit:i})
    if (!to.hp) c.events.push({kind:'death',targetUid:to.uid})
  }
}

export function resolveOps(c,ops,ctx={},hooks=triggerEffects) {
  const hero = c.player
  const target = c.enemies.find(e => e.uid === ctx.targetUid) ?? hero
  const queue = [...ops]
  const fire = signal => queue.push(...hooks(c,signal,ctx))
  let index = 0
  while (index < queue.length && c.resolved < 64) {
    const e = queue[index++]
    c.resolved++
    const amount = effectAmount(e,c.tide)
    switch (e.op) {
      case 'signal': fire(e.name); break
      case 'damage': strike(c,hero,target,amount,e.hits); break
      case 'damageAll':
        for (const foe of c.enemies) strike(c,hero,foe,amount)
        break
      case 'block':
        hero.block += amount
        c.events.push({kind:'block',targetUid:hero.uid,amount})
        fire('block')
        break
      case 'apply':
        if (!target.hp) break
        applyStatus(target,e.status,amount)
        c.events.push({kind:'status',targetUid:target.uid,text:e.status,amount})
        if (e.status === 'soaked' && !e.bonus) fire('soaked')
        break
      case 'doubleStatus': applyStatus(target,e.status,target.statuses[e.status] ?? 0); break
      case 'drawIfTargetHas': if (target.statuses[e.status]) drawCards(c,e.n); break
      case 'draw': drawCards(c,e.n); break
      case 'gainEnergy': c.energy += e.n; break
      case 'gainTide': c.tide = Math.min(5,c.tide+e.n); fire('tide'); break
      case 'ebb':
        c.tide = 0
        if (e.kind === 'draw') queue.push({op:'draw',n:amount},{op:'gainEnergy',n:Math.floor(amount/2)})
        else queue.push({op:e.kind,amount})
        break
      case 'gainPower': hero.powers.push({id:e.powerId,amount,order:hero.powers.length}); break
      case 'addCard': addCard(c,e.cardId,e.zone); break
      case 'sinkFromHand': {
        const found = c.zones.hand.find(id => c.cards[id].defId === e.cardId)
        if (found != null) {
          moveCard(c,found,'hand','sunk')
          fire('sink')
        }
        break
      }
      default: throw new Error('Unknown effect '+e.op)
    }
  }
  if (index < queue.length) c.log.push('trigger cap reached')
}

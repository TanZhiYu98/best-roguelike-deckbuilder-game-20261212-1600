import { computeAttackDamage } from './statuses.js'

export const CARD_DEFS = {}
const improved = {}
const damage = (amount,hits=1,swell=false) => ({op:'damage',amount,hits,swell})
const block = (amount,swell=false) => ({op:'block',amount,swell})
const draw = n => ({op:'draw',n})
const tide = n => ({op:'gainTide',n})
const ebb = (kind,base,rate) => ({op:'ebb',kind,base,rate})
const power = (powerId,amount) => ({op:'gainPower',powerId,amount})
const boost = n => Math.ceil(n*1.5)

function upgradeEffect(effect) {
  const e = {...effect}
  switch (e.op) {
    case 'damage': case 'damageAll': case 'block': e.amount = boost(e.amount); break
    case 'apply': e.amount++; if (e.atHighTide) e.atHighTide++; break
    case 'ebb': e.base = boost(e.base); e.rate = boost(e.rate); break
    case 'draw': e.n++; break
    case 'gainPower': if (e.powerId === 'barnacleHide') e.amount = 6; break
  }
  return e
}

function card(id,name,cost,type,rarity,aiScore,ops,options={}) {
  const target = type === 'attack' ? 'enemy' : 'self'
  const normal = {id,name,cost,type,rarity,aiScore,ops,target,...options}
  CARD_DEFS[id] = normal
  const plus = {...normal,name:name+'+'}
  if (['springTide','maelstromHeart','floodTheHold'].includes(id)) plus.cost--
  else plus.ops = ops.map(upgradeEffect)
  if (id === 'highWater') plus.ops = [tide(3),draw(1)]
  if (id === 'bottledLightning') plus.ops.pop()
  improved[id] = type === 'status' ? normal : plus
}

card('oarStrike','Oar Strike',1,'attack','starter',1,[damage(6)])
card('brace','Brace',1,'skill','starter',1,[block(5)])
card('gaffHook','Gaff Hook',1,'attack','starter',3,[damage(5),{op:'apply',status:'soaked',amount:1}])
card('readTheSwell','Read the Swell',0,'skill','starter',3,[tide(1),draw(1)],{sink:true})
card('harpoonVolley','Harpoon Volley',2,'attack','common',5,[damage(4,3)])
card('breakwater','Breakwater',2,'skill','common',4,[block(11)])
card('brineLash','Brine Lash',1,'attack','common',5,[damage(4),{op:'apply',status:'brittle',amount:1,atHighTide:2}])
card('undertowStrike','Undertow',1,'attack','common',6,[damage(5,1,true)])
card('kelpWrap','Kelp Wrap',1,'skill','common',5,[block(4,true)])
card('bailOut','Bail Out',1,'skill','common',4,[block(6),{op:'sinkFromHand',cardId:'brine'}])
card('castTheNet','Cast the Net',1,'skill','common',5,[draw(2)])
card('lanternFlare','Lantern Flare',0,'attack','common',3,[damage(3)])
card('riptide','Riptide',2,'attack','common',6,[{op:'damageAll',amount:9}],{target:'all'})
card('bilgePump','Bilge Pump',1,'skill','common',5,[ebb('block',1,2)])
card('soundingLine','Sounding Line',1,'skill','uncommon',6,[draw(2),tide(1)])
card('stormSurge','Storm Surge',2,'attack','uncommon',8,[ebb('damage',4,3)])
card('saltTheWound','Salt the Wound',1,'attack','uncommon',7,[damage(4),{op:'doubleStatus',status:'soaked'}])
card('barnacleHide','Barnacle Hide',2,'power','uncommon',6,[power('barnacleHide',4)])
card('sharpenedOar','Sharpened Oar',1,'power','uncommon',7,[{op:'apply',status:'edge',amount:2}])
card('mooredGuard','Moored Guard',1,'skill','uncommon',5,[block(7)],{moored:true})
card('drowningPull','Drowning Pull',1,'attack','uncommon',7,[damage(8),{op:'drawIfTargetHas',status:'soaked',n:1}])
card('highWater','High Water',1,'skill','uncommon',6,[tide(2),draw(1)],{sink:true})
card('bottledLightning','Bottled Lightning',0,'skill','uncommon',6,[{op:'gainEnergy',n:2},{op:'addCard',cardId:'brine',zone:'discard'}],{sink:true})
card('springTide','Spring Tide',2,'power','rare',8,[power('springTide',1)])
card('lighthouseBeam','Lighthouse Beam',3,'attack','rare',8,[damage(26)],{sink:true})
card('maelstromHeart','Maelstrom Heart',3,'power','rare',9,[power('maelstromHeart',1)])
card('floodTheHold','Flood the Hold',1,'skill','rare',9,[ebb('draw',0,1)])
card('brine','Brine',null,'status','special',0,[])

export const getCardDef = (id,plus=false) => (plus ? improved : CARD_DEFS)[id]
export const definition = copy => getCardDef(copy.defId,copy.upgraded)

export function upgradeCard(copy) {
  if (!copy || copy.upgraded || copy.defId === 'brine') return false
  copy.upgraded = true
  return true
}

// Use the same amounts for previews, resolution and the headless player.
export function effectAmount(e, level) {
  if (e.op === 'ebb') return e.base + level*e.rate
  if (level >= 3 && e.atHighTide) return e.atHighTide
  return e.amount + (e.swell ? level : 0)
}

export function cardRulesText(def, ctx) {
  const parts = def.ops.map(e => {
    const n = effectAmount(e,ctx?.tide ?? 0)
    const hit = () => ctx ? computeAttackDamage(ctx.player,ctx.target ?? {statuses:{}},n) : n
    switch (e.op) {
      case 'damage':
        if (e.swell) return ctx ? 'Swell • Deal '+hit()+'. +1 per Tide.' : 'Swell • Deal '+n+' + Tide.'
        return 'Deal '+hit()+(e.hits > 1 ? ' × '+e.hits : '')+'.'
      case 'damageAll': return 'Deal '+hit()+' to all foes.'
      case 'block': return (e.swell ? 'Swell • ' : '')+'Gain '+n+(e.swell && !ctx ? ' + Tide' : '')+' Block.'
      case 'apply':
        if (e.atHighTide) return 'Apply '+e.amount+' Brittle ('+e.atHighTide+' at Tide 3+).'
        return e.status === 'edge' ? 'Gain '+n+' Edge.' : 'Apply '+n+' Soaked.'
      case 'draw': return 'Draw '+e.n+'.'
      case 'gainEnergy': return 'Gain '+e.n+' energy.'
      case 'gainTide': return 'Gain '+e.n+' Tide.'
      case 'addCard': return 'Discard a new Brine.'
      case 'sinkFromHand': return 'Sink a Brine in hand.'
      case 'doubleStatus': return 'Double Soaked.'
      case 'drawIfTargetHas': return 'If Soaked, draw 1.'
      case 'ebb': {
        if (e.kind === 'draw') return ctx ? 'Ebb • Draw '+n+'. Gain '+Math.floor(n/2)+' energy.' : 'Ebb • Draw 1 per Tide. Gain 1 energy per 2.'
        const value = ctx ? (e.kind === 'block' ? n : hit()) : e.base+' + '+e.rate+' per Tide'
        return 'Ebb • '+(e.kind === 'block' ? 'Gain '+value+' Block.' : 'Deal '+value+'.')
      }
      case 'gainPower':
        if (e.powerId === 'barnacleHide') return 'Gain '+n+' Block at turn end.'
        if (e.powerId === 'springTide') return 'Gain 1 extra Tide each turn.'
        return 'On Sink, hit all for 5 and gain 3 Block.'
    }
  })
  if (def.sink) parts.push('Sink.')
  if (def.moored) parts.push('Moored.')
  return parts.join(' ') || 'Unplayable.'
}
